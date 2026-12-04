"use client";

// 📖 Docs: obsidian/frontend/components/common.md

import { useEffect, useState } from "react";
import Image from "next/image";
import { animated, useSpring } from "@react-spring/web";

import { WORDMARK } from "@/data/mocks/home";
import { whenPendantReady } from "@/lib/scene/pendant-ready";
import { whenRingsReady } from "@/lib/scene/rings-ready";
import { usePreloadStore } from "@/stores/preload-store";
import { designUnit } from "@/utils/design-unit";

/** Longest the gate waits for the 3D pendant before lifting onto its poster. */
const SCENE_WAIT_MS = 6000;
/** The hero's images get the same cap: a slow file never holds the site. */
const IMAGE_WAIT_MS = 6000;

/**
 * The hero's own rendered images (`[data-preload]`), the variant `next/image`
 * served this screen — not the raw masters (12 PNGs, ~19 MB, fetched twice).
 * `display: none` copies (the other breakpoint's poster) are skipped: they
 * may never load.
 */
const heroImages = (): HTMLImageElement[] =>
  [...document.querySelectorAll<HTMLImageElement>("[data-preload] img")].filter(
    (image) => image.getClientRects().length > 0,
  );

/** Width of the progress rule, in design units. Capped at 60vw when applied. */
const RULE_WIDTH = 160;

/**
 * Wordmark width. The floor keeps it readable on a 320 screen, the ceiling is
 * the Figma size; between them it tracks the viewport.
 */
const LOGO_WIDTH = "clamp(96px, 26vw, calc(79.07 * var(--raw-unit-design)))";
/** Beat between reaching 100% and starting to leave, in ms. Trimmed ~20% from
    the desktop feel: the same wait reads longer on a phone. */
const SETTLE_DELAY = 190;
/** How long the fade itself is given before the gate is taken out of the DOM. */
const EXIT_MS = 480;
/**
 * How far into that fade the hero is told to start, as a share of it. Late
 * enough that the gate is mostly transparent, early enough that the two
 * overlap and the page does not sit still between them.
 */
const REVEAL_AT = 0.45;

/**
 * Full-screen gate shown until the hero's imagery and webfonts are ready.
 *
 * Built from motifs already on the page — the wordmark, the hairline rule that
 * sits under the collection link, and the small uppercase label used for the
 * scroll cue — so it reads as the first beat of the site, not a separate screen.
 *
 * The progress is real: it counts assets as they land. That matters beyond
 * honesty here, because the hero measures itself against the laid-out page, and
 * starting while eleven photographs are still decoding is what makes a scroll
 * animation snap the first time it runs.
 */
export const Preloader = () => {
  const [progress, setProgress] = useState(0);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [isRemoved, setIsRemoved] = useState(false);

  useEffect(() => {
    // Locked directly rather than through the scroll store: that module pulls
    // Lenis in at the top level and carries no client directive, so importing
    // it here drags a browser-only library into the server render.
    const root = document.documentElement;
    root.style.overflow = "hidden";

    let settled = 0;
    let isCancelled = false;
    // Webfonts count as one more item: the wordmark and the category strip both
    // size themselves from real glyph metrics. The 3D pendant is another — the
    // gate lifts onto the scene, not onto a poster about to be replaced
    // (optimize-3d-scene §3). It is capped, so a slow GPU never holds the site.
    const images = heroImages();
    // + fonts, the pendant and the featured rings (built under the curtain)
    const total = images.length + 3;

    const settle = () => {
      settled += 1;
      if (!isCancelled) setProgress(settled / total);
    };

    document.fonts.ready.then(settle).catch(settle);
    whenPendantReady(SCENE_WAIT_MS).then(settle);
    whenRingsReady(SCENE_WAIT_MS).then(settle);

    const pending = new Set<HTMLImageElement>();
    const done = (image: HTMLImageElement) => {
      if (!pending.delete(image)) return;
      settle();
    };
    images.forEach((image) => {
      if (image.complete) {
        settle();
        return;
      }
      pending.add(image);
      // `error` settles too — a missing file must not hold the site hostage.
      image.addEventListener("load", () => done(image), { once: true });
      image.addEventListener("error", () => done(image), { once: true });
    });
    const imageCap = setTimeout(
      () => [...pending].forEach(done),
      IMAGE_WAIT_MS,
    );

    return () => {
      isCancelled = true;
      clearTimeout(imageCap);
      // Removed outright rather than restored to a captured value. React
      // mounts effects twice in development, so the second pass would capture
      // the lock left by the first and "restore" the page to locked.
      root.style.removeProperty("overflow");
    };
  }, []);

  useEffect(() => {
    if (progress >= 1) setHasLoaded(true);
  }, [progress]);

  useEffect(() => {
    if (!hasLoaded) return;
    // Released here, not in the loading effect's teardown. Rendering `null`
    // does not unmount a component — it stays alive with its effects intact —
    // so relying on cleanup would leave the page locked for good.
    document.documentElement.style.removeProperty("overflow");

    // The hero's entrance is announced part-way through the fade rather than at
    // the top of it. Announced any earlier and the gate is still opaque over
    // the first half of every reveal, so what reaches the viewer is the tail:
    // the headline all but landed and the chrome, which only travels a few
    // pixels, apparently not animating at all.
    const reveal = setTimeout(
      () => usePreloadStore.getState().setLoaded(),
      SETTLE_DELAY + EXIT_MS * REVEAL_AT,
    );

    // Removal is timed rather than driven by the fade's `onRest`. A spring only
    // reports resting if it actually ran, and when every asset is already in
    // cache the gate can reach 100% within the same commit that created the
    // spring — no animation, no callback, and the gate stays up for good.
    const id = setTimeout(() => setIsRemoved(true), SETTLE_DELAY + EXIT_MS);

    return () => {
      clearTimeout(reveal);
      clearTimeout(id);
    };
  }, [hasLoaded]);

  const rule = useSpring({
    width: `${Math.round(progress * 100)}%`,
    config: { tension: 140, friction: 26 },
  });

  const exit = useSpring({
    opacity: hasLoaded ? 0 : 1,
    delay: hasLoaded ? SETTLE_DELAY : 0,
    config: { tension: 180, friction: 30 },
  });

  if (isRemoved) return null;

  return (
    <animated.div
      // Not `aria-hidden`: a screen reader should be told the page is busy
      // rather than handed a silent, empty document.
      role="status"
      aria-live="polite"
      aria-label="Loading"
      // Black, with the mark, rule and count in white — the dark theme the
      // featured stage and the footer use. The paper texture belonged to the
      // cream page and is not carried onto black; the gate fades straight from
      // black to the hero's cream.
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-content text-content-inverse inset-safe"
      style={{
        opacity: exit.opacity,
        pointerEvents: hasLoaded ? "none" : "auto",
      }}
    >
      <div
        className="my-auto flex flex-col items-center"
        style={{ gap: "clamp(12px, 3.5vh, calc(28 * var(--raw-unit-design)))" }}
      >
        {/* Same crop as the header, so the mark does not shift when the gate
            lifts and the real header takes over. */}
        <span
          className="relative block overflow-hidden"
          style={{
            width: LOGO_WIDTH,
            height: `calc(${LOGO_WIDTH} * ${WORDMARK.height / WORDMARK.width})`,
          }}
        >
          {/* Intrinsic dimensions rather than `fill`: `fill` pins the image to
              100% and throws outright if `style` carries a width — which is
              exactly what the crop has to set. */}
          <Image
            src={WORDMARK.src}
            sizes="(max-width: 480px) 40vw, (max-width: 1439px) 160px, 11vw"
            alt={WORDMARK.name}
            width={WORDMARK.naturalWidth}
            height={WORDMARK.naturalHeight}
            priority
            // White, as the header turns it over the frame-3 photograph:
            // `brightness(0)` flattens the artwork to black, `invert(1)` makes
            // that pure white.
            className="absolute max-w-none brightness-0 invert"
            style={{
              width: `${WORDMARK.crop.width}%`,
              height: `${WORDMARK.crop.height}%`,
              left: `${WORDMARK.crop.left}%`,
              top: `${WORDMARK.crop.top}%`,
            }}
          />
        </span>

        <span
          className="relative block overflow-hidden"
          style={{
            width: `min(60vw, ${designUnit(RULE_WIDTH)})`,
            height: designUnit(0.7),
            backgroundColor: "color-mix(in srgb, currentColor 20%, transparent)",
          }}
        >
          <animated.span
            className="absolute inset-y-0 left-0 block bg-current"
            style={{ width: rule.width }}
          />
        </span>

        <span className="font-sans text-caption font-medium uppercase opacity-30">
          {Math.round(progress * 100)}%
        </span>
      </div>
    </animated.div>
  );
};
