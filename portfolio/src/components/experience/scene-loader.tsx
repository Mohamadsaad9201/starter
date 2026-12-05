"use client";

/**
 * SceneLoader — the branded entry veil shown while the WebGL scene compiles and
 * draws its first frame. The script **Mohamad Saad** signature reveals **letter by
 * letter out of blur** (independent `@react-spring/web` `useSprings`, one per
 * letter — deliberately NOT the text engine, so the loader owns a bespoke
 * per-letter blur-in; see [[decisions-log]] ADR-0017). Once the canvas is `ready`
 * (and a minimum beat has
 * passed so the reveal reads), it **dissolves immersively** — the wordmark blurs
 * out + scales up + fades while the dark veil clears to the live scene — fires
 * `onRevealStart` (cueing the camera fly-down) and releases scroll.
 *
 * All motion is `@react-spring/web` (hard rule #1) — no CSS transitions.
 *
 * 📖 Docs: obsidian/frontend/halcyon-experience.md
 */
import { useEffect, useRef, useState } from "react";
import { animated, useSpring, useSprings } from "@react-spring/web";
import { useShallow } from "zustand/react/shallow";

import { useScroll } from "@/hooks/smooth-scroll/use-scroll";

interface SceneLoaderProps {
  /** the canvas has drawn its first frame */
  ready: boolean;
  /** fired the moment the veil begins lifting (cues the camera entrance) */
  onRevealStart?: () => void;
  /** minimum time (ms) the veil stays up, so the letter reveal reads fully */
  minDuration?: number;
}

const WORDMARK = "Mohamad Saad";
const LETTERS = [...WORDMARK];

export function SceneLoader({
  ready,
  onRevealStart,
  minDuration = 1600,
}: SceneLoaderProps) {
  const [gone, setGone] = useState(false);
  const mountedAt = useRef<number | null>(null);
  const [start, stop] = useScroll(useShallow((s) => [s.start, s.stop]));

  // letters surface one-by-one out of blur. Independent springs with staggered
  // delays (`useSprings`, NOT `useTrail` — trail chains springs by priority,
  // which deadlocked react-spring's priority graph: "Maximum call stack
  // exceeded"). `blur` animates as a plain number, formatted in the style.
  const [letters] = useSprings(LETTERS.length, (i) => ({
    from: { opacity: 0, blur: 18 },
    to: { opacity: 1, blur: 0 },
    delay: 250 + i * 70,
    config: { tension: 130, friction: 24 },
  }));

  // immersive exit: separate numeric keys (each style prop reads ONE spring
  // value — avoids stacking several `.to()` on a single value) — `veil` clears
  // the dark backdrop while the wordmark blurs out, scales up and fades.
  const [exit, exitApi] = useSpring(() => ({
    veil: 1,
    markOpacity: 1,
    markBlur: 0,
    markScale: 1,
    config: { tension: 55, friction: 26 },
  }));

  useEffect(() => {
    mountedAt.current = performance.now();
    stop();
    return () => start();
  }, [start, stop]);

  useEffect(() => {
    if (!ready) return;
    const elapsed = performance.now() - (mountedAt.current ?? performance.now());
    const wait = Math.max(0, minDuration - elapsed);
    const timer = setTimeout(() => {
      onRevealStart?.();
      exitApi.start({
        veil: 0,
        markOpacity: 0,
        markBlur: 26,
        markScale: 1.14,
        delay: 120,
        onRest: () => {
          setGone(true);
          start();
        },
      });
    }, wait);
    return () => clearTimeout(timer);
  }, [ready, minDuration, exitApi, start, onRevealStart]);

  if (gone) return null;

  return (
    <animated.div
      style={{ opacity: exit.veil }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-halcyon-ink text-halcyon-foam"
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      <animated.h1
        style={{
          opacity: exit.markOpacity,
          filter: exit.markBlur.to((b) => `blur(${b}px)`),
          transform: exit.markScale.to((s) => `scale(${s})`),
        }}
        className="flex whitespace-pre px-6 font-script text-6xl font-normal leading-[1.4] sm:text-8xl"
        aria-label={WORDMARK}
      >
        {letters.map((style, i) => (
          <animated.span
            key={i}
            style={{
              opacity: style.opacity,
              filter: style.blur.to((b) => `blur(${b}px)`),
            }}
            aria-hidden="true"
          >
            {LETTERS[i]}
          </animated.span>
        ))}
      </animated.h1>
    </animated.div>
  );
}
