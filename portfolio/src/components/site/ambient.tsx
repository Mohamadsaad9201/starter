"use client";

import { FlameBackground } from "@/components/3d/lazy";

/**
 * The showreel's gold corner aurora, pinned behind a secondary page so every
 * page shares the home page's light. Decorative; low-cost alpha canvas.
 */
export const Ambient = () => (
  <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 opacity-70">
    <FlameBackground className="absolute inset-0" active />
  </div>
);
