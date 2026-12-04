"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";

// 📖 Docs: optimization D-031 — "Cap a desktop WebGL scene at 60 fps"
//
// On a 120 Hz panel (ProMotion, the scroll test's desktop) an `always` canvas
// redraws every 8.3 ms tick. 12.5 ms sits between a 120 Hz tick and a 60 Hz
// one (16.7 ms): a 60 Hz screen keeps every frame however its timestamps
// jitter, a 120 Hz screen draws every other tick. Phones draw every tick, as
// before.
const DESKTOP_FRAME_MS = 12.5;

const frameMs = (): number =>
  window.innerWidth < 768 || window.matchMedia("(hover: none) and (pointer: coarse)").matches
    ? 0
    : DESKTOP_FRAME_MS;

/**
 * Takes over the canvas's draw (a priority-1 `useFrame` makes R3F skip its
 * own render) and draws at most every `frameMs`. The scene's own `useFrame`
 * callbacks (priority 0) still run every tick, before this one, so anything
 * they step per tick keeps its speed; the uniforms they write are clock-based.
 * Mount it inside the `<Canvas>`.
 */
export function FrameCap() {
  const minMs = useRef(0);
  const last = useRef(-Infinity);
  useEffect(() => {
    const update = () => {
      minMs.current = frameMs();
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  useFrame(({ gl, scene, camera }) => {
    const t = performance.now();
    if (t - last.current < minMs.current) return;
    last.current = t;
    gl.render(scene, camera);
  }, 1);
  return null;
}
