import { DoubleSide, ShaderMaterial, type Texture } from 'three';

// A body increment sweeps out from the proximal labial margin; a thinner layer is
// feathered over it. The same field drives the displaced mesh and its optical response.
const applicationField = /* glsl */ `
  vec4 compositeField(vec4 anatomy, float progress) {
    float phase = clamp((progress - .295) / .432, 0.0, 1.0);
    float stepTime = phase * (9.40 + 1.32 * (1.0 - phase));
    float t = clamp((stepTime - anatomy.w) / 2.40, 0.0, 1.0);
    float h = clamp(anatomy.y, 0.0, 1.0);
    float x = anatomy.x;
    float side = anatomy.w < 3.5 ? -1.0 : 1.0;
    float sweepX = x + .19 * sin(3.0 * h + .37 * anatomy.w);
    vec2 fromMargin = vec2((sweepX + 1.06) * .34, (h - .98 + side * x * .057) * 1.02);
    float firstArrival = .011 + .51 * length(fromMargin);
    float capArrival = .43 + .29 * (1.0 - h) + .13 * (x * .5 + .5)
      + .044 * sin(3.1 * x + 3.8 * h + .63 * anatomy.w);
    float body = smoothstep(firstArrival - .044, firstArrival + .112, t) * smoothstep(0.0, .032, t);
    float cap = smoothstep(capArrival - .053, capArrival + .076, t) * body;
    float eligible = 1.0 - step(7.5, anatomy.w);
    // Bell-shaped mechanical relief dissipates after the spreading tool's pass.
    float fold = 4.0 * body * (1.0 - body) + .66 * 4.0 * cap * (1.0 - cap);
    return vec4(body, cap, fold, .68 * body + .32 * cap) * eligible;
  }
`;

const vertex = /* glsl */ `
  attribute vec4 dental;
  attribute float visibility;
  #ifdef ENAMEL
    attribute vec3 buildDelta;
    attribute vec3 nDelta;
    varying float vLayerDepth;
    ${applicationField}
  #endif
  uniform float uProgress;
  varying vec4 vDental;
  varying vec3 vPosition;
  varying vec3 vNormal;
  varying float vVisibility;

  void main() {
    vDental = dental;
    vVisibility = visibility;
    vec3 surface = position;
    vec3 surfaceNormal = normal;
    #ifdef ENAMEL
      vec4 field = compositeField(dental, uProgress);
      // The baked delta already includes the smooth, patient-specific emergence
      // margins. Distributed labial resin cannot bridge the interdental space.
      float face = clamp(dental.z, 0.0, 1.0);
      float bodyZone = face * (1.0 - smoothstep(.62, .97, abs(dental.x)))
        * smoothstep(.015, .18, dental.y) * (1.0 - smoothstep(.70, .97, dental.y));
      float relief = bodyZone * (.10 * field.w + .15 * field.z);
      surface += buildDelta * field.w + normal * relief;
      surfaceNormal = normalize(normal + nDelta * field.w);
      vLayerDepth = max(0.0, dot(buildDelta, normal)) + .10 * bodyZone;
    #endif
    vPosition = (modelMatrix * vec4(surface, 1.0)).xyz;
    vNormal = mat3(modelMatrix) * surfaceNormal;
    gl_Position = projectionMatrix * viewMatrix * vec4(vPosition, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform float uProgress;
  uniform sampler2D uSurface;
  uniform float uLighting;
  varying vec4 vDental;
  varying vec3 vPosition;
  varying vec3 vNormal;
  #ifdef ENAMEL
    varying float vLayerDepth;
    ${applicationField}
  #endif
  varying float vVisibility;

  vec3 perturb(vec3 n, vec2 heightGradient) {
    vec3 dx = dFdx(vPosition), dy = dFdy(vPosition);
    vec3 a = cross(dy, n), b = cross(n, dx);
    float det = dot(dx, a);
    return normalize(abs(det) * n - sign(det) * (heightGradient.x * a + heightGradient.y * b));
  }

  // Analytic rectangular emitters are sampled in reflection space. The roughness
  // broadens each edge and conserves its approximate integrated radiance.
  float softbox(vec3 r, vec3 axis, vec2 size, float angle, float roughness) {
    axis = normalize(axis);
    float depth = dot(r, axis);
    vec3 side = normalize(cross(vec3(0.0, 1.0, 0.0), axis));
    vec3 up = cross(axis, side);
    vec2 p = vec2(dot(r, side), dot(r, up)) / max(0.12, depth);
    vec2 q = vec2(p.x * cos(angle) - p.y * sin(angle), p.x * sin(angle) + p.y * cos(angle));
    float blur = 0.018 + roughness * roughness * 1.9;
    float radius = min(size.x, size.y) * 0.23;
    vec2 d = abs(q) - size + radius;
    float sdf = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - radius;
    float falloff = 1.0 - smoothstep(-blur * 0.65, blur * 1.8, sdf);
    return falloff * size.x * size.y / ((size.x + blur * 0.35) * (size.y + blur * 0.35))
      * smoothstep(0.0, 0.16, depth);
  }

  // Cook–Torrance response to the small diffuse modelling lamp beside the camera.
  // Trowbridge–Reitz GGX distribution with height-correlated Smith visibility.
  float modellingSpecular(vec3 n, vec3 view, vec3 light, float rough, float f0) {
    vec3 halfVector = normalize(view + light);
    float nl = max(dot(n, light), 0.0), nv = max(dot(n, view), 0.001);
    float nh = max(dot(n, halfVector), 0.0), vh = max(dot(view, halfVector), 0.0);
    float a = rough * rough, a2 = a * a;
    float denom = 1.0 + nh * nh * (a2 - 1.0);
    float distribution = a2 / (3.141593 * denom * denom);
    float visibility = 0.5 / max(0.001,
      nl * sqrt(nv * nv * (1.0 - a2) + a2) + nv * sqrt(nl * nl * (1.0 - a2) + a2));
    return distribution * visibility * (f0 + (1.0 - f0) * pow(1.0 - vh, 5.0)) * nl;
  }

  vec3 illuminate(vec3 color, vec3 n, vec3 view, float rough, float scatter, float ao, float coat) {
    float inspection = smoothstep(.04, .30, uLighting);
    float application = smoothstep(.29, .73, uLighting);
    float sweep = smoothstep(.72, .92, uLighting);
    // Grazing light first reveals the original texture, then follows the labial
    // modelling pass. The polishing arc travels once across the finished arch.
    vec3 keyLocation = vec3(-31.0 - 4.0 * inspection + 17.0 * application + 13.0 * sweep,
                            19.0 + 2.0 * application + 5.0 * sweep, 38.0 - 4.0 * inspection);
    vec3 key = normalize(keyLocation - vPosition);
    vec3 fill = normalize(vec3(37.0 + 5.0 * sweep, 13.0 - 6.0 * application, 24.0) - vPosition);
    vec3 rim = normalize(vec3(0.19, 0.66, -0.75));
    // Wide wrapped diffuse lobe approximates light returning from subsurface dentin/tissue.
    float lit = max(dot(n, key), 0.0);
    float wrapped = clamp((dot(n, key) + scatter) / (1.0 + scatter), 0.0, 1.0);
    vec3 direct = vec3(1.05, 0.97, 0.89) * mix(lit, wrapped, 0.68) * 1.05;
    direct += vec3(0.84, 0.91, 1.0) * max(0.0, (dot(n, fill) + 0.18) / 1.18) * 0.32;
    direct += vec3(1.0, 0.88, 0.78) * max(0.0, dot(n, rim)) * 0.39;
    vec3 bounce = mix(vec3(0.080, 0.074, 0.078), vec3(0.19, 0.205, 0.225), n.y * 0.5 + 0.5);
    float nDotV = max(0.0, dot(n, view));
    vec3 reflection = reflect(-view, n);
    #ifdef ENAMEL
      float f0 = 0.052;
    #else
      float f0 = 0.029;
    #endif
    float fresnel = f0 + (1.0 - f0) * pow(1.0 - nDotV, 5.0);
    float catchLight = modellingSpecular(n, view, normalize(vec3(0.23, 0.49, 1.0)), sqrt(rough * rough + 0.054), f0);
    vec3 radiance = vec3(0.10);
    radiance += vec3(6.6, 6.46, 6.3) * softbox(reflection, key, vec2(.17 + .031 * sweep, .45), -.32 + .15 * sweep, rough);
    radiance += vec3(4.2, 4.23, 4.28) * softbox(reflection, fill, vec2(0.098, 0.47), 0.17, rough);
    radiance += vec3(1.5, 1.54, 1.62) * softbox(reflection, vec3(-0.18, 1.0, -0.24), vec2(0.83, 0.14), -0.2, rough);
    radiance += vec3(0.85, 0.95, 1.05) * softbox(reflection, vec3(0.1, -0.85, 1.0), vec2(0.6, 0.14), 0.05, rough);
    // Inverse-square falloff across the curved specimen gives the receding teeth
    // less key and bounce than the central crowns in this close studio setup.
    float falloff = clamp(1920.0 / dot(vec3(-16.0, 13.0, 38.0) - vPosition, vec3(-16.0, 13.0, 38.0) - vPosition), 0.37, 1.05);
    return color * falloff * (1.0 - fresnel * coat) * (direct * mix(ao, 1.0, 0.22) + bounce * ao)
      + (radiance * fresnel + vec3(0.20, 0.202, 0.207) * catchLight) * coat * mix(0.73, 1.0, ao);
  }

  void main() {
    vec3 n = normalize(vNormal);
    if (!gl_FrontFacing) n *= -1.0;
    vec3 view = normalize(cameraPosition - vPosition);
    float h = clamp(vDental.y, 0.0, 1.0);
    float ao = vVisibility;
    vec3 color;
    float rough, scatter, coat, bump;
    vec2 edgeSlope = vec2(0.0);
    #ifdef ENAMEL
      float x = vDental.x;
      float face = clamp(vDental.z, 0.0, 1.0), slot = vDental.w;
      vec4 layup = compositeField(vDental, uProgress);
      float vDeposit = layup.w * face;
      float bodyZone = face * (1.0 - smoothstep(.62, .97, abs(x)))
        * smoothstep(.015, .18, h) * (1.0 - smoothstep(.70, .97, h));
      // Base/finished normals describe fully blended anatomy. During application,
      // restore the travelling thickness gradient so the grazing light describes
      // a material front instead of a colour dissolve across a rigid surface.
      edgeSlope = .75 * vLayerDepth * vec2(dFdx(layup.w), dFdy(layup.w));
      float ridge = .15 * bodyZone * layup.z;
      edgeSlope += vec2(dFdx(ridge), dFdy(ridge));
      float seed = fract(sin(slot * 127.1 + 4.68) * 4375.13);
      vec2 uv = vec2(x * 0.44 + slot * 0.371, h * 0.98 + slot * 0.137);
      vec3 relief = texture2D(uSurface, uv * vec2(1.41, 0.84)).rgb;
      float cloudy = texture2D(uSurface, uv * 0.76 + vec2(0.4, 0.13)).r;
      float polish = smoothstep(0.734, 0.93, uProgress);
      // The cervical third retains more dentin chroma; the incisal window has a
      // cooler optical body and faint mamelon variation in translucent enamel.
      float neck = smoothstep(0.31, 0.96, h + 0.17 * x*x + 0.055 * (cloudy - 0.5));
      float toothTone = sin(slot * 2.61 + 0.51);
      float mamelon = 0.5 + 0.5*cos(x * 9.15 + seed * 1.57 + h * 1.3 + 0.57 * (cloudy - .5));
      float anterior = smoothstep(0.05, 0.47, min(slot, 7.0 - slot));
      float exposure = mix(0.12, 1.0, anterior) * face;
      float enamelWindow = (1.0 - smoothstep(0.016, 0.22 + 0.17 * (1.0 - mamelon) + 0.1 * (relief.r - 0.5), h)) * exposure;
      // Thin dentin lobes transmit warm light between cooler incisal windows.
      float edge = enamelWindow * (1.0 - 0.36 * mamelon);
      float canine = 1.0 - step(0.1, min(abs(slot - 1.0), abs(slot - 6.0)));
      float beforeWarmth = clamp(0.18 + 0.62 * neck + seed * 0.16 + toothTone * 0.10 + 0.29 * canine, 0.0, 1.0);
      vec3 before = mix(vec3(.739, .675, .555), vec3(.536, .342, .166), beforeWarmth);
      before *= 1.0 + 0.095 * toothTone;
      vec3 after = mix(vec3(.89, .857, .789), vec3(.72, .582, .395), neck * 0.74 + 0.075 * canine);
      after *= 1.0 + 0.027 * toothTone;
      vec3 lobeTint = vec3(1.055, 1.009, 0.905);
      float dentinLobes = smoothstep(0.17, 0.84, mamelon) * (1.0 - smoothstep(0.28, 0.68, h));
      before *= mix(vec3(1.0), lobeTint, dentinLobes);
      after *= mix(vec3(1.0), lobeTint, dentinLobes * 0.62);
      // Fresh body composite is denser and slightly warm. The thinner optical
      // layer gradually introduces the restored hue and incisal translucency.
      vec3 bodyResin = mix(after, vec3(.73, .606, .430), .34 + .10 * neck);
      color = mix(before, bodyResin, layup.x * face);
      color = mix(color, after, layup.y * face);
      vec3 opal = mix(vec3(0.38, 0.465, 0.516), vec3(0.59, 0.642, 0.643), cloudy) * mix(0.92, 1.11, vDeposit);
      color = mix(color, opal, edge * (0.72 + 0.28 * cloudy));
      float halo = (1.0 - smoothstep(0.004, 0.038 + 0.015 * cloudy, h)) * face * anterior;
      color = mix(color, vec3(0.83, 0.79, 0.69), halo * 0.42);
      float lineAngle = smoothstep(0.54, 0.94, abs(x));
      color = mix(color, color * vec3(0.93, 0.975, 1.03), lineAngle * face);
      float surfaceCloud = texture2D(uSurface, uv * vec2(1.38, 0.82) + vec2(seed, 0.21)).r;
      color *= vec3(1.0 + (surfaceCloud - .5) * .075, 1.0 + (surfaceCloud - .5) * .104, 1.0 + (surfaceCloud - .5) * .145);
      float fleck = smoothstep(0.56, 0.81, surfaceCloud) * (1.0 - neck) * face;
      color = mix(color, vec3(0.92, 0.895, 0.819), fleck * mix(0.235, 0.12, vDeposit));
      color *= 1.0 + (cloudy - 0.5) * mix(0.115, 0.055, vDeposit);
      // Longitudinal developmental ridges and finer cervical perikymata.
      float striae = sin(h * 249. + h*h*22.0 + x * 2.5 + relief.r * 7.7 + seed * 28.);
      float lobe = cos(x * 9.0 + 0.65 * sin(4.0 * h + seed));
      bump = face * ((0.0003 + 0.00089 * neck) * striae + 0.026 * lobe + 0.006 * (relief.b - 0.5))
        * (1.0 - vDeposit * (0.26 + 0.42 * polish));
      rough = mix(.247 + .055 * neck + .040 * relief.r,
        mix(.38, .165, polish) + .035 * relief.r, vDeposit);
      rough = mix(rough, .183, min(1.0, layup.z) * bodyZone * .78);
      scatter = 0.43 + 0.20 * edge;
      coat = 0.94;
    #else
      float arch = vDental.x, papilla = vDental.z;
      // Use developed arch coordinates for continuous tissue texture around the curve.
      vec2 uv = vec2(arch * 7.5, vPosition.y * 0.207 + vPosition.z * 0.056);
      vec3 tex = texture2D(uSurface, uv).rgb;
      float broad = texture2D(uSurface, uv * 0.31 + vec2(0.29, 0.52)).r;
      float attached = smoothstep(0.05, 0.31, h) * (1.0 - smoothstep(0.65, 1.0, h));
      float margin = 1.0 - smoothstep(0.05, 0.29, h);
      color = mix(vec3(0.31, 0.087, 0.095), vec3(0.485, 0.184, 0.171), 0.24 + 0.70 * attached);
      color = mix(color, vec3(0.443, 0.182, 0.173), margin * 0.74);
      color *= vec3(1.0 + 0.14 * (broad - 0.5), 1.0 + 0.23 * (broad - 0.5), 1.0 + 0.21 * (broad - 0.5));
      color *= 0.975 + 0.059 * tex.r - 0.037 * tex.g * attached;
      float vessels = texture2D(uSurface, vec2(arch * 2.62, vPosition.y * 0.066 + 0.034 * broad)).a;
      color *= mix(vec3(1.), vec3(0.94, 0.59, 0.66), vessels * smoothstep(0.18, 0.82, h));
      float epithelial = smoothstep(0.02, 0.17, h) * (1.0 - smoothstep(0.18, 0.38, h));
      color = mix(color, vec3(0.535, 0.24, 0.22), epithelial * (0.18 + 0.20 * broad));
      color *= 0.92 + 0.16 * broad;
      bump = -0.011 * tex.g * (0.41 + 0.59 * attached) + (tex.r - 0.5) * 0.069 + (tex.b - 0.5) * 0.014;
      rough = 0.33 + 0.10 * attached + 0.083 * tex.r - 0.078 * margin - 0.034 * papilla;
      scatter = 0.52;
      coat = 0.59 + 0.28 * margin + 0.09 * tex.r;
    #endif
    n = perturb(n, vec2(dFdx(bump), dFdy(bump)) + edgeSlope);
    vec3 result = illuminate(color, n, view, rough, scatter, ao, coat);
    gl_FragColor = vec4(result, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function createSurfaceMaterial(enamel: boolean, texture: Texture) {
  return new ShaderMaterial({
    defines: enamel ? { ENAMEL: 1 } : {},
    uniforms: { uProgress: { value: 0 }, uSurface: { value: texture }, uLighting: { value: 0 } },
    vertexShader: vertex, fragmentShader: fragment, side: DoubleSide,
  });
}
