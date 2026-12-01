import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three';

function random(x: number, y: number, size: number, seed: number) {
  const xx = ((x % size) + size) % size, yy = ((y % size) + size) % size;
  let v = Math.imul(xx + 1, 0x85ebca77) ^ Math.imul(yy + seed, 0xc2b2ae3d);
  v = Math.imul(v ^ (v >>> 16), 0x27d4eb2d);
  return ((v ^ (v >>> 15)) >>> 0) / 4294967296;
}

function noise(x: number, y: number, count: number) {
  const dx = x * count, dy = y * count;
  const ix = Math.floor(dx), iy = Math.floor(dy);
  const a = dx - ix, b = dy - iy;
  const u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b);
  const n0 = random(ix, iy, count, 3) * (1 - u) + random(ix + 1, iy, count, 3) * u;
  const n1 = random(ix, iy + 1, count, 3) * (1 - u) + random(ix + 1, iy + 1, count, 3) * u;
  return n0 * (1 - v) + n1 * v;
}

/** Faint, branching vessels underneath the upper mucosa; encoded in the alpha channel. */
function addVasculature(pixels: Uint8Array, size: number) {
  let seed = 16913;
  const uniform = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const branch = (x: number, y: number, dir: number, steps: number, depth: number) => {
    const radius = depth ? 0.0058 : 0.0038;
    const strength = depth ? 0.73 : 0.45;
    const side = uniform() > 0.5 ? 1 : -1;
    let heading = dir;
    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      heading += (uniform() - 0.5) * 0.31 + 0.044 * Math.sin(i * 0.6);
      x += Math.cos(heading) * 0.0048; y += Math.sin(heading) * 0.0048;
      const r = radius * size * (1.0 - 0.48 * t);
      const ix = Math.floor(x * size), iy = Math.floor(y * size);
      const spread = Math.max(1, Math.ceil(r * 2.4));
      for (let dy = -spread; dy <= spread; dy++) for (let dx = -spread; dx <= spread; dx++) {
        const fx = ix + dx + 0.5 - x * size, fy = iy + dy + 0.5 - y * size;
        const u = ((ix + dx) % size + size) % size, v = ((iy + dy) % size + size) % size;
        const a = 4 * (v * size + u) + 3;
        const blood = strength * (1 - 0.75 * t) * Math.exp(-(fx * fx + fy * fy) / (r * r));
        pixels[a] = Math.max(pixels[a], Math.round(255 * blood));
      }
      if (depth && (i === 18 || i === 36)) {
        branch(x, y, heading + side * (i === 18 ? 0.74 : -0.81), 16 + Math.floor(12 * uniform()), depth - 1);
      }
    }
  };
  for (let i = 0; i < 10; i++) branch(uniform(), uniform(), -1.57 + (uniform() - 0.5) * 1.7, 45 + Math.floor(uniform() * 24), 1);
}

/** One repeatable, mip-filtered data map for labial microrelief and tissue stipple. */
export function createSurfaceTexture(detail: boolean) {
  const size = detail ? 256 : 128;
  const pixels = new Uint8Array(size * size * 4);
  const cells = 16;
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const x = (i + 0.5) / size, y = (j + 0.5) / size;
    const px = x * cells, py = y * cells, cx = Math.floor(px), cy = Math.floor(py);
    let distance = 10;
    for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
      const fx = cx + ox, fy = cy + oy;
      const dx = px - (fx + 0.14 + 0.72 * random(fx, fy, cells, 43));
      const dy = py - (fy + 0.14 + 0.72 * random(fx, fy, cells, 213));
      distance = Math.min(distance, dx * dx + dy * dy);
    }
    const p = 4 * (j * size + i);
    pixels[p] = 255 * (0.50 * noise(x, y, 4) + 0.31 * noise(x, y, 8) + 0.19 * noise(x, y, 16));
    pixels[p + 1] = 255 * Math.exp(-distance * 15);
    pixels[p + 2] = 255 * (0.6 * noise(x, y, 32) + 0.4 * noise(x, y, 64));
    pixels[p + 3] = 0;
  }
  addVasculature(pixels, size);
  const texture = new DataTexture(pixels, size, size);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}
