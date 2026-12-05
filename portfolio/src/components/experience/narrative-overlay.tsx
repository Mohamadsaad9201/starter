"use client";

/**
 * NarrativeOverlay — the story UI over the journey canvas, and the scroll track
 * (its height = JOURNEY_SCROLL_VH).
 *
 * Each beat's copy sits in a **`position: fixed`** layer pinned dead-centre to
 * the viewport — it NEVER translates with scroll. The reveal is driven by a
 * single **`enabled` toggle**, not by scroll-scrubbing:
 *
 * - One shared ticker (`useLoop`) reads journey scroll progress and picks the
 *   ACTIVE beat — the one whose (padded) range contains the progress; `null` in
 *   the gate gaps between beats. It re-renders only when that index changes.
 * - Each beat's `spring-text-engine` lines run **`mode="always"` +
 *   `immediateOut={false}`**. The fixed layer is always on-screen, so `enabled`
 *   is the sole gate: active → words spring **in** (opacity + blur, word-by-word);
 *   inactive → they spring **out** the same way — never a block fade.
 * - The kicker, line A and line B cascade via `delayIn`/`delayOut`, so words play
 *   strictly in order (kicker → A → B) and clear the same way.
 *
 * All copy is black; beats wait for the loader to lift (`revealed`).
 * Text motion is the text engine; no CSS transitions (hard rules #1 / #3).
 *
 * 📖 Docs: obsidian/frontend/halcyon-experience.md
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type Lenis from "lenis";

import { Inview } from "@/components/animation/springs/in-view";
import { AtRestUnderLoader } from "@/components/common/at-rest-under-loader";
import { RobotText as TextEngine } from "@/components/common/robot-text";
import { useLoop } from "@/hooks/animation/use-render-loop";
import { BEATS, JOURNEY_SCROLL_VH, journeyProgress, journeyScrollMax, type NarrativeBeat } from "@/config/journey";

// Per-word reveal: each word springs between crisp and blurred-out IN PLACE —
// only opacity + blur change, never a translate, so nothing "scrolls up/down".
// Used as both the enter target (wordIn) and the resting/exit state (wordOut),
// so words materialise and later dissolve one at a time, fixed where they sit.
const WORD_IN = { opacity: 1, filter: "blur(0px)" };
const WORD_OUT = { opacity: 0, filter: "blur(12px)" };
const WORD_STAGGER = 75; // ms between consecutive words on enter
// Exit spring is snappier than enter so the copy CLEARS the water quickly
// instead of lingering blurred over it as you scroll into the gate gap.
const WORD_CONFIG_OUT = { tension: 320, friction: 26 };

// Cascade so the three lines play strictly in order: kicker → line A → line B.
// The exit cascade is much tighter so the whole block clears fast.
const DELAY_IN = { kicker: 0, lineA: 220, lineB: 440 };
const DELAY_OUT = { kicker: 0, lineA: 60, lineB: 120 };

// A beat activates a touch BEFORE its range (head-start for the word-by-word
// entrance) and deactivates AT its range end, so the quick exit clears into the
// gate gap rather than lingering over the next stretch of water.
const LEAD = 0.03;
const TRAIL = 0.0;

// First-beat copy waits this long after the loader lifts before it enables, so it
// doesn't pop in on top of the camera fly-down.
const FIRST_REVEAL_DELAY_MS = 500;

function BeatContent({
  beat,
  centered,
  enabled,
}: {
  beat: NarrativeBeat;
  centered: boolean;
  enabled: boolean;
}) {
  const [lineA, lineB] = beat.title;

  // `mode="always"` + `immediateOut={false}` with the layer always on-screen, so
  // the `enabled` flag alone drives the word-by-word in (true) / out (false).
  const wordProps = {
    mode: "always" as const,
    enabled,
    immediateOut: false,
    wordIn: WORD_IN,
    wordOut: WORD_OUT,
    wordStagger: WORD_STAGGER,
    wordConfigOut: WORD_CONFIG_OUT,
  };

  return (
    <div
      className={`flex w-full flex-col items-center gap-6 px-[6vw] text-center text-halcyon-ink${
        centered ? "" : " -translate-y-[180px]"
      }`}
    >
      <TextEngine
        {...wordProps}
        tag="p"
        delayIn={DELAY_IN.kicker}
        delayOut={DELAY_OUT.kicker}
        className="caps flex flex-wrap justify-center text-[0.72rem] text-halcyon-ink/75"
        wordConfig={{ tension: 200, friction: 26 }}
      >
        {beat.kicker}
      </TextEngine>

      <h2 className="flex flex-col items-center font-display text-5xl font-normal italic leading-[1.02] tracking-[-0.01em] sm:text-7xl lg:text-8xl">
        <TextEngine
          {...wordProps}
          tag="span"
          delayIn={DELAY_IN.lineA}
          delayOut={DELAY_OUT.lineA}
          className="flex flex-nowrap justify-center whitespace-nowrap"
          wordConfig={{ tension: 150, friction: 26 }}
        >
          {lineA}
        </TextEngine>
        <TextEngine
          {...wordProps}
          tag="span"
          delayIn={DELAY_IN.lineB}
          delayOut={DELAY_OUT.lineB}
          className="flex flex-nowrap justify-center whitespace-nowrap"
          wordConfig={{ tension: 150, friction: 26 }}
        >
          {lineB}
        </TextEngine>
      </h2>
    </div>
  );
}

function Beat({
  beat,
  mounted,
  first,
  active,
}: {
  beat: NarrativeBeat;
  mounted: boolean;
  first: boolean;
  active: boolean;
}) {
  // Every beat only animates via `active`. The first is in the served HTML (see
  // `NarrativeOverlay`); the others mount one per idle moment.
  if (!mounted) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center">
      {first ? (
        <AtRestUnderLoader robot={false} marked>
          <BeatContent beat={beat} centered enabled={active} />
        </AtRestUnderLoader>
      ) : (
        <BeatContent beat={beat} centered={false} enabled={active} />
      )}

      {beat.cta ? (
        <div className="pointer-events-none absolute bottom-[11vh] left-0 flex w-full justify-center">
          <Inview
            tag="div"
            mode="always"
            enabled={active}
            from={{ opacity: 0, transform: "translateY(26px)" }}
            to={{ opacity: 1, transform: "translateY(0px)" }}
            config={{ tension: 180, friction: 24 }}
            delayIn={400}
            className="pointer-events-auto"
          >
            <Link
              href={beat.cta.href}
              className="caps inline-flex items-center gap-3 bg-halcyon-ink px-9 py-4 text-[0.75rem] text-halcyon-foam"
            >
              {beat.cta.label}
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </Inview>
        </div>
      ) : null}
    </div>
  );
}

export function NarrativeOverlay({ revealed }: { revealed: boolean }) {
  const [active, setActive] = useState<number | null>(null);
  const activeRef = useRef<number | null>(null);

  // The first beat is served at rest under the loader's opaque veil — its
  // words were the desktop LCP, first painted at the reveal (~2 s, all
  // render delay); now that is the first paint (`AtRestUnderLoader` hands it
  // to its engines, hidden, before the veil lifts, and the same entrance
  // plays). The other beats used to mount together when the veil began to
  // lift — twelve text engines in one task (~110 ms on a phone); they're
  // hidden until scrolled to, so each mounts in an idle moment of its own.
  const [mountedCount, setMountedCount] = useState(1);
  useEffect(() => {
    if (mountedCount >= BEATS.length) return;
    const idle = window.requestIdleCallback
      ? { kind: "idle" as const, id: window.requestIdleCallback(() => setMountedCount((n) => n + 1), { timeout: 1500 }) }
      : { kind: "timeout" as const, id: window.setTimeout(() => setMountedCount((n) => n + 1), 200) };
    return () => {
      if (idle.kind === "idle") window.cancelIdleCallback(idle.id);
      else window.clearTimeout(idle.id);
    };
  }, [mountedCount]);

  // Hold the copy disabled for a beat after the loader lifts, so the first
  // section doesn't pop in on top of the camera fly-down.
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!revealed) {
      setArmed(false);
      return;
    }
    const t = setTimeout(() => setArmed(true), FIRST_REVEAL_DELAY_MS);
    return () => clearTimeout(t);
  }, [revealed]);

  // Pick the active beat from journey scroll progress — the one whose range
  // contains it (activating a touch early, deactivating at the end); null in the
  // gate gaps and until armed. Re-render only when it changes, so toggling
  // `enabled` is the only thing that drives the word reveal/hide.
  useLoop(
    () => {
      const lenis = (window as unknown as { lenis?: Lenis }).lenis;
      const scrollY = lenis ? lenis.scroll : window.scrollY;
      const p = journeyProgress(scrollY);
      // Past the flight the paper page has taken over — no beat.
      const past = scrollY > journeyScrollMax() + window.innerHeight * 0.15;

      let next: number | null = null;
      if (armed && !past) {
        for (let i = 0; i < BEATS.length; i++) {
          const { start, end } = BEATS[i].range;
          if (p >= start - LEAD && p <= end + TRAIL) {
            next = i;
            break;
          }
        }
      }
      if (next !== activeRef.current) {
        activeRef.current = next;
        setActive(next);
      }
    },
    { framerate: 0 },
  );

  return (
    <div
      className="pointer-events-none relative z-10 w-full"
      style={{ height: `${JOURNEY_SCROLL_VH}vh` }}
    >
      {BEATS.map((beat, i) => (
        <Beat
          key={beat.id}
          beat={beat}
          mounted={i < mountedCount}
          first={i === 0}
          active={active === i}
        />
      ))}
    </div>
  );
}
