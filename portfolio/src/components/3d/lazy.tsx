"use client";

// The four R3F scenes as lazy chunks, mounted one at a time.
//
// They were static imports, which put three.js + fiber + drei (~700 KB) in the
// page's main chunk to parse and evaluate at hydration — while the stage that
// renders them mounts only after hydration anyway (`ShowreelStage`'s `mounted`
// gate). Each now arrives in its own chunk after the page is interactive, and
// the robot form (D-016) never downloads them at all.
//
// One at a time: the chunks resolve together and React would mount all four
// canvases — four WebGL contexts, four shader compiles — in one commit, a
// 125–160 ms frame that landed inside the first scroll (3/3 runs on PC). The
// hero's gradient mounts at once (it is the first screen, under the loader);
// the others, all off-screen at load, follow a frame's breath apart.
import dynamic from "next/dynamic";
import { useEffect, useState, type ComponentProps, type ComponentType } from "react";

const STAGGER_MS = 160;

const staggered = <P extends object>(Scene: ComponentType<P>, slot: number) => {
  const Staggered = (props: P) => {
    const [on, setOn] = useState(slot === 0);
    useEffect(() => {
      if (slot === 0) return;
      const id = window.setTimeout(() => setOn(true), slot * STAGGER_MS);
      return () => window.clearTimeout(id);
    }, []);
    return on ? <Scene {...props} /> : null;
  };
  Staggered.displayName = `Staggered(${Scene.displayName || "Scene"})`;
  return Staggered;
};

const lazy = <P extends object>(load: () => Promise<ComponentType<P>>) =>
  dynamic(load, { ssr: false, loading: () => null });

const HeroGradientScene = lazy(() => import("./hero-gradient").then((m) => m.HeroGradient));
const FlameBackgroundScene = lazy(() => import("./flame-background").then((m) => m.FlameBackground));
const ParticleSphereScene = lazy(() => import("./particle-sphere").then((m) => m.ParticleSphere));
const TargetStarScene = lazy(() => import("./target-star").then((m) => m.TargetStar));

export const HeroGradient = staggered<ComponentProps<typeof HeroGradientScene>>(HeroGradientScene, 0);
export const FlameBackground = staggered<ComponentProps<typeof FlameBackgroundScene>>(FlameBackgroundScene, 1);
export const ParticleSphere = staggered<ComponentProps<typeof ParticleSphereScene>>(ParticleSphereScene, 2);
export const TargetStar = staggered<ComponentProps<typeof TargetStarScene>>(TargetStarScene, 3);
