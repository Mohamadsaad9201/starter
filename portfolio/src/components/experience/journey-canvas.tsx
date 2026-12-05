"use client";

/**
 * JourneyCanvas — the single fullscreen WebGL leaf that renders the whole
 * Halcyon flight. It owns a Three.js renderer drawing one clip-space quad with
 * the master journey shader, and translates page-scroll progress into the
 * shader's uniforms: the four biomes blend by scroll position, gates rise out of
 * the fog, the waves surge with scroll speed and the foreground clouds rush past
 * the camera.
 *
 * It hooks the app-wide ticker (`useLoop`) rather than starting its own rAF.
 * Cursor movement leaves perspective ripple trails on the sea. Calls `onReady`
 * once the first frame has drawn so the loader can dismiss and release scroll.
 *
 * 📖 Docs: obsidian/frontend/halcyon-experience.md
 */
import { useEffect, useRef } from "react";
import * as THREE from "three";
import type Lenis from "lenis";

import { useLoop } from "@/hooks/animation/use-render-loop";
import { lerp } from "@/utils/math";
import { BIOMES, BIOME_CENTERS, SHADER_TUNING, journeyProgress, journeyScrollMax } from "@/config/journey";
import { liveControls } from "./controls";
import {
  NRIP,
  applyBlendedColors,
  createUniforms,
  fragmentShader,
  vertexShader,
  type JourneyUniforms,
} from "./journey-shader";
import { createWatch, FLOAT_SPEED, type WatchController } from "./journey-watch";

/** fire onReady this long after mount even if the model is still loading */
const READY_FALLBACK_MS = 7000;

interface JourneyCanvasProps {
  onReady?: () => void;
  /** flips true when the loader veil begins lifting — triggers the fly-down */
  started?: boolean;
}

// Cinematic entrance: camera drops from high above (horizon high, looking down,
// thick mist) and levels off skimming the water as it clears.
const ENTRANCE_DURATION = 2.8; // seconds
const ENTRANCE_FROM = { horizon: 0.74, camH: 0.5, fog: 0.85 };
const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

const ramp = (p: number, a: number, b: number) =>
  Math.min(1, Math.max(0, (p - a) / (b - a)));
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * A gate fly-through centred on `center`: the ring rises out of the fog as we
 * approach (alpha fades up), reaches the camera near the centre, then swells
 * past and fades. Returns alpha 0 outside its window.
 */
const gatePass = (p: number, center: number) => {
  const start = center - 0.12;
  const end = center + 0.1;
  if (p < start || p > end) return { r: 0.14, alpha: 0 };
  const local = ramp(p, start, end);
  const r = lerp(0.13, 1.7, Math.pow(local, 1.6));
  const alpha =
    smooth(ramp(local, 0, 0.22)) * (1 - smooth(ramp(local, 0.8, 1)));
  return { r, alpha };
};

/**
 * Intro gate — an extra ring already at full, screen-filling size at the very
 * start; as you begin scrolling you fly through it (it expands past the camera
 * and fades), before the first biome's gate rises from the fog.
 */
const introGate = (p: number) => {
  const end = 0.09;
  if (p > end) return { r: 0.72, alpha: 0 };
  const t = ramp(p, 0, end);
  const r = lerp(0.72, 1.35, smooth(t)); // full-screen arch → expands past the camera
  const alpha = 1 - smooth(ramp(p, 0.02, end)); // hold, then fade as you pass
  return { r, alpha };
};

/** Locate the current biome blend: indices iA→iB and eased weight t. */
const biomeBlend = (p: number) => {
  if (p <= BIOME_CENTERS[0]) return { iA: 0, iB: 0, t: 0, seg: -1, raw: 0 };
  const last = BIOME_CENTERS.length - 1;
  if (p >= BIOME_CENTERS[last])
    return { iA: last, iB: last, t: 0, seg: -1, raw: 0 };
  for (let k = 0; k < last; k++) {
    if (p >= BIOME_CENTERS[k] && p < BIOME_CENTERS[k + 1]) {
      const raw = ramp(p, BIOME_CENTERS[k], BIOME_CENTERS[k + 1]);
      return { iA: k, iB: k + 1, t: smooth(raw), seg: k, raw };
    }
  }
  return { iA: last, iB: last, t: 0, seg: -1, raw: 0 };
};

export function JourneyCanvas({ onReady, started }: JourneyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startedRef = useRef(false);
  const entranceStart = useRef<number | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.Camera | null>(null);
  const uniformsRef = useRef<JourneyUniforms | null>(null);
  const watchRef = useRef<WatchController | null>(null);
  const modelLoadedRef = useRef(false);
  const mountTimeRef = useRef(0);
  const readyRef = useRef(false);
  const reduceMotionRef = useRef(false);
  const seaReadyRef = useRef(false);
  // Minimum ms between sea frames: ~60 fps on a fine pointer (desktop), every tick on touch.
  const frameGapRef = useRef(0);
  const lastDrawRef = useRef(-Infinity);

  // scroll-speed (flow) tracking + accumulated wave phase
  const flow = useRef(0);
  const lastScroll = useRef(0);
  const lastTime = useRef(0);
  const wavePhase = useRef(0);
  const lastBobVel = useRef(1); // watch float velocity sign, for trough-spawn ripples
  const entranceRippleFired = useRef(false); // one-shot ripple as the clock lands

  // cursor-trail ripple pool, in water-plane (wx, wz) coords
  const ripBirth = useRef<number[]>(new Array(NRIP).fill(-1e3));
  const ripIdx = useRef(0);
  const lastDrop = useRef({ x: 0, y: 0 });
  const mouse = useRef(new THREE.Vector2());
  const mouseTarget = useRef(new THREE.Vector2());

  // mirror the `started` prop into a ref the mount-only render loop can read
  useEffect(() => {
    startedRef.current = !!started;
  }, [started]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    reduceMotionRef.current =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 1);
    renderer.autoClear = false; // two passes (sea quad → watch) composite manually
    renderer.toneMapping = THREE.ACESFilmicToneMapping; // affects the lit model only
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    const camera = new THREE.Camera();
    sceneRef.current = scene;
    cameraRef.current = camera;

    // 3D pocket clock, composited over the sea in a second pass
    mountTimeRef.current = performance.now();
    const watch = createWatch(renderer, () => {
      modelLoadedRef.current = true;
    });
    watchRef.current = watch;

    const uniforms = createUniforms();
    uniformsRef.current = uniforms;

    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    quad.frustumCulled = false;
    scene.add(quad);

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      // The raymarched sea is pure fill: at DPR 2 on a 1440×900 laptop it
      // shades ~5.2 MP a frame and drops frames on scroll. Desktop (a fine
      // pointer) caps at 1.5 (−44 % fill, owner D-031); touch keeps 2.
      const coarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 2 : 1.5);
      // …and draws at most ~60 fps there: on a 120 Hz panel every tick was a second full
      // raymarch per 60 Hz frame, all fill, for motion this slow (D-031, pipeline lever 7).
      frameGapRef.current = coarse ? 0 : 1000 / 60 - 1;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      uniforms.uRes.value.copy(renderer.getDrawingBufferSize(new THREE.Vector2()));
      watch.setAspect(w / h);
    };
    resize();
    window.addEventListener("resize", resize);

    const onPointerMove = (e: PointerEvent) => {
      const sx = e.clientX / window.innerWidth;
      const sy = 1 - e.clientY / window.innerHeight;
      mouseTarget.current.set(sx * 2 - 1, sy * 2 - 1);
      if (Math.hypot(sx - lastDrop.current.x, sy - lastDrop.current.y) > 0.02) {
        const b = (uniforms.uHorizon.value as number) - sy;
        if (b > 0.012) {
          const ar = window.innerWidth / window.innerHeight;
          const wz = (uniforms.uCamH.value as number) / b;
          const wx = (sx - 0.5) * ar * wz;
          const pool = uniforms.uRipPos.value as THREE.Vector2[];
          pool[ripIdx.current].set(wx, wz);
          ripBirth.current[ripIdx.current] = performance.now() / 1000;
          ripIdx.current = (ripIdx.current + 1) % NRIP;
        }
        lastDrop.current = { x: sx, y: sy };
      }
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    // Compile the sea's program without blocking on the link
    // (KHR_parallel_shader_compile); the loop draws only once it's ready. The
    // first frame used to compile it synchronously inside the mount task
    // (with the env bake, ~180 ms on a phone). The loader veil covers the
    // canvas until the model is in, so nothing visible waits on this.
    let alive = true;
    void renderer.compileAsync(scene, camera).then(() => {
      if (alive) seaReadyRef.current = true;
    });

    return () => {
      alive = false;
      seaReadyRef.current = false;
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      watch.dispose();
      material.dispose();
      quad.geometry.dispose();
      renderer.dispose();
      rendererRef.current = null;
      sceneRef.current = null;
      cameraRef.current = null;
      uniformsRef.current = null;
      watchRef.current = null;
    };
  }, []);

  useLoop(
    (time) => {
      const renderer = rendererRef.current;
      const uniforms = uniformsRef.current;
      if (!renderer || !uniforms || !seaReadyRef.current) return;
      if (time - lastDrawRef.current < frameGapRef.current) return;
      lastDrawRef.current = time;

      const now = performance.now() / 1000;
      uniforms.uTime.value = reduceMotionRef.current ? 0 : now;

      mouse.current.lerp(mouseTarget.current, 0.08);
      (uniforms.uMouse.value as THREE.Vector2).copy(mouse.current);

      const ages = uniforms.uRipAge.value as number[];
      for (let i = 0; i < NRIP; i++) ages[i] = now - ripBirth.current[i];

      // ---- scroll progress + flow (speed) ----
      const lenis = (window as unknown as { lenis?: Lenis }).lenis;
      const scrollY = lenis ? lenis.scroll : window.scrollY;
      // Progress through the flight only — the paper page below it covers the
      // canvas, so stop drawing once it has (no GPU work behind the page).
      if (scrollY > journeyScrollMax() + window.innerHeight * 1.2) return;
      const p = journeyProgress(scrollY);

      const dt = Math.max(1e-3, now - lastTime.current);
      const speed = Math.abs(scrollY - lastScroll.current) / dt; // px/s
      lastScroll.current = scrollY;
      lastTime.current = now;
      // smoothed scroll speed → speeds up the WAVE PHASE (not amplitude). The
      // phase is ACCUMULATED at this variable rate (never uTime*(1+flow), which
      // would teleport the phase and make the sea shake on scroll). Frozen under
      // reduced motion.
      const targetFlow = Math.min(1, speed / 2600);
      flow.current = lerp(flow.current, targetFlow, 0.07);
      if (!reduceMotionRef.current) {
        wavePhase.current += Math.min(dt, 0.05) * (1 + flow.current * 1.6);
      }
      uniforms.uWaveTime.value = wavePhase.current;

      // sky flows toward the camera with scroll (uScroll), and the sun tracks
      // straight down the centre — from high (center-top) to setting into the sea
      // (center-bottom) — as a clear, always-visible progress cue.
      uniforms.uScroll.value = p;
      uniforms.uSunX.value = 0.5;
      uniforms.uSunY.value = lerp(0.82, 0.16, p);

      // ---- biome blend (palette + atmosphere) ----
      const { iA, iB, t, seg, raw } = biomeBlend(p);
      applyBlendedColors(uniforms, iA, iB, t);
      const A = BIOMES[iA].atmosphere;
      const B = BIOMES[iB].atmosphere;
      // uSunY/uSunX are driven by scroll (above), not per-biome.
      uniforms.uSunGlow.value = lerp(A.sunGlow, B.sunGlow, t);
      uniforms.uSunCore.value = lerp(A.sunCore, B.sunCore, t);
      uniforms.uSunBright.value = lerp(A.sunBright, B.sunBright, t);
      uniforms.uCloudCover.value = lerp(A.cloudCover, B.cloudCover, t);
      uniforms.uCloudOpac.value = lerp(A.cloudOpacity, B.cloudOpacity, t);
      uniforms.uCloudScale.value = lerp(A.cloudScale, B.cloudScale, t);
      uniforms.uCloudSoft.value = lerp(A.cloudSoft, B.cloudSoft, t);
      uniforms.uWaveScale.value = lerp(A.waveScale, B.waveScale, t);
      uniforms.uWaveAmp.value = lerp(A.waveAmp, B.waveAmp, t);
      uniforms.uStars.value = lerp(A.stars, B.stars, t);
      uniforms.uAurora.value = lerp(A.aurora, B.aurora, t);
      uniforms.uSwell.value = lerp(A.swell, B.swell, t); // sea state (biome only)

      // ---- cinematic entrance: fly down from height as the veil lifts ----
      if (startedRef.current && entranceStart.current === null) {
        entranceStart.current = now;
      }
      const e =
        entranceStart.current === null
          ? 0
          : smoother(
              Math.min(1, (now - entranceStart.current) / ENTRANCE_DURATION),
            );
      const biomeHorizon = lerp(A.horizon, B.horizon, t);
      uniforms.uHorizon.value = lerp(ENTRANCE_FROM.horizon, biomeHorizon, e);
      uniforms.uCamH.value = lerp(ENTRANCE_FROM.camH, SHADER_TUNING.camHeight, e);

      // fog: blended resting haze + a bell spike at the midpoint between biomes
      // (raw≈0.5) so the next gate rises out of thick mist as the palette swaps,
      // plus the thick entrance mist that clears as the camera descends.
      const baseFog = lerp(A.baseFog, B.baseFog, t);
      const bell = seg >= 0 ? Math.sin(raw * Math.PI) : 0;
      const entranceFog = (1 - e) * ENTRANCE_FROM.fog;
      uniforms.uFog.value = Math.min(1, baseFog + 0.45 * bell + entranceFog);

      // ---- gates: a screen-filling intro gate + one near each biome centre ----
      let bestR = 0.14;
      let bestA = 0;
      const consider = (g: { r: number; alpha: number }) => {
        if (g.alpha > bestA) {
          bestA = g.alpha;
          bestR = g.r;
        }
      };
      consider(introGate(p)); // the first scene's gate is the grand intro gate…
      for (let j = 1; j < BIOME_CENTERS.length; j++) {
        consider(gatePass(p, BIOME_CENTERS[j])); // …so skip the 1st biome's gate
      }
      uniforms.uRingR.value = bestR;
      uniforms.uRingAlpha.value = bestA;

      // ---- update the watch + spawn its ripples ----
      const watch = watchRef.current;
      if (watch) {
        watch.update({
          progress: p,
          entrance: e,
          time: now,
          mouseX: mouse.current.x,
          mouseY: mouse.current.y,
          sun: uniforms.ucSun.value as THREE.Vector3,
          sky: uniforms.ucSkyHorizon.value as THREE.Vector3,
          deep: uniforms.ucWaterDeep.value as THREE.Vector3,
        });

        // drop a ripple at the configured SCREEN position (sx, sy) under the clock
        const dropWatchRipple = () => {
          const b = (uniforms.uHorizon.value as number) - liveControls.rippleSy;
          if (b <= 0.012) return;
          const ar = window.innerWidth / window.innerHeight;
          const wz = (uniforms.uCamH.value as number) / b;
          const wx = (liveControls.rippleSx - 0.5) * ar * wz;
          const pool = uniforms.uRipPos.value as THREE.Vector2[];
          pool[ripIdx.current].set(wx, wz);
          ripBirth.current[ripIdx.current] = now;
          ripIdx.current = (ripIdx.current + 1) % NRIP;
        };

        // one ripple as the clock LANDS during the entrance — 400 ms before it
        // reaches its end position (entrance completes at ENTRANCE_DURATION).
        if (
          entranceStart.current !== null &&
          !entranceRippleFired.current &&
          now - entranceStart.current >= ENTRANCE_DURATION - 0.4
        ) {
          entranceRippleFired.current = true;
          dropWatchRipple();
        }

        // once settled, drop a ripple ~400 ms BEFORE it reaches the bottom of its
        // float (a 0.4 s look-ahead on the bob velocity crossing − → +).
        const bobVel = Math.cos((now + 0.4) * FLOAT_SPEED);
        if (e > 0.95 && lastBobVel.current < 0 && bobVel >= 0) {
          dropWatchRipple();
        }
        lastBobVel.current = bobVel;
      }

      // ---- composite ----
      // 1. the sea quad (the watch's "presence" disc is drawn in the shader)
      renderer.clear();
      if (sceneRef.current && cameraRef.current) {
        renderer.render(sceneRef.current, cameraRef.current);
      }
      // 2. the clock itself, composited over the sea
      if (watch) {
        renderer.clearDepth();
        renderer.render(watch.scene, watch.camera);
      }

      // ready once the model has loaded (so it's set to drop in) — or a fallback
      if (
        !readyRef.current &&
        (modelLoadedRef.current ||
          now * 1000 - mountTimeRef.current > READY_FALLBACK_MS)
      ) {
        readyRef.current = true;
        onReady?.();
      }
    },
    { framerate: 0 },
  );

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 block h-lvh w-full"
    />
  );
}
