"""Generate the original, synthetic maxillary teaching cast. No scan data or external assets.

Run with Python 3: python3 scripts/generate-dental-model.py
The construction below uses millimetres. glTF geometry and animation use metres.
"""

import json
import math
import struct
from pathlib import Path

TAU = math.tau
COS = math.cos
SIN = math.sin
# Mesiodistal width, buccolingual depth, crown height above the cervical ring.
TOOTH_SIZES = [
    (8.55, 7.15, 9.9),
    (6.65, 6.5, 8.8),
    (7.65, 8.3, 10.0),
    (7.0, 9.4, 7.9),
    (6.85, 9.0, 7.5),
    (10.2, 11.25, 7.2),
    (9.6, 10.65, 6.75),
]
CENTERS = []
distance = 0.0
for width, _, _ in TOOTH_SIZES:
    CENTERS.append(distance + width / 2)
    distance += width - 0.14
ARC_END = distance + 2.5
SECTORS = 44


def arch(station):
    side = -1 if station < 0 else 1
    radius = 22.5
    angle = min(abs(station) / radius, 1.28)
    extension = max(0, abs(station) - 1.28 * radius)
    x = radius * SIN(angle) + extension * COS(angle)
    z = radius * COS(angle) - extension * SIN(angle)
    return side * x, z, side * SIN(angle), COS(angle)


def linear_rgb(rgb):
    return tuple(
        round(255 * (((v / 255 + 0.055) / 1.055) ** 2.4 if v > 10 else v / 3294.6)) for v in rgb
    )


def blend(a, b, k):
    return tuple(x + k * (y - x) for x, y in zip(a, b))


def interpolate(points, t):
    for (a, left), (b, right) in zip(points, points[1:]):
        if t <= b:
            return left + (right - left) * (t - a) / (b - a)
    return points[-1][1]


class Mesh:
    def __init__(self, name, material, pivot=(0, 0, 0), reverse=False):
        self.name, self.material, self.pivot, self.reverse = name, material, pivot, reverse
        self.points, self.colors, self.faces = [], [], []

    def vertex(self, point, rgb):
        self.points.append(tuple((a - b) / 1000 for a, b in zip(point, self.pivot)))
        self.colors.append(linear_rgb(rgb))
        return len(self.points) - 1

    def face(self, a, b, c, reverse=False):
        self.faces.append((a, c, b) if reverse != self.reverse else (a, b, c))

    def join(self, first, second, reverse=False):
        for j in range(len(first)):
            k = (j + 1) % len(first)
            self.face(first[j], second[j], second[k], reverse)
            self.face(first[j], second[k], first[k], reverse)

    def close_ring(self, ring, center, top):
        for j in range(len(ring)):
            self.face(center, ring[j], ring[(j + 1) % len(ring)], top)

    def normals(self):
        normals = [[0.0, 0.0, 0.0] for _ in self.points]
        for a, b, c in self.faces:
            u = tuple(x - y for x, y in zip(self.points[b], self.points[a]))
            v = tuple(x - y for x, y in zip(self.points[c], self.points[a]))
            n = (u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0])
            for i in (a, b, c):
                for k in range(3):
                    normals[i][k] += n[k]
        return [tuple(v / (math.sqrt(sum(c * c for c in n)) or 1) for v in n) for n in normals]


def supercircle(angle, power):
    return tuple(math.copysign(abs(v) ** (2 / power), v) for v in (COS(angle), SIN(angle)))


def gaussian(x, y, cx, cy, sx, sy):
    return math.exp(-(((x - cx) / sx) ** 2) - ((y - cy) / sy) ** 2)


def occlusal_relief(kind, x, y):
    if kind < 5:
        # Two distinct ridge crests meet in a narrow mesiodistal fissure.
        z = 2.15 * gaussian(x, y, -0.04, 0.56, 0.68, 0.42) + (
            1.55 if kind == 3 else 1.88
        ) * gaussian(x, y, 0.08, -0.53, 0.69, 0.42)
        z += 0.56 * (gaussian(x, y, -0.75, 0, 0.24, 0.62) + gaussian(x, y, 0.75, 0, 0.24, 0.59))
        z -= 0.22 * gaussian(x, y, 0, 0.005, 0.58, 0.085)
        return z
    # Maxillary molar table: four cusps, two fossae, a diagonal enamel ridge.
    z = (
        2.02 * gaussian(x, y, -0.48, 0.48, 0.42, 0.43)
        + 1.72 * gaussian(x, y, 0.45, 0.51, 0.39, 0.41)
        + 2.28 * gaussian(x, y, -0.42, -0.47, 0.48, 0.46)
        + (1.49 if kind == 5 else 1.07) * gaussian(x, y, 0.49, -0.45, 0.39, 0.42)
    )
    z += 0.74 * math.exp(-(((x - y - 0.03) / 0.30) ** 2) - ((x + y) / 1.3) ** 4)
    z += 0.46 * (gaussian(x, y, -0.80, 0.01, 0.19, 0.63) + gaussian(x, y, 0.80, 0.01, 0.21, 0.59))
    z -= 0.25 * (gaussian(x, y, -0.35, 0.04, 0.32, 0.10) + gaussian(x, y, 0.20, -0.17, 0.32, 0.11))
    return z


def tooth(kind, side, is_crown=False, is_stump=False):
    width, depth, height = TOOTH_SIZES[kind]
    station = CENTERS[kind]
    x0, z0, ox, oz = arch(side * station)
    lean = (-0.026, 0.06, -0.044, 0.025, -0.036, 0.018, 0.035)[kind] + 0.013 * side
    # Rotate each crown slightly around its arch tangent. Positive local x is distal.
    tx, tz = side * oz, -side * ox
    tang = (tx * COS(lean) + ox * SIN(lean), tz * COS(lean) + oz * SIN(lean))
    bucc = (ox * COS(lean) - tx * SIN(lean), oz * COS(lean) - tz * SIN(lean))
    neck = 2.15 + 0.22 * COS(station / 10)
    pivot = (x0, neck, z0)
    name = (
        "CeramicCrown"
        if is_crown
        else ("Preparation" if is_stump else "Tooth" + str((10 if side < 0 else 20) + kind + 1))
    )
    mesh = Mesh(name, 3 if is_crown else (4 if is_stump else 2), pivot, side < 0)

    def world(u, v, h):
        return (x0 + u * tang[0] + v * bucc[0], neck + h, z0 + u * tang[1] + v * bucc[1])

    def outline(a):
        x, y = supercircle(a, (2.9, 2.55, 2.2, 2.22, 2.22, 2.68, 2.58)[kind])
        if kind >= 5:
            # Rhomboidal perimeter and the narrower distopalatal corner.
            x, y = x * (1 - 0.085 * max(0, -y)) + 0.085 * y, y * (1 - 0.12 * max(0, x)) + 0.045 * x
        elif kind < 3:
            x *= 1.008 + 0.04 * y
        return x, y

    def enamel(q):
        cervical = (203, 174, 132) if is_crown else (214, 189, 156)
        incisal = (236, 210, 165) if is_crown else (248, 239, 218)
        return blend(cervical, incisal, min(1, max(0, q + 0.25)))

    def rim_height(x, y):
        return height - 1.46 + occlusal_relief(kind, x, y)

    def surface_y(x, y):
        return rim_height(x, y) + 0.15 * (1 - x * x - y * y)

    def anterior_edge(x, y):
        # Lateral corners are shorter than mesial corners. Canines have one main cusp.
        if kind == 2:
            return height - 2.75 * abs(x - 0.08) ** 1.30 - 0.68 * max(0, -y) + 0.16 * y
        return (
            height
            - (0.63 if kind == 1 else 0.46) * abs(x) ** 3
            - 0.36 * max(0, x) ** 2
            + 0.09 * COS(8 * x)
        )

    if is_stump:
        rings = []
        for scale, h in [
            (0.76, -0.5),
            (0.79, 0.2),
            (0.70, 1.2),
            (0.60, 2.6),
            (0.51, 4.3),
            (0.47, 4.6),
            (0.35, 4.85),
        ]:
            ring = []
            for j in range(SECTORS):
                x, y = outline(TAU * j / SECTORS)
                ring.append(
                    mesh.vertex(
                        world(width * 0.5 * x * scale, depth * 0.5 * y * scale, h + 0.16 * y),
                        (203, 168, 115),
                    )
                )
            if rings:
                mesh.join(rings[-1], ring)
            rings.append(ring)
        mesh.close_ring(rings[-1], mesh.vertex(world(0, 0, 5.0), (220, 189, 142)), True)
        mesh.close_ring(rings[0], mesh.vertex(world(0, 0, -0.52), (203, 168, 115)), False)
        return mesh

    rings = []
    for layer in range(14):
        q = layer / 13
        ring = []
        for j in range(SECTORS):
            a = TAU * j / SECTORS
            x, y = outline(a)
            if kind < 3:
                breadth = interpolate(
                    [(0, 0.62), (0.2, 0.78), (0.48, 0.90), (0.74, 1.02), (0.87, 1.03), (1, 0.945)],
                    q,
                )
                thickness = interpolate(
                    [
                        (0, 0.70),
                        (0.18, 0.96),
                        (0.34, 1),
                        (0.52, 0.87),
                        (0.73, 0.64),
                        (0.88, 0.40),
                        (1, 0.16 if kind < 2 else 0.22),
                    ],
                    q,
                )
                v = depth * 0.5 * y * thickness
                # Soft facial line angles, lingual cingulum and incline toward the incisal edge.
                v += 0.71 * q + max(0, y) ** 2 * (0.31 + 0.11 * kind) * q * (1 - q) * 4 * COS(4 * x)
                v -= 0.37 * max(0, -y) ** 2 * math.exp(-(((q - 0.24) / 0.16) ** 2))
                h = q * anterior_edge(x, y) - 0.28 * (1 - q)
                u = width * 0.5 * x * breadth + (0.18 if kind == 1 else -0.09) * q
            else:
                breadth = interpolate(
                    [
                        (0, 0.72),
                        (0.20, 0.86),
                        (0.46, 0.97),
                        (0.65, 1.018),
                        (0.83, 1.006),
                        (1, 0.91),
                    ],
                    q,
                )
                fullness = interpolate(
                    [(0, 0.71), (0.23, 0.91), (0.42, 1), (0.65, 0.99), (0.83, 0.965), (1, 0.88)], q
                )
                fluting = 1 + 0.026 * COS((4 if kind >= 5 else 2) * a + 0.22) * SIN(q * math.pi)
                u = width * 0.5 * x * breadth * fluting
                v = depth * 0.5 * y * fullness * fluting + 0.16 * q
                h = q * rim_height(x, y) - 0.27 * (1 - q)
            ring.append(mesh.vertex(world(u, v, h), enamel(q)))
        if rings:
            mesh.join(rings[-1], ring)
        rings.append(ring)
    if kind < 3:
        for scale in (0.73, 0.42):
            ring = []
            for j in range(SECTORS):
                x, y = outline(TAU * j / SECTORS)
                u = width * 0.5 * x * 0.945 * scale + (0.18 if kind == 1 else -0.09)
                v = depth * 0.5 * y * (0.16 if kind < 2 else 0.22) * scale + 0.71
                ring.append(
                    mesh.vertex(
                        world(u, v, anterior_edge(x * scale, y * scale) + 0.12 * (1 - scale)),
                        enamel(1),
                    )
                )
            mesh.join(rings[-1], ring)
            rings.append(ring)
        center = world(0.18 if kind == 1 else -0.09, 0.71, anterior_edge(0, 0) + 0.12)
    else:
        for step in range(1, 12):
            scale = 1 - step / 12
            ring = []
            for j in range(SECTORS):
                x, y = outline(TAU * j / SECTORS)
                x *= scale
                y *= scale
                u = width * 0.5 * 0.91 * x
                v = depth * 0.5 * 0.88 * y + 0.16
                h = surface_y(x, y)
                ring.append(mesh.vertex(world(u, v, h), enamel(0.86 + 0.07 * (h - height))))
            mesh.join(rings[-1], ring)
            rings.append(ring)
        center = world(0, 0.16, surface_y(0, 0))
    mesh.close_ring(rings[-1], mesh.vertex(center, enamel(0.92)), True)
    if not is_crown:
        mesh.close_ring(rings[0], mesh.vertex(world(0, 0, -0.30), enamel(0)), False)
    else:
        last = rings[0]
        for scale, h in [(0.685, -0.27), (0.67, 0.6), (0.62, 2.15), (0.55, 4.5), (0.47, 5.02)]:
            ring = []
            for j in range(SECTORS):
                x, y = outline(TAU * j / SECTORS)
                ring.append(
                    mesh.vertex(
                        world(x * width * 0.5 * scale, y * depth * 0.5 * scale, h), (192, 163, 122)
                    )
                )
            mesh.join(last, ring, True)
            last = ring
        mesh.close_ring(last, mesh.vertex(world(0, 0, 5.15), (210, 186, 146)), False)
    return mesh


def arch_support(is_base):
    mesh = Mesh("CastBase" if is_base else "Gingiva", 1 if is_base else 0)
    # Counter-clockwise in the radial/height plane, starting at the inner underside.
    if is_base:
        profile = [
            (-0.79, -4.7),
            (-0.84, -4.88),
            (-0.87, -5.10),
            (-0.87, -7.18),
            (-0.79, -7.76),
            (0.81, -7.76),
            (0.89, -7.18),
            (0.89, -5.10),
            (0.86, -4.88),
            (0.81, -4.7),
        ]
    else:
        profile = [
            (-0.79, -4.7),
            (0.81, -4.7),
            (0.86, -3.85),
            (0.96, -2.30),
            (1, -0.58),
            (0.97, 0.72),
            (0.85, 1.90),
            (0.67, 2.90),
            (0.39, 3.58),
            (0, 3.92),
            (-0.37, 3.65),
            (-0.65, 3.09),
            (-0.85, 2.00),
            (-0.97, 0.67),
            (-1, -0.65),
            (-0.96, -2.35),
            (-0.85, -3.9),
        ]
    rings = []
    subdivisions = 204
    for i in range(subdivisions + 1):
        s = (2 * i / subdivisions - 1) * ARC_END
        x, z, ox, oz = arch(s)
        near = min(range(7), key=lambda k: abs(CENTERS[k] - abs(s)))
        offset = abs(s) - CENTERS[near]
        tooth_width = TOOTH_SIZES[near][0]
        papilla = math.sin(math.pi * min(1, abs(offset) * 2 / tooth_width) / 2) ** 3
        terminal = abs(s) - (ARC_END - 4.5)
        rounding = math.sqrt(max(0.012, 1 - (max(0, terminal) / 4.52) ** 2))
        size = 5.45 + 1.80 * min(1, abs(s) / 42)
        ring = []
        for u, h in profile:
            radial = size * u * (0.92 if u < 0 else 1)
            if not is_base:
                # Subtle root eminences below scalloped interdental papillae.
                bulge = (
                    1.03
                    * math.cos(math.pi * min(1, abs(offset) / (tooth_width * 0.52)) / 2) ** 2
                    * max(0, u) ** 2
                    * math.exp(-(((h + 0.55) / 2.45) ** 2))
                )
                radial += bulge
                h += (
                    (4.00 * papilla - 0.38)
                    * max(0, 1 - abs(h - 3.5) / 3.1)
                    * (1 - 0.70 * abs(u) ** 1.5)
                )
                if terminal > 0:
                    h -= 0.4 * (terminal / 4.5) * max(0, h / 4)
            radial *= rounding
            tissue_tone = (
                0.30
                + 0.42 * max(0, min(1, (h + 3) / 8))
                + 0.09 * math.cos(offset / 2) * abs(u)
                + 0.03 * SIN(s * 0.67 + u * 3)
            )
            color = (
                (202, 190, 170) if is_base else blend((161, 103, 103), (224, 173, 159), tissue_tone)
            )
            ring.append(mesh.vertex((x + radial * ox, h, z + radial * oz), color))
        if rings:
            mesh.join(rings[-1], ring)
        rings.append(ring)
    for k in (0, -1):
        ring = rings[k]
        avg = tuple(sum(mesh.points[n][j] for n in ring) * 1000 / len(ring) for j in range(3))
        mesh.close_ring(
            ring, mesh.vertex(avg, (205, 191, 170) if is_base else (193, 140, 130)), k == -1
        )
    return mesh


def export(meshes, output):
    binary = bytearray()
    views, accessors = [], []

    def accessor(raw, ctype, shape, count, minimum=None, maximum=None, target=None):
        binary.extend(b"\0" * (-len(binary) % 4))
        view = {"buffer": 0, "byteOffset": len(binary), "byteLength": len(raw)}
        if target:
            view["target"] = target
        views.append(view)
        binary.extend(raw)
        entry = {
            "bufferView": len(views) - 1,
            "componentType": ctype,
            "count": count,
            "type": shape,
        }
        if ctype == 5121:
            entry["normalized"] = True
        if minimum is not None:
            entry.update(min=minimum, max=maximum)
        accessors.append(entry)
        return len(accessors) - 1

    def pack(values, fmt):
        return b"".join(struct.pack("<" + fmt, *v) for v in values)

    materials = []
    for name, rough in [
        ("Gingiva", 0.62),
        ("Cast", 0.76),
        ("Enamel", 0.37),
        ("Ceramic", 0.30),
        ("Preparation", 0.50),
    ]:
        materials.append(
            {
                "name": name,
                "pbrMetallicRoughness": {
                    "baseColorFactor": [1, 1, 1, 1],
                    "roughnessFactor": rough,
                    "metallicFactor": 0,
                },
            }
        )
    nodes, geometries = [], []
    for mesh in meshes:
        p = mesh.points
        pa = accessor(
            pack(p, "3f"),
            5126,
            "VEC3",
            len(p),
            [min(v) for v in zip(*p)],
            [max(v) for v in zip(*p)],
            34962,
        )
        norm = mesh.normals()
        assert all(abs(sum(x * x for x in vec) - 1) < 1e-5 for vec in norm), mesh.name
        na = accessor(pack(norm, "3f"), 5126, "VEC3", len(p), target=34962)
        ca = accessor(
            pack([(*rgb, 255) for rgb in mesh.colors], "4B"), 5121, "VEC4", len(p), target=34962
        )
        indices = accessor(
            pack(mesh.faces, "3H"), 5123, "SCALAR", 3 * len(mesh.faces), target=34963
        )
        nodes.append(
            {
                "name": mesh.name,
                "mesh": len(geometries),
                "translation": [v / 1000 for v in mesh.pivot],
            }
        )
        geometries.append(
            {
                "name": mesh.name,
                "primitives": [
                    {
                        "attributes": {"POSITION": pa, "NORMAL": na, "COLOR_0": ca},
                        "indices": indices,
                        "material": mesh.material,
                    }
                ],
            }
        )
    crown_index = next(i for i, n in enumerate(nodes) if n["name"] == "CeramicCrown")
    x, y, z = nodes[crown_index]["translation"]
    time = accessor(struct.pack("<2f", 0, 1), 5126, "SCALAR", 2, [0], [1])
    lift = accessor(struct.pack("<6f", x, y, z, x, y + 0.0085, z), 5126, "VEC3", 2)
    animation = {
        "name": "LiftCrown",
        "samplers": [{"input": time, "output": lift, "interpolation": "LINEAR"}],
        "channels": [{"sampler": 0, "target": {"node": crown_index, "path": "translation"}}],
    }
    binary.extend(b"\0" * (-len(binary) % 4))
    doc = {
        "asset": {"version": "2.0", "generator": "Crown Dental synthetic dental teaching model"},
        "scene": 0,
        "scenes": [{"nodes": list(range(len(nodes)))}],
        "nodes": nodes,
        "meshes": geometries,
        "animations": [animation],
        "materials": materials,
        "buffers": [{"byteLength": len(binary)}],
        "bufferViews": views,
        "accessors": accessors,
    }
    header = json.dumps(doc, separators=(",", ":")).encode()
    header += b" " * (-len(header) % 4)
    output.write_bytes(
        struct.pack("<4sIII4s", b"glTF", 2, 28 + len(header) + len(binary), len(header), b"JSON")
        + header
        + struct.pack("<I4s", len(binary), b"BIN\0")
        + binary
    )
    print(
        output.name,
        len(binary) + len(header) + 28,
        "bytes,",
        sum(len(m.faces) for m in meshes),
        "triangles",
    )


if __name__ == "__main__":
    model = [arch_support(False), arch_support(True)]
    for side in (-1, 1):
        for kind in range(7):
            restoration = side == 1 and kind == 5
            model.append(tooth(kind, side, is_crown=restoration))
            if restoration:
                model.append(tooth(kind, side, is_stump=True))
    export(model, Path(__file__).resolve().parents[1] / "public/models/digitalis-terv.glb")
