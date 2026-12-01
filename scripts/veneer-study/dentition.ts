import { BufferGeometry, Float32BufferAttribute } from 'three';

type Point = [number, number, number];
type Surface = { positions: number[]; dental: number[]; indices: number[] };
type Tooth = {
  kind: number; side: number; center: number; width: number;
  edge: number; zenith: number; seed: number; slot: number;
};

const TAU = Math.PI * 2;
const clamp = (x: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
const mix = (a: number, b: number, f: number) => a + (b - a) * f;
function smooth(lo: number, hi: number, x: number) {
  const t = clamp((x - lo) / (hi - lo));
  return t * t * (3 - 2 * t);
}
const bell = (x: number, width: number) => Math.exp(-(x * x) / (width * width));
const emptySurface = (): Surface => ({positions: [], dental: [], indices: []});

// Integrate a changing tangent along the arch. The premolars turn away from the
// picture plane and the posterior segments become progressively more parallel.
const arcStep = .2;
const trackX = [0], trackZ = [-2.4];
const turn = (s: number) => Math.atan(Math.pow(s / 18.5, 1.65));
for (let i = 1; i < 275; i++) {
  const angle = turn((i - .5) * arcStep);
  trackX.push(trackX[i - 1] + Math.cos(angle) * arcStep);
  trackZ.push(trackZ[i - 1] - Math.sin(angle) * arcStep);
}
function world(s: number, y: number, depth: number): Point {
  const sign = s < 0 ? -1 : 1;
  const t = Math.abs(s) / arcStep, i = Math.floor(t);
  const an = turn(Math.abs(s));
  return [
    sign * (mix(trackX[i], trackX[i + 1], t - i) + Math.sin(an) * depth),
    y, mix(trackZ[i], trackZ[i + 1], t - i) + Math.cos(an) * depth
  ];
}

const widths = [8.55, 6.72, 7.62, 7.0, 6.9, 9.4];
const edges = [-5.82, -4.85, -5.37, -4.39, -4.08, -3.76];
const zeniths = [4.67, 4.0, 5.02, 4.5, 4.25, 4.06];
function makeRow(side: number) {
  let start = 0;
  return widths.map((width, kind): Tooth => {
    const center = start + width / 2;
    start += width;
    return {
      kind, side, center, width, seed: side + kind * 2.71,
      edge: edges[kind] + .075 * side * Math.cos(kind * 2),
      zenith: zeniths[kind] + .09 * side * Math.sin(.9 + kind * 2),
      slot: kind > 3 ? 8 : side < 0 ? 3 - kind : 4 + kind
    };
  });
}

// Incisal embrasures increase distally. A canine has unequal cusp slopes.
// The premolars have separate buccal and shorter lingual cusps.
function edgeLine(tooth: Tooth, u: number, face: number) {
  const distal = Math.max(0, u), a = Math.abs(u);
  if (tooth.kind < 2) {
    const rounding = tooth.kind === 0 ? .45 : .78;
    const mesialEdgePlane = (tooth.kind === 1 ? -.09 : .06) * u;
    // The worn mamelons leave a low undulation, while the distal embrasure
    // sweeps upward more strongly than the mesioincisal line angle.
    const organicEdge = .048 * Math.cos(6.7 * u + tooth.seed * .24)
      + .031 * Math.cos(11.9 * u - tooth.seed * .17);
    return rounding * Math.pow(a, 2.65) + .76 * Math.pow(distal, 3.35)
      + mesialEdgePlane + organicEdge + .13 * (1 - face);
  }
  if (tooth.kind === 2) {
    const offset = u + .12;
    return (offset < 0 ? 1.89 : 2.37) * Math.pow(Math.sqrt(offset * offset + .009) - Math.sqrt(.009), 1.08)
      + .36 * (1 - face);
  }
  const cuspRise = tooth.kind === 5
    ? .60 * bell(u + .01, .23) + .74 * a * a
    : 1.52 * Math.pow(Math.abs(u + .10), 1.37);
  return cuspRise + (tooth.kind === 3 ? .83 : .46) * (1 - face);
}

function crownWidth(tooth: Tooth, h: number) {
  const incisalTaper = [.105, .17, .15, .16, .15, .14][tooth.kind];
  const neckTaper = [.18, .22, .17, .17, .16, .15][tooth.kind];
  return .997 - incisalTaper * Math.exp(-h / .047)
    - neckTaper * Math.pow(h, 3.05) - .04 * smooth(.9, 1.2, h);
}

function toothAxis(tooth: Tooth, h: number) {
  const rootLean = [.45, .90, .82, .44, .36, .29][tooth.kind];
  return (rootLean + .16 * Math.sin(tooth.seed * 1.8)) * (h - .26)
    + .06 * Math.sin(tooth.seed + h * 2.1);
}

function crownPoint(tooth: Tooth, a: number, h: number, cap: number) {
  const u = Math.sin(a), c = Math.cos(a), signedFace = c * cap;
  const incisor = tooth.kind < 2, posterior = tooth.kind > 2;
  const x = u * cap, absX = Math.abs(x), facial = (signedFace + 1) * .5;
  const axis = toothAxis(tooth, h);
  const width = crownWidth(tooth, h) * tooth.width * .5;
  const distalCorner = (.048 + .055 * (tooth.kind === 1 ? 1 : 0)) * tooth.width *
    smooth(.26, .98, x) * Math.exp(-h / .068);
  const lateral = x * width + axis - distalCorner;
  const edge = edgeLine(tooth, x, facial);
  const archY = mix(tooth.edge + edge, tooth.zenith, h);
  const localMargin = marginHeight(tooth, clamp(lateral / (tooth.width / 2), -1, 1));
  const facialCover = smooth(-.24, .38, signedFace) *
    (1 - smooth(localMargin - .78, localMargin - .035, archY));

  // The mesial angle, distal outline, facial line angles, developmental lobes,
  // lingual fossa, and cervical cingulum are independent sculpting fields.
  const body = Math.sin(Math.PI * Math.min(1, h / 1.18));
  const crownDepth = [.0, -.18, .38, .45, .43, .69][tooth.kind];
  const edgeRound = posterior ? 1 : 1 - (incisor ? .76 : .68) * Math.exp(-h / .044);
  const labial = (1.12 + crownDepth + 1.65 * Math.sin(Math.PI * clamp((h + .005) / 1.38))
    + (posterior ? .88 : 0) * Math.exp(-h / .24)) * edgeRound;
  const thickness = posterior
    ? 3.5 + .52 * body + .47 * (tooth.kind === 5 ? 1 : 0)
    : .62 + 2.31 * Math.sin(Math.PI * clamp(h / 1.59)) + (tooth.kind === 2 ? .60 : 0);
  const centerDepth = (posterior ? .62 : 1.03) * Math.exp(-h / .24)
    - .32 * h + .07 * Math.sin(tooth.seed);
  let profile = c >= 0
    ? labial * Math.pow(c, incisor ? 1.12 : 1.06)
    : -thickness * edgeRound * Math.pow(-c, posterior ? .81 : .90);
  const lobe = tooth.kind === 2 ? .45 : posterior ? .29 : .15;
  if (c >= 0) {
    const ridgeAxis = .085 * Math.sin(h * 2.74 + tooth.seed);
    const relief = lobe * bell(x + .10 + ridgeAxis, tooth.kind === 2 ? .33 : .41)
      + .10 * bell(x - .66 + .11 * h, .22) + .09 * bell(x + .65 - .09 * h, .21)
      - .105 * bell(x - .38 + .06 * h, .16) - .084 * bell(x + .39 - .06 * h, .15);
    // Distinct mesial/distal line angles catch separate softbox reflections.
    // The center has a flatter incisal plane and a convex cervical third.
    const planes = (.13 + .09 * body) * (bell(x + .56 - .07 * h, .27)
      + .78 * bell(x - .54 + .10 * h, .31)) - .08 * bell(x, .41);
    const cervicalRoll = .11 * bell(h - .73, .22) * bell(x + .09, .70);
    profile += c * (relief * (.31 + .69 * body) + planes + cervicalRoll);
  } else {
    const fossa = .43 * bell(h - .48, .24) * bell(x, .56);
    const cingulum = .54 * bell(h - .82, .18) * bell(x + .06, .48);
    const marginalRidge = .26 * bell(absX - .66, .18) * bell(h - .47, .31);
    profile += -c * (fossa - cingulum - marginalRidge);
  }

  // The cap samples the actual bottom of the tooth. Anterior incisals have
  // a narrow rounded bevel; posterior occlusal tables rise into a central
  // developmental groove between their buccal and lingual cusps.
  const commonBevel = incisor || tooth.kind === 2
    ? -.128 * Math.sqrt(Math.max(0, 1 - cap * cap))
    : 1.34 * bell(signedFace + .04, .31) * (1 - absX * .70)
      - .42 * (bell(signedFace - .64, .23) + bell(signedFace + .62, .23)) * (1 - absX);
  // The molar has two buccal and two palatal cusp fields with a shallow
  // oblique ridge, keeping the untreated posterior supporting anatomy distinct.
  const molarTable = 1.15 * bell(signedFace + .03, .32) * (1 - absX * .58)
    + .40 * bell(x - .08, .20) * (1 - signedFace * signedFace)
    - .34 * (bell(x + .43, .34) + .87 * bell(x - .43, .29)) *
      (bell(signedFace - .64, .24) + .88 * bell(signedFace + .62, .25))
    - .13 * bell(signedFace - x * .71 - .12, .18);
  const bevel = tooth.kind === 5 ? molarTable : commonBevel;
  const lower = h < .00001;
  const y = archY + (posterior ? bevel * Math.exp(-h / .17) : lower ? bevel : 0);
  const twist = [.12, .29, .26, .17, .15, .12][tooth.kind] + .10 * Math.sin(2.1 * tooth.seed);
  const z = centerDepth + profile * cap + x * twist * (.69 + .31 * body);
  const sleeve = 1 - smooth(.89, 1.1, h);
  // Let the wear height decay gradually around the whole incisal bevel.
  // A short fade on the lingual side folds the first crown rings underneath
  // a worn edge when the baseline loss exceeds one millimetre.
  const wrap = Math.max(facialCover, (1 - smooth(.12, .43, h)) *
    (posterior ? smooth(-.67, .10, signedFace) : 1));
  const add = tooth.kind <= 3 ? sleeve : 0;
  const active = add * facialCover;
  // A deliberately asymmetric, mildly worn initial case. A shallow central
  // chip and a short lateral interrupt the incisal plane at different sites.
  const baseline = [.18, .31, .29, .57, .15, .81, .30, .20, 0][tooth.slot];
  const cornerLoss = [.17, .19, .40, .80, .33, .54, .23, .18, 0][tooth.slot];
  const corner = tooth.slot === 5 || tooth.slot === 2 ? -x : x;
  const notchSite = [-.10, -.10, .14, .28, -.39, -.13, -.09, .17, 0][tooth.slot];
  const notchDepth = [.04, .09, .14, .53, .16, .33, .12, .05, 0][tooth.slot];
  const shallowChip = notchDepth * bell(x - notchSite, tooth.slot === 3 ? .23 : .28);
  const cuspWear = tooth.kind === 2 ? .49 * bell(x + .10, .34) : 0;
  const wear = (baseline + cornerLoss * smooth(.06, .87, corner) + shallowChip + cuspWear)
    * Math.exp(-h / .232) * wrap * add;

  // Layer thickness follows the cervical emergence and the three facial
  // planes. Additional resin fills a local deficit on two under-contoured faces.
  const centralPlane = .26 + .22 * bell(h - .53, .40) + .077 * bell(x, .66);
  const facialLayer = active * centralPlane * (.66 + .34 * cap);
  const underbuilt = [.07, .13, .29, .20, .09, .32, .15, .05, 0][tooth.slot];
  const bevelPlane = (tooth.slot === 2 || tooth.slot === 5 ? -.34 : .28);
  const facialDeficit = active * underbuilt * bell(h - .48, .32) * bell(x - bevelPlane, .57);

  // The initial narrow midline space and slimmer lateral crown emerge from
  // missing proximal volume. The original teeth keep their positions.
  const missingWidth = [.07, .15, .33, .52, .43, .49, .15, .09, 0][tooth.slot];
  const treatedSide = tooth.slot === 2 || tooth.slot === 6 ? x : -x;
  const proximalSide = Math.max(smooth(-.58, -.02, signedFace),
    (posterior ? 0 : 1) * (1 - smooth(.13, .45, h)));
  const proximal = smooth(.22, .96, treatedSide) * proximalSide *
    (1 - smooth(.34, .78, h)) * add;
  const edgeFill = .12 * Math.pow(absX, 1.3) * Math.exp(-h / .24) * wrap * add * x
    + Math.sign(x) * missingWidth * proximal;
  const s = tooth.side * (tooth.center + lateral);
  const base = world(s - tooth.side * edgeFill, y + wear, z - facialDeficit);
  const midlineGap = tooth.kind === 0 ? Math.max(0, tooth.center + lateral - .05) : 0;
  const facialContact = smooth(.72, .996, -x) * smooth(-.58, -.02, signedFace);
  const midlineFill = Math.min(.43, midlineGap) * facialContact *
    smooth(.08, .30, h) * (1 - smooth(.70, .83, h));
  const final = world(s - tooth.side * midlineFill, y, z + facialLayer);
  return {base, final, dental: [x, clamp(h), facialCover, tooth.slot]};
}

function meshData(data: Surface) {
  const g = new BufferGeometry();
  g.setIndex(data.indices);
  g.setAttribute('position', new Float32BufferAttribute(data.positions, 3));
  g.setAttribute('dental', new Float32BufferAttribute(data.dental, 4));
  g.computeVertexNormals();
  g.computeBoundingSphere();
  return g;
}

function makeEnamel(teeth: Tooth[], high: boolean) {
  const data = emptySurface(), restored: number[] = [];
  const count = high ? 72 : 48, rows = high ? 34 : 23;
  const caps = high ? 8 : 5;
  for (const tooth of teeth) {
    const start = data.positions.length / 3;
    const addVertex = (a: number, h: number, cap: number) => {
      const v = crownPoint(tooth, a, h, cap);
      data.positions.push(...v.base);
      data.dental.push(...v.dental);
      restored.push(...v.final);
    };
    // Each end has a single center vertex. A tiny closed ring here would
    // collapse after coordinate quantization, especially at the incisal bevel.
    addVertex(0, 0, 0);
    for (let j = 1; j <= caps + rows; j++) {
      const t = Math.max(0, (j - caps) / rows);
      const h = 1.17 * (.42 * t + .58 * t * t);
      const r = Math.min(1, j / caps);
      for (let i = 0; i < count; i++) addVertex(i * TAU / count, h, r);
    }
    const rings = caps + rows;
    const top = 1 + (rings - 1) * count;
    const center = [0, 0, 0];
    for (let i = 0; i < count; i++) {
      for (let k = 0; k < 3; k++) center[k] += data.positions[(start + top + i) * 3 + k] / count;
    }
    const topCenter = 1 + rings * count;
    data.positions.push(...center);
    restored.push(...center);
    data.dental.push(0, 1, 0, tooth.slot);
    function triangle(i: number, j: number, k: number) {
      data.indices.push(start + i, start + (tooth.side > 0 ? j : k), start + (tooth.side > 0 ? k : j));
    }
    for (let i = 0; i < count; i++) {
      const next = (i + 1) % count;
      triangle(0, 1 + next, 1 + i);
      triangle(topCenter, top + i, top + next);
      for (let j = 0; j < rings - 1; j++) {
        const a = 1 + j * count + i, b = 1 + j * count + next;
        triangle(a, b, a + count);
        triangle(b, b + count, a + count);
      }
    }
  }
  const g = meshData(data);
  const old = g.getAttribute('position'), external = g.getAttribute('normal');
  for (let v = 0; v < old.count; v++) {
    // At a severely oblique proximal/incisal transition a pure extension can
    // have a small inward normal component. Remove this component before baking
    // to keep the surface displacement additive at every original vertex.
    const i = v * 3;
    const dx = restored[i] - old.getX(v), dy = restored[i + 1] - old.getY(v), dz = restored[i + 2] - old.getZ(v);
    const length = Math.hypot(dx, dy, dz);
    if (length < .000005) {
      restored[i] = old.getX(v); restored[i + 1] = old.getY(v); restored[i + 2] = old.getZ(v);
      continue;
    }
    const dot = dx * external.getX(v) + dy * external.getY(v) + dz * external.getZ(v);
    if (dot < 0) {
      restored[i] -= external.getX(v) * dot;
      restored[i + 1] -= external.getY(v) * dot;
      restored[i + 2] -= external.getZ(v) * dot;
    }
  }
  const finished = new BufferGeometry();
  finished.setIndex(g.getIndex());
  finished.setAttribute('position', new Float32BufferAttribute(restored, 3));
  finished.computeVertexNormals();
  const baseNormals = g.getAttribute('normal').array;
  const finalNormals = finished.getAttribute('normal').array;
  const finalPositions = finished.getAttribute('position').array;
  const positions = g.getAttribute('position').array;
  const delta = new Float32Array(positions.length), normalDelta = new Float32Array(positions.length);
  for (let i = 0; i < positions.length; i++) {
    delta[i] = finalPositions[i] - positions[i];
    normalDelta[i] = finalNormals[i] - baseNormals[i];
  }
  g.setAttribute('buildDelta', new Float32BufferAttribute(delta, 3));
  g.setAttribute('nDelta', new Float32BufferAttribute(normalDelta, 3));
  finished.dispose();
  return g;
}

// Sample the facial surface close to the gum margin. The papilla occupies the
// interproximal concavity, so it recedes in depth as it descends between crowns.
function marginHeight(tooth: Tooth, u: number) {
  const zenith = [.12, .035, .042, -.03, -.048, .11][tooth.kind];
  const a = Math.abs((u - zenith) / (u < zenith ? 1 + zenith : 1 - zenith));
  const contact = tooth.kind + (u <= zenith ? 0 : 1);
  const tip = [1.49, 1.78, 1.67, 2.03, 1.93, 1.93, 2.1][contact]
    + (contact ? tooth.side * .14 * Math.cos(1.9 * contact) : 0);
  const round = .074, span = Math.hypot(1, round);
  const softened = (span - Math.hypot(1 - a, round)) / (span - round);
  return mix(tooth.zenith, tip, Math.pow(Math.max(0, softened), tooth.kind === 0 ? 2.1 : 1.81));
}
function gingivalSection(tooth: Tooth, u: number) {
  const displaced = (u - .095) / (u < .095 ? 1.095 : .905);
  const a = Math.abs(displaced);
  const papilla = smooth(.40, 1, a);
  const edgeY = marginHeight(tooth, u);
  const h = clamp((edgeY - tooth.edge) / (tooth.zenith - tooth.edge), 0, 1);
  const local = (u * tooth.width / 2 -
    toothAxis(tooth, h))
    / (crownWidth(tooth, h) * tooth.width / 2);
  const s = tooth.side * (tooth.center + u * tooth.width / 2);
  const sample = crownPoint(tooth, Math.asin(clamp(local, -.986, .986)), h, 1);
  const center = world(s, 0, 0), outward = turn(Math.abs(s));
  const surfaceDepth = (sample.base[0] - center[0]) * Math.sin(outward) * tooth.side +
    (sample.base[2] - center[2]) * Math.cos(outward);
  const contactDepth = .62 + .06 * Math.cos(.27 * s);
  const gumDepth = mix(Math.max(.39, surfaceDepth) + .075, contactDepth, smooth(.83, .995, Math.abs(u)));
  return {s, edgeY, gumDepth, papilla};
}

function makeGingiva(rows: Tooth[][], high: boolean) {
  const data = emptySurface();
  const columns = high ? 36 : 24;
  const frontRings = high ? 19 : 13, backRings = high ? 12 : 9;
  const cross = 2 + frontRings + backRings;
  const rowLength = widths.reduce((a, b) => a + b, 0);
  const ordered = [...rows[0]].reverse().concat(rows[1]);
  for (let cell = 0; cell < ordered.length; cell++) {
    const tooth = ordered[cell];
    const end = cell === ordered.length - 1 ? columns : columns - 1;
    for (let i = 0; i <= end; i++) {
      const u = tooth.side * (2 * i / columns - 1);
      const {s, edgeY, gumDepth, papilla} = gingivalSection(tooth, u);
      const root = bell(u - .06, .65);
      const posterior = smooth(22, rowLength, Math.abs(s));
      const crest = 9.82 + 1.16 * Math.sin(.18 * Math.abs(s) - .85)
        + .67 * Math.cos(.087 * s + .92) + .27 * Math.sin(.39 * s + .7)
        - 2.0 * posterior + .34 * Math.sin(.085 * s) - .41 * bell(s - .22, 1.65);
      const upperDepth = -1.82 - 1.21 * posterior + .34 * Math.sin(.28 * s) + .15 * root;
      const tipFade = smooth(rowLength - 2.5, rowLength + .3, Math.abs(s));
      const put = (y: number, z: number, t: number, face: number) => {
        const p = world(s, mix(y, (edgeY + crest) / 2, tipFade * .7), mix(z, -1.5, tipFade * .78));
        data.positions.push(...p);
        data.dental.push(s / rowLength, t, papilla, face);
      };
      // Underside of the free margin folds back into the sulcus, connecting the
      // cuff to the embedded cervical crown without an exposed straight seam.
      put(edgeY + .15, gumDepth - .34, 0, .85);
      for (let j = 0; j <= frontRings; j++) {
        const t = j / frontRings;
        const roll = (.18 + .04 * root) * Math.sin(Math.PI * smooth(0, .17, t));
        const tissue = (.54 + .25 * root) * Math.sin(t * Math.PI);
        const eminence = [.29, .20, .67, .28, .23, .19][tooth.kind];
        const ridge = eminence * bell(t - .56, .28) * bell(u - toothAxis(tooth, t) * .17, .57);
        const upperTissue = 1.71 + .42 * posterior + .17 * Math.cos(.21 * s);
        const marginal = mix(gumDepth, upperTissue, smooth(.02, .44, t));
        const frenulum = .34 * bell(s - .13 * Math.sin(t * 3), .66 + .80 * t) * smooth(.24, .85, t);
        const fold = -.17 * bell(t - .78, .085) * (.8 + .2 * Math.cos(s * .32));
        const y = mix(edgeY, crest, Math.sin(t * Math.PI * .5));
        const z = mix(marginal, upperDepth, t * t) + roll + tissue + ridge + frenulum + fold;
        put(y, z, t, 1);
      }
      const palatalDepth = tooth.kind > 2 ? -4.75 : -3.29;
      for (let j = 1; j <= backRings; j++) {
        const t = j / backRings;
        const y = mix(crest, edgeY + .45, (1 - Math.cos(t * Math.PI)) * .5);
        const z = mix(upperDepth, palatalDepth, Math.sin(t * Math.PI * .5))
          - .78 * Math.sin(t * Math.PI);
        put(y, z, 1 - t, 1 - smooth(0, .48, t));
      }
    }
  }
  const cols = data.positions.length / (3 * cross);
  for (let i = 0; i < cols - 1; i++) {
    for (let j = 0; j < cross; j++) {
      const a = i * cross + j, b = a + cross;
      const c = i * cross + (j + 1) % cross, d = c + cross;
      data.indices.push(a, b, c, b, d, c);
    }
  }
  for (let j = 1; j < cross - 1; j++) {
    data.indices.push(0, j, j + 1);
    const last = (cols - 1) * cross;
    data.indices.push(last, last + j + 1, last + j);
  }
  return meshData(data);
}

/** Original closed meshes in millimetres. Dispose both geometries on teardown. */
export function createDentition(detail: 'low' | 'high') {
  const rows = [makeRow(-1), makeRow(1)];
  const high = detail === 'high';
  return {enamel: makeEnamel(rows.flat(), high), gingiva: makeGingiva(rows, high)};
}
