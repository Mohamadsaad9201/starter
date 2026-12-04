"use client";

import { animated, useSpring } from "@react-spring/web";
import { getImageProps } from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useShowreelLayout } from "@/hooks/use-showreel-layout";
import { ProgressTrigger } from "@/components/animation/springs/progress-trigger";
import { FlameBackground, TargetStar } from "@/components/3d/lazy";
import { updateSceneVisibility, useSceneFlag } from "@/hooks/use-scene-visibility";
import { HeroCard } from "@/views/home/hero-card";
import { CatalistCard } from "@/views/home/catalist-card";
import { SphereCard } from "@/views/home/sphere-card";
import { Marquee } from "@/views/home/marquee";
import { Portfolio } from "@/views/home/portfolio";
import { CtaBlock } from "@/views/home/cta-block";
import type { ShowreelContent } from "@/data/mocks/home";
import {
  GRID_ITEMS,
  card1Width,
  card1Height,
  card1Transform,
  card1Opacity,
  sideCardTransform,
  card4Opacity,
  cardZIndex,
  carouselTransform,
  carouselCtaReveal,
  cameraRigTransform,
  gridItemTransform,
  gridItemRadius,
  gridOpacity,
  targetTransform,
  targetRadius,
  targetOpacity,
  finalFrameReveal,
  marqueeOpacity,
  marqueeBlur,
  auroraOpacity,
  stageBackdropOpacity,
} from "@/utils/showreel/timeline";

const A = "/assets/showreel";
const HERO_IMAGES = { portrait: "/assets/mohamad-portrait.webp", face: `${A}/hero-face.webp` };

export interface ShowreelStageProps {
  content: ShowreelContent;
}

/**
 * The scroll-driven core. ONE spring (`p`, 0→1) is scrubbed by a single
 * `ProgressTrigger` off the tall track; every scene reads `p.to(selector)` from
 * the timeline. A sticky stage pins the 3D scene while the track scrolls:
 * hero → 4-card carousel (cosine z-sorted) → particle sphere → portfolio →
 * camera-flight through a parallax grid to the chrome-star target.
 */
// Each canvas reads its own flag, so a flip re-renders this wrapper, not the stage.
const AuroraCanvas = () => <FlameBackground className="absolute inset-0" active={useSceneFlag("aurora")} />;
const TargetCanvas = () => <TargetStar className="absolute inset-0" active={useSceneFlag("target")} />;

export const ShowreelStage = ({ content }: ShowreelStageProps) => {
  // Mount client-only. The stage is a wall of react-spring `animated.div`s whose
  // SSR'd values (transforms/opacities) never match the client's first frame —
  // that mismatch makes React discard the server tree and re-render the whole
  // page (a visible flash). It's hidden behind the loader anyway, so deferring
  // its render one tick removes every hydration mismatch with no UX cost.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Active responsive geometry. Drives the `--sr-*` CSS vars (written onto the
  // document root by the hook) consumed by the card/sphere sizing + the timeline
  // string builders; `geo` is passed to the sphere's JS-math counter-scales.
  const { geo } = useShowreelLayout();

  const trackRef = useRef<HTMLDivElement>(null);
  const [{ p }, api] = useSpring(() => ({ p: 0 }));

  // Interpolations are created ONCE and kept stable across re-renders. The
  // visibility `setVis` below re-renders this component a handful of times per
  // scroll; if the `p.to(...)` selectors were created inline they'd be fresh
  // instances every render, and react-spring would detach/reattach them — a
  // one-frame reset where the whole camera-rig (and every grid image under it)
  // visibly "teleports" and snaps back. Memoising keeps each `animated.div`
  // bound to the same value, so a re-render never disturbs the live transforms.
  const s = useMemo(
    () => ({
      aurora: p.to(auroraOpacity),
      backdrop: p.to(stageBackdropOpacity),
      marqueeOpacity: p.to(marqueeOpacity),
      marqueeBlur: p.to((v) => `blur(${marqueeBlur(v)}px)`),
      cameraRig: p.to(cameraRigTransform),
      carousel: p.to(carouselTransform),
      card1Width: p.to(card1Width),
      card1Height: p.to(card1Height),
      card1Transform: p.to(card1Transform),
      card1Opacity: p.to(card1Opacity),
      card4Opacity: p.to(card4Opacity),
      z0: p.to((v) => cardZIndex(v, 0)),
      z1: p.to((v) => cardZIndex(v, 1)),
      z2: p.to((v) => cardZIndex(v, 2)),
      z3: p.to((v) => cardZIndex(v, 3)),
      side90: p.to((v) => sideCardTransform(v, 90)),
      side180: p.to((v) => sideCardTransform(v, 180)),
      side270: p.to((v) => sideCardTransform(v, 270)),
      gridOpacity: p.to(gridOpacity),
      targetRadius: p.to((v) => `${targetRadius(v)}px`),
      targetOpacity: p.to(targetOpacity),
      finalFrame: p.to(finalFrameReveal),
      ctaReveal: p.to(carouselCtaReveal),
      ctaTranslate: p.to((v) => `translateY(${(1 - carouselCtaReveal(v)) * 2.5}vh)`),
    }),
    [p],
  );

  // The 14 parallax-grid tiles are built ONCE. They're inline in this component,
  // which re-renders on every `setVis` flip below; without memoising, React would
  // reconcile all 14 `animated.div`s and re-apply their (static) 3D transforms
  // each time, flashing the tiles for a frame as you scroll past scene
  // boundaries. Only `opacity` is live (the stable `s.gridOpacity`), so the
  // elements never need to change.
  //
  // NO `will-change`/`backface-visibility` layer-promotion here: the real
  // scroll-flicker was the Lenis↔ticker rAF desync (ADR-0023). Promoting these
  // tiles instead pinned each to a persistent GPU layer that the camera flight
  // scales to many screens wide — 14 enormous layers re-compositing on scroll-back
  // = severe lag. Plain tiles + the synced rAF render smoothly without the cost.
  const gridTiles = useMemo(
    () =>
      GRID_ITEMS.map((item, i) => (
        <animated.div
          key={i}
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 z-[-1] overflow-hidden bg-cover bg-center"
          style={{
            width: item.w,
            height: item.h,
            // The optimizer's WebP (w=1080) rather than the raw PNG: the nine
            // sources are 0.4–3.2 MB each — 11 MB, the page's whole weight.
            // Still a `background-image`, NOT an `<Image fill>` inside the
            // tile: an <img> layer under a rounded, 3D-transformed clip needs
            // a mask per tile, and fourteen of them ran the phone at 30 fps
            // (50 % dropped frames, measured 2026-09-30).
            backgroundImage: `url(${getImageProps({ src: item.image, alt: "", width: 1080, height: 1080 }).props.src})`,
            transform: gridItemTransform(item),
            borderRadius: gridItemRadius(item),
            opacity: s.gridOpacity,
          }}
        />
      )),
    [s.gridOpacity],
  );

  // Which scenes are on-screen lives in `useSceneVisibility` now: each flag
  // gates one canvas's render loop (`frameloop`) or the portfolio's videos, and
  // each consumer reads its own flag — a flip no longer re-renders this whole
  // stage (a 140–160 ms frame at every scene boundary on PC).

  // SSR + first client render emit nothing (matches → no hydration mismatch);
  // the effect above then mounts the live stage on the next tick.
  if (!mounted) return null;

  return (
    <>
      {/* Single pinned "northern lights" corner shader shared by the sphere
          scene and the portfolio. It's an OVERLAY (alpha — clear centre, glowing
          corners) sitting above the black sphere panel but below the portfolio
          (z-40) and nav (z-100), so the aurora wraps the corners while the
          sphere/cards show through the clear centre. Fixed → stays put while the
          blocks scroll over it (ADR-0018). */}
      <animated.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30"
        style={{ opacity: s.aurora }}
      >
        <AuroraCanvas />
      </animated.div>

      <div ref={trackRef} className="relative" style={{ height: `${geo.trackVh}vh` }}>
        <div className="sticky top-0 h-screen overflow-hidden p-[4vmin]">
          {/* White backdrop for phases 1–4; fades to the black page at gp 0.72. */}
          <animated.div
            aria-hidden="true"
            className="absolute inset-0 z-0 bg-stage-backdrop"
            style={{ opacity: s.backdrop }}
          />

          {/* Services marquee — behind the carousel, visible through its gaps. */}
          <animated.div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-1/2 z-[1] w-screen -translate-y-1/2"
            style={{
              opacity: s.marqueeOpacity,
              filter: s.marqueeBlur,
            }}
          >
            <Marquee items={content.marquee} />
          </animated.div>

          {/* 3D scene. */}
          <div className="relative z-[2] flex size-full items-center justify-center [perspective:1500px]">
            <animated.div
              className="absolute inset-0 [transform-style:preserve-3d]"
              style={{ transform: s.cameraRig }}
            >
              <animated.div
                className="relative flex size-full items-center justify-center [transform-style:preserve-3d]"
                style={{ transform: s.carousel }}
              >
                {/* Card 1 — hero */}
                <animated.div
                  className="absolute overflow-hidden"
                  style={{
                    width: s.card1Width,
                    height: s.card1Height,
                    transform: s.card1Transform,
                    zIndex: s.z0,
                    opacity: s.card1Opacity,
                  }}
                >
                  <HeroCard p={p} content={content.hero} images={HERO_IMAGES} />
                </animated.div>

                {/* Card 2 — Catalist (dark) */}
                <animated.div
                  className="absolute h-[var(--sr-card-h)] w-[var(--sr-card-w)]"
                  style={{
                    transform: s.side90,
                    zIndex: s.z1,
                    opacity: s.card1Opacity,
                  }}
                >
                  <CatalistCard variant="dark" content={content.catalistDark} bg={`${A}/card-2.jpg`} />
                </animated.div>

                {/* Card 3 — Catalist (light) */}
                <animated.div
                  className="absolute h-[var(--sr-card-h)] w-[var(--sr-card-w)]"
                  style={{
                    transform: s.side180,
                    zIndex: s.z2,
                    opacity: s.card1Opacity,
                  }}
                >
                  <CatalistCard variant="light" content={content.catalistLight} bg={`${A}/card-3.jpg`} />
                </animated.div>

                {/* Card 4 — sphere. The SphereCard renders the violet card face
                    (so it reads as a real 4th card during the flip); its masked
                    black panel escapes via overflow-visible. */}
                <animated.div
                  className="absolute flex h-[var(--sr-card-h)] w-[var(--sr-card-w)] items-center justify-center [overflow:visible]"
                  style={{
                    transform: s.side270,
                    zIndex: s.z3,
                    opacity: s.card4Opacity,
                  }}
                >
                  <SphereCard
                    p={p}
                    geo={geo}
                    headingTop={content.sphere.headingTop}
                    headingBottom={content.sphere.headingBottom}
                    body={content.sphere.body}
                    star={`${A}/star.svg`}
                    cardLabel={content.sphere.cardLabel}
                    cardUrl={content.sphere.cardUrl}
                    cardHeading={content.sphere.cardHeading}
                  />
                </animated.div>
              </animated.div>

              {/* Parallax grid + target live in the CAMERA-RIG frame (siblings of
                  the carousel, as in the original markup) so they don't inherit
                  the carousel's rotateY/flyback — the camera flight reads true. */}
              {gridTiles}

              {/* Target block — the chrome star we fly into. */}
              <animated.div
                className="absolute left-1/2 top-1/2 z-[-1] h-screen w-screen overflow-hidden bg-ink"
                style={{
                  transform: targetTransform(),
                  borderRadius: s.targetRadius,
                  opacity: s.targetOpacity,
                }}
              >
                <TargetCanvas />
                {/* White margin band — the same ~4vmin white area between the
                    screen edge and the content as the hero stage (its `p-[4vmin]`
                    white backdrop), now with rounded INNER corners like the hero
                    card. It overhangs the block by 4vmin so the rounded *outer*
                    corners are clipped square by the block's overflow (the band
                    still reaches the screen corners), while the inner radius
                    (11−8=3vmin, matching `rounded-card`) stays visible. Visible
                    band = 8−4 = 4vmin. Revealed at the very end (`finalFrameReveal`). */}
                <animated.div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[-4vmin] z-[3] rounded-[11vmin] border-[8vmin] border-stage-backdrop"
                  style={{ opacity: s.finalFrame }}
                />
                <CtaBlock
                  p={p}
                  heading={content.cta.heading}
                  headingFaded={content.cta.headingFaded}
                  sub={content.cta.sub}
                  button={content.cta.button}
                  href={content.cta.href}
                  secondary={content.cta.secondary}
                />
              </animated.div>
            </animated.div>
          </div>

          {/* Carousel CTA — pinned under the 4-card carousel (the second block).
              A sibling overlay of the 3D scene (not inside its perspective
              transform), revealed the moment the card snaps vertical. Its bottom
              offset matches the header's top offset (2vmin from the screen edge). */}
          <animated.div
            className="pointer-events-none absolute inset-x-0 bottom-[2vmin] z-[3] flex justify-center px-[4vmin]"
            style={{
              opacity: s.ctaReveal,
              transform: s.ctaTranslate,
            }}
          >
            <Link
              href={content.carouselCta.href}
              className="pointer-events-auto inline-flex items-center gap-[1.2vmin] rounded-btn border border-line-strong bg-glass-dark px-[4.2vmin] py-[2vmin] text-[max(14px,2.1vmin)] leading-none text-paper backdrop-blur-md"
            >
              {content.carouselCta.button}
              <span aria-hidden="true" className="text-accent">→</span>
            </Link>
          </animated.div>
        </div>
      </div>

      {/* Fixed portfolio section (driven by the same spring). `active` gates the
          heavy video loading to the portfolio's scroll range. */}
      <Portfolio p={p} eyebrow={content.portfolio.eyebrow} items={content.portfolio.items} />

      {/* Single scroll driver. `frameInterval={0}` updates progress EVERY frame
          so it tracks the scroll 1:1 — the default 10ms throttle drops to ~60fps
          on 120Hz/ProMotion displays while Lenis scrolls at 120fps, which reads
          as jitter. Now scroll (ticker driver) and progress run in the same tick. */}
      <ProgressTrigger
        tag="span"
        trigger={trackRef as React.RefObject<HTMLElement>}
        start="top top"
        end="bottom bottom"
        className="hidden"
        frameInterval={0}
        onChange={({ progress }) => {
          api.start({ p: progress, immediate: true });
          updateSceneVisibility(progress);
        }}
      />
    </>
  );
};
