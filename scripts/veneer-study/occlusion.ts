import { BufferAttribute, type BufferGeometry } from 'three';

/**
 * Short-range hemispherical visibility in model millimetres. Sampling both tissues
 * together anchors the gingival margins and leaves the exposed enamel face luminous.
 */
export function addContactOcclusion(surfaces: BufferGeometry[], high: boolean) {
  const pitch = high ? 0.49 : 0.64;
  let left = Infinity, bottom = Infinity, back = Infinity;
  let right = -Infinity, top = -Infinity, front = -Infinity;
  for (const geometry of surfaces) {
    geometry.computeBoundingBox();
    const box = geometry.boundingBox!;
    left = Math.min(left, box.min.x);
    bottom = Math.min(bottom, box.min.y);
    back = Math.min(back, box.min.z);
    right = Math.max(right, box.max.x);
    top = Math.max(top, box.max.y);
    front = Math.max(front, box.max.z);
  }
  // Padding also contains every probe outside the bounds of the scanned surface.
  const pad = 7;
  left -= pad; bottom -= pad; back -= pad;
  const nx = Math.ceil((right + pad - left) / pitch) + 1;
  const ny = Math.ceil((top + pad - bottom) / pitch) + 1;
  const nz = Math.ceil((front + pad - back) / pitch) + 1;
  const grid = new Uint8Array(nx * ny * nz);
  function cell(x: number, y: number, z: number) {
    return Math.floor((x - left) / pitch) + nx * (Math.floor((y - bottom) / pitch) + ny * Math.floor((z - back) / pitch));
  }
  for (const surface of surfaces) {
    const position = surface.getAttribute('position');
    for (let i = 0; i < position.count; i++) {
      grid[cell(position.getX(i), position.getY(i), position.getZ(i))] = 1;
    }
    const indices = surface.index;
    if (!indices) continue;
    for (let i = 0; i < indices.count; i += 3) {
      const a = indices.getX(i), b = indices.getX(i + 1), c = indices.getX(i + 2);
      grid[cell(
        (position.getX(a) + position.getX(b) + position.getX(c)) / 3,
        (position.getY(a) + position.getY(b) + position.getY(c)) / 3,
        (position.getZ(a) + position.getZ(b) + position.getZ(c)) / 3,
      )] = 1;
    }
  }
  const rays = [
    [0, 0, 1], [.84, 0, .54], [-.42, .73, .54], [-.42, -.73, .54],
    [-.86, 0, .51], [.43, .75, .51], [.43, -.75, .51],
  ];
  const steps = [0.7, 1.15, 1.75, 2.5, 3.4, 4.5];
  for (const surface of surfaces) {
    const pos = surface.getAttribute('position'), norm = surface.getAttribute('normal');
    const values = new Uint8Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      const x = norm.getX(i), y = norm.getY(i), z = norm.getZ(i);
      const ox = pos.getX(i) + x * 0.42, oy = pos.getY(i) + y * 0.42, oz = pos.getZ(i) + z * 0.42;
      const len = Math.hypot(x, z);
      const tx = len > 0.001 ? z / len : 1, tz = len > 0.001 ? -x / len : 0;
      const bx = y * tz, by = z * tx - x * tz, bz = -y * tx;
      let blocked = 0;
      for (const ray of rays) {
        const dx = tx * ray[0] + bx * ray[1] + x * ray[2];
        const dy = by * ray[1] + y * ray[2];
        const dz = tz * ray[0] + bz * ray[1] + z * ray[2];
        for (const t of steps) {
          if (grid[cell(ox + dx * t, oy + dy * t, oz + dz * t)]) {
            blocked += 1 - t / 6;
            break;
          }
        }
      }
      values[i] = Math.round(255 * (1 - 0.72 * blocked / rays.length));
    }
    surface.setAttribute('visibility', new BufferAttribute(values, 1, true));
  }
}
