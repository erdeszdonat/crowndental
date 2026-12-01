import {
  Color, Mesh, NeutralToneMapping, PerspectiveCamera, Scene, SRGBColorSpace, Vector3, WebGLRenderer,
  type BufferGeometry,
} from 'three';
import type { DentalAssets } from './assets';
export { loadDentalAssets } from './assets';
import { createSurfaceMaterial } from './materials';
import { MAX_ROTATION } from '../rotation';

export interface RendererOptions {
  context?: WebGL2RenderingContext;
  quality?: 'auto' | 'low' | 'medium' | 'high';
  mobile?: boolean;
  background?: string;
  reducedMotion?: boolean;
  camera?: { zoom?: number; orbit?: number; elevation?: number };
  maxDpr?: number;
}

const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));
const rad = Math.PI / 180;
const smooth = (x: number) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };

function fitSample(surfaces: BufferGeometry[]) {
  const values: number[] = [];
  for (const surface of surfaces) {
    const attr = surface.getAttribute('position');
    const stride = Math.max(1, Math.floor(attr.count / 1300));
    for (let i = 0; i < attr.count; i += stride) values.push(attr.getX(i), attr.getY(i), attr.getZ(i));
  }
  return new Float32Array(values);
}

/** Capture each labial centre from the loaded morphology, in world millimetres. */
function treatmentCentres(enamel: BufferGeometry) {
  const centre = Array.from({ length: 8 }, () => new Vector3());
  const weights = new Float32Array(8);
  const position = enamel.getAttribute('position'), anatomy = enamel.getAttribute('dental');
  for (let i = 0; i < position.count; i++) {
    const tooth = Math.round(anatomy.getW(i));
    if (tooth < 0 || tooth > 7 || anatomy.getZ(i) < .7) continue;
    const weight = Math.max(0, 1 - Math.abs(anatomy.getX(i)) / .52)
      * Math.max(0, 1 - Math.abs(anatomy.getY(i) - .45) / .30);
    weights[tooth] += weight;
    centre[tooth].x += position.getX(i) * weight;
    centre[tooth].y += position.getY(i) * weight;
    centre[tooth].z += position.getZ(i) * weight;
  }
  return centre.map((point, i) => point.multiplyScalar(1 / Math.max(1, weights[i])));
}

export function createDentalRenderer(canvas: HTMLCanvasElement, options: RendererOptions, model: DentalAssets) {
  const start = performance.now();
  const mobile = options.mobile ?? matchMedia('(max-width: 700px)').matches;
  const quality = options.quality ?? 'auto';
  const low = quality === 'low' || (mobile && quality === 'auto');
  const gpu = new WebGLRenderer({ canvas, context: options.context, antialias: true, alpha: true, stencil: false, powerPreference: 'low-power' });
  gpu.outputColorSpace = SRGBColorSpace;
  gpu.toneMapping = NeutralToneMapping;
  gpu.setClearColor(new Color(options.background || '#000000'), options.background ? 1 : 0);
  gpu.info.autoReset = false;

  const surfaces = [model.enamel, model.gingiva];
  const texture = model.texture;
  const enamel = createSurfaceMaterial(true, texture), gum = createSurfaceMaterial(false, texture);
  const scene = new Scene();
  scene.add(new Mesh(model.enamel, enamel), new Mesh(model.gingiva, gum));

  const camera = new PerspectiveCamera(35, 1, 0.1, 450);
  const specimen = fitSample(surfaces);
  const crowns = treatmentCentres(model.enamel);
  const target = new Vector3(), activeCrown = new Vector3();
  const cap = Math.max(0.65, Math.min(options.maxDpr ?? 3, low ? 1.55 : quality === 'high' ? 2.4 : 2));
  const preferredDpr = Math.min(window.devicePixelRatio || 1, cap);
  let dpr = preferredDpr, width = 1, height = 1, disposed = false;
  let previousPose = NaN, renders = 0, drawMs = 0, gpuMs: number | null = null;
  let rotation = 0;
  let probes = 0, lastAdjust = 0;

  const gl = gpu.getContext() as WebGL2RenderingContext;
  const timing = gl.getExtension('EXT_disjoint_timer_query_webgl2') as {
    TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number;
  } | null;
  let pending: WebGLQuery | null = null;

  function resize(w: number, h: number) {
    if (disposed || !Number.isFinite(w) || !Number.isFinite(h)) return;
    width = Math.max(1, Math.round(w)); height = Math.max(1, Math.round(h));
    const maxPixels = low ? 900000 : quality === 'high' ? 4500000 : 2700000;
    const density = Math.min(dpr, Math.sqrt(maxPixels / (width * height)));
    gpu.setPixelRatio(density);
    gpu.setSize(width, height, false);
    camera.aspect = width / height;
    previousPose = NaN;
  }

  function pose(p: number) {
    if (p === previousPose) return;
    previousPose = p;
    const inspect = smooth((p - .035) / .265);
    const application = clamp((p - .295) / .432, 0, 1);
    const finish = smooth((p - .70) / .23);
    const macro = inspect * (1 - finish);
    const turn = Math.abs(rotation) / MAX_ROTATION;
    // At a side view, widen the macro gate and move its pivot back into the arch
    // so the closest premolars do not obscure the working tooth.
    const framedMacro = macro * (1 - smooth(turn) * .9);
    const workFront = application * (9.40 + 1.32 * (1 - application));
    const active = clamp(workFront - 1.18, .24, 6.76);
    const slot = Math.floor(active);
    activeCrown.copy(crowns[slot]).lerp(crowns[slot + 1], active - slot);
    // Keep both neighbours in shot at the ends. During the main pass, the centre
    // of the frame follows the actual crown receiving the composite increments.
    activeCrown.x *= .81;
    activeCrown.y += 1.25;
    target.set(0, 1, -6).lerp(activeCrown, framedMacro);
    const crossArch = smooth((application - .24) / .72);
    const workingYaw = -30.0 + crossArch * 57.0;
    const cinematicYaw = -37.5 * (1 - inspect) + workingYaw * macro + 3.2 * finish;
    // Either side is reachable from any choreography angle. Turning the model
    // to the right is equivalent to orbiting the camera to the left.
    const yaw = (cinematicYaw * (1 - turn) - rotation + (options.camera?.orbit ?? 0)) * rad;
    const elevation = (-10.0 * (1 - inspect) + (-3.9 + 1.2 * crossArch) * macro - 2.4 * finish + (options.camera?.elevation ?? 0)) * rad;
    const roll = (-6.5 * (1 - inspect) + (-3.6 + 5.2 * crossArch) * macro - .55 * finish) * rad;
    const distance = 122 - 44 * framedMacro;
    camera.position.set(
      target.x + distance * Math.sin(yaw) * Math.cos(elevation),
      target.y + distance * Math.sin(elevation),
      target.z + distance * Math.cos(yaw) * Math.cos(elevation),
    );
    camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    // The opening and reveal fit the projected specimen. The middle of the
    // treatment uses a separately framed macro gate and releases to the full arch.
    const m = camera.matrixWorldInverse.elements;
    let left = Infinity, right = -Infinity, top = -Infinity, bottom = Infinity;
    for (let i = 0; i < specimen.length; i += 3) {
      const x = specimen[i], y = specimen[i + 1], z = specimen[i + 2];
      const inverseDepth = -1 / (m[2] * x + m[6] * y + m[10] * z + m[14]);
      const px = (m[0] * x + m[4] * y + m[8] * z + m[12]) * inverseDepth;
      const py = (m[1] * x + m[5] * y + m[9] * z + m[13]) * inverseDepth;
      left = Math.min(left, px); right = Math.max(right, px);
      bottom = Math.min(bottom, py); top = Math.max(top, py);
    }
    const zoom = clamp(options.camera?.zoom ?? 1, .5, 2.5);
    const fillX = mobile ? .926 : .885, fillY = .85;
    const overviewTan = Math.max((right - left) / (2 * camera.aspect * fillX), (top - bottom) / (2 * fillY));
    // Keep the entire height of a crown within the macro gate, even for wide,
    // short gallery panels, and show at least three neighbouring teeth on phones.
    const gateHeight = Math.max(16.8, (mobile ? 26.0 : 30.0) / camera.aspect);
    const macroTan = gateHeight / (2 * distance);
    const tangent = Math.exp(Math.log(overviewTan) * (1 - framedMacro) + Math.log(macroTan) * framedMacro) / zoom;
    camera.fov = 2 * Math.atan(tangent) / rad;
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = (right + left) * .5 * (1 - framedMacro) / (tangent * camera.aspect);
    camera.projectionMatrix.elements[9] = (top + bottom) * .5 * (1 - framedMacro) / tangent;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }

  function measureGpu() {
    if (!timing || !pending) return;
    if (!gl.getQueryParameter(pending, gl.QUERY_RESULT_AVAILABLE)) return;
    if (!gl.getParameter(timing.GPU_DISJOINT_EXT)) {
      const milliseconds = gl.getQueryParameter(pending, gl.QUERY_RESULT) / 1e6;
      gpuMs = gpuMs === null ? milliseconds : 0.72 * gpuMs + 0.28 * milliseconds;
      probes++;
      if (quality === 'auto' && probes >= 3 && renders - lastAdjust > 24) {
        const budget = mobile ? 24 : 15;
        const next = gpuMs > budget ? Math.max(0.68, dpr * 0.85)
          : gpuMs < budget * 0.53 ? Math.min(preferredDpr, dpr * 1.07) : dpr;
        if (Math.abs(next - dpr) > 0.03) {
          dpr = next;
          resize(width, height);
          lastAdjust = renders;
        }
      }
    }
    gl.deleteQuery(pending); pending = null;
  }

  function draw(p: number, lighting = p) {
    enamel.uniforms.uLighting.value = gum.uniforms.uLighting.value = lighting;
    enamel.uniforms.uProgress.value = gum.uniforms.uProgress.value = p;
    gpu.render(scene, camera);
  }

  function render(progress: number, compare?: number | null) {
    if (disposed) return;
    const t0 = performance.now();
    const p = Number.isFinite(progress) ? clamp(progress, 0, 1) : 0;
    const splitView = compare != null && Number.isFinite(compare);
    measureGpu();
    const query = timing && !pending && renders % 10 === 2 ? gl.createQuery() : null;
    if (query && timing) gl.beginQuery(timing.TIME_ELAPSED_EXT, query);
    pose(options.reducedMotion ? 0.95 : splitView ? 1 : p);
    gpu.info.reset();
    if (splitView) {
      const split = Math.round(width * clamp(compare!, 0, 1));
      gpu.setScissorTest(true);
      if (split > 0) { gpu.setScissor(0, 0, split, height); draw(0, 1); }
      if (split < width) { gpu.setScissor(split, 0, width - split, height); draw(1); }
      gpu.setScissorTest(false);
    } else {
      draw(p);
    }
    if (query && timing) { gl.endQuery(timing.TIME_ELAPSED_EXT); pending = query; }
    drawMs = performance.now() - t0;
    renders++;
  }

  const setupMs = performance.now() - start;
  return {
    render, resize,
    setRotation(degrees: number) {
      if (!Number.isFinite(degrees)) return;
      const next = clamp(degrees, -MAX_ROTATION, MAX_ROTATION);
      if (next === rotation) return;
      rotation = next;
      previousPose = NaN;
    },
    stats: () => ({
      renders, calls: gpu.info.render.calls, triangles: gpu.info.render.triangles,
      geometries: gpu.info.memory.geometries, textures: gpu.info.memory.textures,
      programs: gpu.info.programs?.length ?? 0, dpr: gpu.getPixelRatio(), width, height,
      quality: low ? 'low' : 'high', cpuSubmitMs: drawMs, gpuMs, setupMs,
    }),
    dispose() {
      if (disposed) return;
      disposed = true;
      if (pending) gl.deleteQuery(pending);
      scene.clear();
      model.enamel.dispose(); model.gingiva.dispose(); enamel.dispose(); gum.dispose(); texture.dispose();
      gpu.dispose();
      // The host may immediately reuse this canvas after a breakpoint change.
      // Explicit resource disposal preserves its browser-owned drawing context.
    },
  };
}

export type DentalRenderer = ReturnType<typeof createDentalRenderer>;
