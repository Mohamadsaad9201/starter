"use client";

// 📖 Docs: obsidian/frontend/components/common.md

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { animated, useSpring } from "@react-spring/web";

import { subscribeToTicker } from "@/lib/animation/ticker";
import {
  getSceneBudget,
  isLikelyBot,
  prefersReducedMotion,
  supportsWebGL2,
} from "@/lib/scene/device";
import { markPendantReady } from "@/lib/scene/pendant-ready";
import type {
  PendantFraming,
  PendantScene,
} from "@/lib/scene/pendant/pendant-scene";

import { range } from "./hero-geometry";
import {
  HERO_TILT,
  PENDANT,
  PENDANT_COMPACT,
  TIMELINE,
} from "./hero.config";
import { useHeroProgress } from "./hero-progress";
import type { HeroTilt } from "./use-hero-tilt";
import { useRobot } from "@/components/common/robot-view";

const PENDANT_ALT = "Emerald pendant in a diamond halo on a gold chain";

/** Warm the scene a viewport before it scrolls in (optimize-3d-scene §4). */
const IN_VIEW_MARGIN = "100% 0px";

/**
 * The framing lives beside the box size in globals.css, so the breakpoint that
 * resizes the box is the same one that reframes the scene.
 */
const readFraming = (element: HTMLElement): PendantFraming => {
  const style = getComputedStyle(element);
  return {
    centre: parseFloat(style.getPropertyValue("--pendant-oval-centre")),
    span: parseFloat(style.getPropertyValue("--pendant-oval-span")),
  };
};

/**
 * The hero centrepiece: a 3D emerald pendant over a Cycles render of itself.
 *
 * The render is the poster — it is what bots, browsers without WebGL 2 and the
 * first paint get, framed identically to the scene. The scene loads in its own
 * chunk after hydration, compiles before it is shown, and then fades in over
 * the poster; only once it covers it is the poster hidden, so the crossfade
 * never reads as a double exposure.
 */
export interface HeroPendantProps {
  /** Shared with the card ring — see `useHeroTilt`. */
  tilt: HeroTilt;
}

export const HeroPendant = ({ tilt }: HeroPendantProps) => {
  const robot = useRobot();
  const progress = useHeroProgress();
  const boxRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [isSceneShown, setIsSceneShown] = useState(false);

  const fade = useSpring({
    scene: isSceneShown ? 1 : 0,
    config: { tension: 120, friction: 26 },
  });

  useEffect(() => {
    const box = boxRef.current;
    const mount = mountRef.current;
    if (!box || !mount) return;

    if (robot || isLikelyBot() || !supportsWebGL2()) {
      markPendantReady();
      return;
    }

    // A fresh canvas per run: React runs effects twice in development, and two
    // renderers sharing one context would corrupt each other's state cache.
    const canvas = document.createElement("canvas");
    canvas.className = "block h-full w-full";
    mount.appendChild(canvas);

    const budget = getSceneBudget();
    const isAnimated = !prefersReducedMotion();
    const cleanups: (() => void)[] = [];
    let scene: PendantScene | null = null;
    let isDisposed = false;
    let isInView = true;

    import("@/lib/scene/pendant/pendant-scene")
      .then(({ PendantScene: Scene }) =>
        Scene.create(canvas, budget, isAnimated),
      )
      .then((created) => {
        if (isDisposed) {
          created.dispose();
          return;
        }
        scene = created;

        const resize = () =>
          created.setSize(box.clientWidth, box.clientHeight, readFraming(box));
        resize();
        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(box);
        cleanups.push(() => resizeObserver.disconnect());

        const inViewObserver = new IntersectionObserver(
          ([entry]) => {
            isInView = entry.isIntersecting;
          },
          { rootMargin: IN_VIEW_MARGIN },
        );
        inViewObserver.observe(box);
        cleanups.push(() => inViewObserver.disconnect());

        cleanups.push(
          subscribeToTicker(
            (time) => {
              if (!isInView || document.hidden) return;
              // Fully faded out once the cluster takes over — nothing to draw.
              const exit = range(
                progress.get(),
                TIMELINE.pendantExit[0],
                TIMELINE.pendantExit[1],
              );
              if (exit >= 1) return;
              // The same spring the card ring tilts from, faded out the same way.
              const weight = 1 - exit;
              created.setTilt(
                tilt.x.get() * HERO_TILT.yaw * weight,
                tilt.y.get() * HERO_TILT.pitch * weight,
              );
              created.render(time);
            },
            () => budget.frameGapMs,
          ),
        );

        created.render(performance.now());
        setIsSceneShown(true);
        markPendantReady();
      })
      .catch((error: unknown) => {
        console.error("[hero-pendant] scene failed, keeping the poster:", error);
        markPendantReady();
      });

    return () => {
      isDisposed = true;
      cleanups.forEach((cleanup) => cleanup());
      scene?.dispose();
      canvas.remove();
    };
  }, [progress, tilt, robot]);

  return (
    <div ref={boxRef} className="relative h-full w-full">
      {/* Which poster shows is the same breakpoint that sizes the box
          (globals.css, max-width 929px), so each is always shown in its own
          frame. */}
      <animated.div
        className="absolute inset-0"
        style={{ opacity: fade.scene.to((value) => (value > 0.995 ? 0 : 1)) }}
      >
        <Image
          src={PENDANT.src}
            sizes="30vw"
          alt={PENDANT_ALT}
          width={PENDANT.width}
          height={PENDANT.height}
          priority
          // the phone's LCP image (the compact one) — Lighthouse asks for the hint
          fetchPriority="high"
          className="hidden h-full w-full max-w-none object-fill min-[930px]:block"
        />
        <Image
          src={PENDANT_COMPACT.src}
            sizes="(max-width: 767px) 802px, 913px"
          alt={PENDANT_ALT}
          width={PENDANT_COMPACT.width}
          height={PENDANT_COMPACT.height}
          priority
          // the phone's LCP image (the compact one) — Lighthouse asks for the hint
          fetchPriority="high"
          className="h-full w-full max-w-none object-fill min-[930px]:hidden"
        />
      </animated.div>
      <animated.div
        ref={mountRef}
        aria-hidden
        className="absolute inset-0"
        style={{ opacity: fade.scene }}
      />
    </div>
  );
};
