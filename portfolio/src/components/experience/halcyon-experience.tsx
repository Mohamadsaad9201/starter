"use client";

/**
 * HalcyonExperience — orchestrates the immersive flight: the fixed WebGL canvas,
 * the branded loader veil, and the scroll-driven narrative overlay. It owns the
 * single piece of cross-cutting state — whether the scene has drawn its first
 * frame — and hands it to the loader so the veil lifts (and scroll unlocks) only
 * once the scene is live.
 *
 * Composed of client leaves so the home view can stay a Server Component. The
 * shared site header sits above it; the paper page follows the flight.
 *
 * 📖 Docs: obsidian/frontend/halcyon-experience.md
 */
import { useState } from "react";

import { JourneyCanvas } from "./journey-canvas";
import { NarrativeOverlay } from "./narrative-overlay";
import { SceneLoader } from "./scene-loader";

export function HalcyonExperience() {
  const [ready, setReady] = useState(false);
  const [revealing, setRevealing] = useState(false);

  return (
    <div className="relative w-full">
      <JourneyCanvas onReady={() => setReady(true)} started={revealing} />
      <NarrativeOverlay revealed={revealing} />
      <SceneLoader ready={ready} onRevealStart={() => setRevealing(true)} />
    </div>
  );
}
