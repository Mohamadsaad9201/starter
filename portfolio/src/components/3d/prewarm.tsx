"use client";

import { useThree } from "@react-three/fiber";
import { useEffect } from "react";

/**
 * Draws a `frameloop`-gated canvas once, at mount, so its first live frame is
 * a plain frame.
 *
 * The stage's canvases start at `frameloop="never"` and switch on when their
 * scene scrolls into range (`useSceneFlag`). Never drawn until then, each one
 * compiled and linked its programs and uploaded its buffers in the frame the
 * flag flipped — on the main thread, mid-scroll (the sphere at gp 0.1 and the
 * aurora at the portfolio's lead-in: 200–350 ms frames, 2026-10-03). Here the
 * programs compile in parallel (`compileAsync`, KHR_parallel_shader_compile)
 * and one frame is drawn while the canvas is still hidden.
 *
 * Mount it as the canvas's last child, inside the same Suspense as anything
 * that loads (a model), so the whole scene is in the graph when it runs.
 */
export function Prewarm() {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let live = true;
    gl.compileAsync(scene, camera)
      .then(() => {
        if (live) gl.render(scene, camera);
      })
      .catch(() => {
        /* a lost context: the first live frame compiles instead */
      });
    return () => {
      live = false;
    };
  }, [gl, scene, camera]);
  return null;
}
