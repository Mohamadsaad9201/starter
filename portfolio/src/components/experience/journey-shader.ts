/**
 * Master journey shader — a single fullscreen fragment shader that renders the
 * entire Halcyon flight: an endless sea crossed through four gates, each opening
 * into a different biome. There is no longer any tunnel / burst — the whole
 * journey stays on the water. Scroll-driven uniforms set from `JourneyCanvas`:
 *
 *   - SEA      — golden / ember / moonlit / emerald ocean with the brass gate
 *                ring, perspective waves and a mirrored reflection (faithful to
 *                the reference scenes). The 8 palette colours + the fog colour
 *                are blended between biomes in JS and fed as `uc*` / `ucFog`.
 *   - FOG      — `uFog` hazes the horizon so gates rise smoothly out of the mist
 *                (it spikes at the midpoint between biomes to mask the swap).
 *   - WAVES    — `uWaveTime` is a phase accumulated on the CPU at a variable rate
 *                (faster while scrolling), so the sea speeds up smoothly on scroll
 *                without the phase teleport that scaling absolute time would cause.
 *                Swells always roll toward the camera; amplitude is `uSwell`.
 *   - STARS / AURORA — `uStars`, `uAurora` fade the night & dawn sky effects in.
 *
 * GLSL ES 1.00 (three's default `ShaderMaterial`); gamma applied inline.
 *
 * 📖 Docs: obsidian/frontend/halcyon-experience.md
 */
import * as THREE from "three";

import { BIOMES, SHADER_TUNING, type SeaPalette } from "@/config/journey";

export const NRIP = 24;

const COLOR_KEYS: (keyof SeaPalette)[] = [
  "skyTop",
  "skyHorizon",
  "sun",
  "cloudLit",
  "cloudDark",
  "waterDeep",
  "goldLight",
  "goldDark",
];

/** uniform name (`ucSkyTop`, …) for a palette key. */
const colorUniformName = (key: keyof SeaPalette) =>
  "uc" + key.charAt(0).toUpperCase() + key.slice(1);

export function hexToVec3(hex: string): THREE.Vector3 {
  const n = parseInt(hex.slice(1), 16);
  return new THREE.Vector3(
    ((n >> 16) & 255) / 255,
    ((n >> 8) & 255) / 255,
    (n & 255) / 255,
  );
}

/** Pre-computed Vector3 colours for every biome, so per-frame blending is just
 *  a `lerp` with no string parsing. */
const BIOME_COLORS = BIOMES.map((b) => {
  const palette: Record<string, THREE.Vector3> = {};
  for (const key of COLOR_KEYS) palette[key] = hexToVec3(b.palette[key]);
  return { palette, fog: hexToVec3(b.fogColor) };
});

export type JourneyUniforms = Record<string, THREE.IUniform>;

export function createUniforms(): JourneyUniforms {
  const a0 = BIOMES[0].atmosphere;
  const u: JourneyUniforms = {
    uRes: { value: new THREE.Vector2(1, 1) },
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0, 0) },

    // sea geometry / look
    uHorizon: { value: a0.horizon },
    uSunX: { value: 0.5 },
    uSunY: { value: a0.sunY },
    uSunGlow: { value: a0.sunGlow },
    uSunCore: { value: a0.sunCore },
    uSunBright: { value: a0.sunBright },
    uCloudScale: { value: a0.cloudScale },
    uCloudSpeed: { value: SHADER_TUNING.cloudSpeed },
    uCloudCover: { value: a0.cloudCover },
    uCloudSoft: { value: a0.cloudSoft },
    uCloudOpac: { value: a0.cloudOpacity },
    uRingX: { value: 0.5 },
    uRingR: { value: 0.14 },
    uRingAlpha: { value: 0 },
    uTube: { value: SHADER_TUNING.tube },
    uGoldSpec: { value: SHADER_TUNING.goldSpec },
    uCamH: { value: SHADER_TUNING.camHeight },
    uWaveScale: { value: a0.waveScale },
    uWaveDetail: { value: SHADER_TUNING.waveDetail },
    uWaveSpeed: { value: SHADER_TUNING.waveSpeed },
    uWaveAmp: { value: a0.waveAmp },
    uStretch: { value: SHADER_TUNING.stretch },
    uReflFall: { value: SHADER_TUNING.reflFall },
    uGrain: { value: SHADER_TUNING.grain },

    // journey atmosphere
    uFog: { value: a0.baseFog },
    uWaveTime: { value: 0 },
    uScroll: { value: 0 },
    uStars: { value: a0.stars },
    uAurora: { value: a0.aurora },
    uSwell: { value: a0.swell },
    ucFog: { value: BIOME_COLORS[0].fog.clone() },

    // cursor-trail ripples
    uRipPos: { value: Array.from({ length: NRIP }, () => new THREE.Vector2()) },
    uRipAge: { value: new Array(NRIP).fill(1e3) },
    uRipFreq: { value: 30 },
    uRipDecay: { value: 2.2 },
    uRipFalloff: { value: 4.5 },
    uRipAmp: { value: 0.45 },
  };
  for (const key of COLOR_KEYS) {
    u[colorUniformName(key)] = { value: BIOME_COLORS[0].palette[key].clone() };
  }
  return u;
}

/** Blend the 8 sea colours + fog colour between biomes `iA` and `iB` by `t`. */
export function applyBlendedColors(
  uniforms: JourneyUniforms,
  iA: number,
  iB: number,
  t: number,
) {
  const A = BIOME_COLORS[iA];
  const B = BIOME_COLORS[iB];
  for (const key of COLOR_KEYS) {
    (uniforms[colorUniformName(key)].value as THREE.Vector3)
      .copy(A.palette[key])
      .lerp(B.palette[key], t);
  }
  (uniforms.ucFog.value as THREE.Vector3).copy(A.fog).lerp(B.fog, t);
}

export const vertexShader = /* glsl */ `
  void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

export const fragmentShader = /* glsl */ `
  precision highp float;
  #define PI 3.14159265
  #define NRIP ${NRIP}

  uniform vec2  uRes, uMouse;
  uniform vec2  uRipPos[NRIP];
  uniform float uRipAge[NRIP];
  uniform float uTime;
  uniform float uHorizon, uSunX, uSunY, uSunGlow, uSunCore, uSunBright;
  uniform float uCloudScale, uCloudSpeed, uCloudCover, uCloudSoft, uCloudOpac;
  uniform float uRingX, uRingR, uRingAlpha, uTube, uGoldSpec;
  uniform float uCamH, uWaveScale, uWaveDetail, uWaveSpeed, uWaveAmp, uStretch;
  uniform float uReflFall, uGrain;
  uniform float uRipFreq, uRipDecay, uRipFalloff, uRipAmp;
  uniform float uFog, uWaveTime, uScroll, uStars, uAurora, uSwell;
  uniform vec3  ucSkyTop, ucSkyHorizon, ucSun, ucCloudLit, ucCloudDark, ucWaterDeep, ucGoldLight, ucGoldDark, ucFog;

  float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p){
    vec2 i = floor(p), f = fract(p);
    float a = hash(i), b = hash(i + vec2(1,0)), c = hash(i + vec2(0,1)), d = hash(i + vec2(1,1));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }
  float fbm(vec2 p){
    float s = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++){ s += a * noise(p); p = p * 2.02 + vec2(11.3, 7.7); a *= 0.5; }
    return s;
  }
  float aspect(){ return uRes.x / uRes.y; }

  // ---- SKY + SUN/MOON + STARS + AURORA + CLOUDS + GATE RING above the water ----
  vec3 worldColor(vec2 uv){
    float ar = aspect();

    float st = clamp((uv.y - uHorizon) / max(0.0001, 1.0 - uHorizon), 0.0, 1.0);
    vec3 col = mix(ucSkyHorizon, ucSkyTop, pow(st, 0.7));

    // aurora curtains (dawn biome) — soft vertical bands high in the sky
    if (uAurora > 0.001) {
      float sky = smoothstep(uHorizon + 0.02, 0.96, uv.y);
      float bands = fbm(vec2(uv.x * ar * 2.0 + uTime * 0.05, uv.y * 3.0 - uTime * 0.08));
      float curtain = smoothstep(0.46, 0.86, bands) * sky;
      vec3 auroraCol = mix(ucGoldLight, ucSkyHorizon, 0.4);
      col += auroraCol * curtain * uAurora * 0.6;
    }

    // twinkling starfield — small round points, denser high
    if (uStars > 0.001) {
      vec2 sp = vec2(uv.x * ar, uv.y) * 112.0;
      vec2 cell = floor(sp), f = fract(sp);
      float rnd = hash(cell);
      float present = step(0.88, rnd);
      vec2 starPos = vec2(hash(cell + 1.7), hash(cell + 4.3));
      float point = present * smoothstep(0.16, 0.0, length(f - starPos)) * (0.4 + 0.6 * hash(cell + 9.1));
      float tw = 0.55 + 0.45 * sin(uTime * 2.0 + rnd * 30.0);
      col += ucSun * point * tw * smoothstep(uHorizon, uHorizon + 0.18, uv.y) * uStars * 1.6;
    }

    // sun / moon, low behind the gate
    vec2 sun = vec2(uSunX, uSunY);
    vec2 ds = uv - sun; ds.x *= ar;
    float sd = length(ds);
    float glow = exp(-sd * sd / (uSunGlow * uSunGlow));
    float core = exp(-sd * sd / (uSunCore * uSunCore));
    col = mix(col, ucSun, glow * 0.55);
    col += ucSun * core * uSunBright;

    // cumulus on a perspective CEILING plane — clouds recede to the horizon and
    // stream toward the camera as uScroll advances, so scrolling reads as flying
    // forward under an endless cloudscape. The per-biome scale applies to the
    // SPATIAL part only; the flow phase is added AFTERWARDS, so a biome's
    // cloudScale change can't rescale the (large) flow value and teleport the
    // animation — the clouds flow continuously across every scene, no cut.
    float ch = max(uv.y - uHorizon, 0.0015);
    float cz = 0.42 / ch;                          // depth: huge near horizon
    float cx = (uv.x - 0.5) * ar * cz;
    vec2 cp = vec2(cx, cz) * (uCloudScale * 0.16); // spatial (per-biome) scale
    cp.y += uScroll * 14.0 + uTime * uCloudSpeed * 4.0; // continuous flow toward camera
    cp.x += uMouse.x * 0.2;
    // shape morph — a slowly evolving domain warp so the clouds merge & reform as
    // you scroll, not just translate.
    float ev = uScroll * 1.6 + uTime * 0.07;
    vec2 q = cp + 0.6 * vec2(noise(cp + ev), noise(cp.yx - ev));
    float base = fbm(q);
    float form = fbm(q * 2.1 + base * 1.6);
    float mask = smoothstep(uCloudCover, uCloudCover + uCloudSoft, base * 0.62 + form * 0.5);
    mask *= smoothstep(uHorizon - 0.01, uHorizon + 0.18, uv.y); // thin at the horizon
    mask *= 1.0 / (1.0 + cz * cz * 0.004);          // fade the far (compressed) band
    float lit = smoothstep(0.28, 0.82, form);
    vec3 cloud = mix(ucCloudDark, ucCloudLit, lit);
    cloud = mix(cloud, ucSun, glow * 0.35);
    col = mix(col, cloud, mask * uCloudOpac);

    // BRASS GATE RING — metal tube mirroring the scene
    vec2 dr = uv - vec2(uRingX, uHorizon); dr.x *= ar;
    float rr = length(dr);
    float band = abs(rr - uRingR);
    float aa = max(1.3 / uRes.y, uTube * 0.12);
    float ring = smoothstep(uTube + aa, uTube - aa, band) * uRingAlpha;
    if (ring > 0.001){
      vec2 rad = dr / max(rr, 1e-4);
      float a = clamp((rr - uRingR) / uTube, -1.0, 1.0);
      float round = sqrt(max(0.0, 1.0 - a * a));
      vec3 N = normalize(vec3(rad * a, round + 1e-4));
      vec3 V = vec3(0.0, 0.0, 1.0);
      vec3 L = normalize(vec3(normalize(sun - vec2(uRingX, uHorizon)) * 0.9, 0.55));
      vec3 Rr = reflect(-V, N);
      float upf = Rr.y;
      vec3 env = mix(ucWaterDeep * 1.3, ucSkyHorizon, smoothstep(-0.7, 0.15, upf));
      env = mix(env, ucSkyTop * 1.12, smoothstep(0.15, 0.9, upf));
      env = mix(env, ucSun, glow * 0.55);
      float envLum = dot(env, vec3(0.35, 0.4, 0.25));
      vec3 albedo = mix(ucGoldDark, ucGoldLight, 0.5 + 0.5 * upf);
      vec3 g = albedo * (0.32 + 1.05 * envLum);
      vec3 H = normalize(L + V);
      float spec = pow(max(0.0, dot(N, H)), 110.0);
      g += spec * ucSun * (1.0 + uGoldSpec);
      float sheen = pow(max(0.0, dot(N, normalize(vec3(0.0, 0.9, 0.7)))), 3.5);
      g += sheen * ucGoldLight * 0.22;
      g += ucSun * core * 0.5;
      col = mix(col, g, ring);
    }
    return col;
  }

  vec2 waterPlane(vec2 uv){
    float ar = aspect();
    float b = max(uHorizon - uv.y, 0.0008);
    float wz = uCamH / b;
    float wx = (uv.x - 0.5) * ar * wz;
    return vec2(wx, wz);
  }

  // wave height — a real rolling sea. Big low-frequency swells ALWAYS roll toward
  // the camera (their amplitude set by uSwell, the sea state), with finer chop on
  // top. The phase is driven by uWaveTime — a value ACCUMULATED on the CPU at a
  // variable rate (faster while scrolling). It must not be uTime*(1+flow): uTime
  // is large, so changing the multiplier would teleport the phase and the sea
  // would visibly jump ("shake") on every scroll. Accumulating keeps it smooth.
  float waterH(vec2 uv){
    vec2 w = waterPlane(uv);
    float wx = w.x, wz = w.y;
    float fade = 1.0 / (1.0 + wz * wz * uWaveDetail);
    float t = uWaveTime * uWaveSpeed;     // continuous; rate set on the CPU
    float s = uWaveScale;
    float big = 0.55 + uSwell * 1.9;          // big-wave amplitude (sea state)
    float h = 0.0;
    // dominant long swells — the - t phase makes crests march toward LARGER wz,
    // i.e. they roll from the camera outward into the distance.
    h += sin((wz * 0.65 + wx * 0.10) * s - t * 0.85) * 0.9 * big;
    h += sin((wz * 1.30 - wx * 0.32) * s - t * 1.30) * 0.45 * big * mix(0.6, 1.0, fade);
    h += sin((wz * 2.40 + wx * 0.70) * s - t * 1.90) * 0.22 * fade * (0.7 + uSwell);
    // fine wind chop / ripples — also drifting away into the distance
    h += (fbm(vec2(wx, wz) * s * 1.3 + vec2(0.0, -t * 0.6)) - 0.5) * 0.7 * fade;
    for (int i = 0; i < NRIP; i++){
      float age = uRipAge[i];
      float env = smoothstep(0.0, 0.35, age) * exp(-age * uRipDecay);
      if (env < 0.002) continue;
      float dist = length(w - uRipPos[i]);
      // fade the wave to zero at the centre so there's no amplitude spike (a
      // hard point at dist=0 read as a dark dot on the surface).
      float ring = smoothstep(0.0, 0.14, dist);
      h += sin(dist * uRipFreq - age * uRipDecay * 4.0)
           * env * exp(-dist * uRipFalloff) * uRipAmp * fade * ring;
    }
    return h;
  }

  vec3 waterColor(vec2 uv, float ar){
    float depth = max(uHorizon - uv.y, 0.0);
    float e = 0.0016;
    float hx = waterH(uv + vec2(e, 0.0)) - waterH(uv - vec2(e, 0.0));
    float hy = waterH(uv + vec2(0.0, e)) - waterH(uv - vec2(0.0, e));
    vec2 slope = clamp(vec2(hx, hy) / (2.0 * e), -16.0, 16.0);
    // big swells distort the mirrored reflection far more than calm water
    float amp = uWaveAmp * (depth + 0.02) * (1.0 + uSwell * 1.6);
    vec2 ruv;
    ruv.x = uv.x + slope.x * amp;
    // keep the reflected sample AT/ABOVE the horizon — letting it dip below was
    // sampling the bright horizon band, drawing a sharp moving "front" on the sea.
    ruv.y = max(uHorizon + 0.003, uHorizon + depth * uStretch + slope.y * amp);
    vec3 refl = worldColor(ruv);
    float fres = mix(0.0, 1.0, exp(-depth * uReflFall));
    vec3 col = mix(ucWaterDeep, refl, fres);
    float lum = dot(refl, vec3(0.299, 0.587, 0.114));
    col += refl * smoothstep(0.6, 1.05, lum) * 0.6;
    return col;
  }

  vec3 seaScene(vec2 uv, float ar){
    float center = uHorizon - 0.035;
    float soft   = 0.015;
    vec3 col;
    if (uv.y > center + soft) {
      col = worldColor(uv);
    } else if (uv.y < center - soft) {
      col = waterColor(uv, ar);
    } else {
      float waterMask = smoothstep(center + soft, center - soft, uv.y);
      col = mix(worldColor(uv), waterColor(uv, ar), waterMask);
    }
    float hl = exp(-abs(uv.y - center) * 60.0);
    col += hl * ucSun * 0.12 * exp(-pow((uv.x - uSunX) * 2.0, 2.0));
    return col;
  }

  void main(){
    vec2 uv = gl_FragCoord.xy / uRes;
    float ar = aspect();

    vec3 col = seaScene(uv, ar);

    // atmospheric fog — banded at the horizon (gates rise out of it) plus a
    // gentle global haze. uFog spikes between biomes to mask the palette swap.
    float horizonBand = exp(-abs(uv.y - uHorizon) * 7.0);
    float fog = clamp(uFog * (0.35 + 0.75 * horizonBand), 0.0, 1.0);
    col = mix(col, ucFog, fog);

    // keep the sun glowing THROUGH the fog so it never vanishes between scenes
    // (kept gentle so the centred title stays legible when the sun passes behind)
    vec2 sds = uv - vec2(uSunX, uSunY); sds.x *= ar;
    float sunGlow = exp(-dot(sds, sds) / (uSunGlow * uSunGlow));
    col += ucSun * sunGlow * (0.12 + 0.4 * fog);

    col += (hash(uv * uRes + uTime) - 0.5) * uGrain;
    col = pow(max(col, 0.0), vec3(1.0 / 2.2)); // gamma
    gl_FragColor = vec4(col, 1.0);
  }
`;
