"use client";

import { animated, type SpringValue } from "@react-spring/web";
import Image from "next/image";
import Link from "next/link";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import type { PortfolioItem } from "@/data/mocks/home";
import { useSceneFlag } from "@/hooks/use-scene-visibility";
import { portfolioTransform, pfTrackTransform } from "@/utils/showreel/timeline";

export interface PortfolioProps {
  p: SpringValue<number>;
  eyebrow: string;
  items: PortfolioItem[];
}

/**
 * A card's clip, the only thing that subscribes to the `portfolio` flag — a
 * flip mounts the videos without re-rendering the section around them.
 */
const PfVideo = ({ src }: { src: string }) =>
  useSceneFlag("portfolio") ? (
    <video
      className="absolute inset-0 z-0 size-full object-cover [backface-visibility:hidden] [transform:translateZ(0)]"
      src={src}
      autoPlay
      loop
      muted
      playsInline
      preload="auto"
      aria-hidden="true"
    />
  ) : null;

/** A still for projects without a clip (print, social, packaging). */
const PfStill = ({ src }: { src: string }) => (
  <Image src={src} alt="" fill sizes="(max-width: 640px) 84vw, 62vw" className="absolute inset-0 z-0 object-cover" aria-hidden="true" />
);

const PfCard = ({ item, total }: { item: PortfolioItem; total: number }) => (
  // `translateZ(0)` + `backface-visibility:hidden` keep each card (and its video)
  // on a stable GPU layer so the horizontal track-pan is a pure composite.
  <Link
    href={item.href}
    className="group relative flex h-full w-[62vw] shrink-0 flex-col justify-between overflow-hidden rounded-pf bg-pf-card p-[3.5vmin] text-paper [backface-visibility:hidden] [transform:translateZ(0)] max-sm:w-[84vw]"
  >
    {item.video ? <PfVideo src={item.video} /> : <PfStill src={item.image} />}
    {/* Legibility scrim — the clips are bright UI screenshots. */}
    <span aria-hidden="true" className="absolute inset-0 z-[1] bg-pf-scrim" />
    {/* Tag line in a glass pill so it never collides with the clip's own nav. */}
    <span className="relative z-[2] flex items-center justify-between gap-[2vmin]">
      <span className="flex flex-wrap items-center gap-[1.2vmin] rounded-btn border border-glass-border bg-glass-dark px-[2vmin] py-[1vmin] text-[max(12px,1.6vmin)] backdrop-blur-md">
        <span>{item.discipline}</span>
        {item.year && (
          <>
            <span aria-hidden="true" className="text-accent">·</span>
            <span>{item.year}</span>
          </>
        )}
      </span>
      <span className="font-display text-[max(13px,1.8vmin)] text-paper/70">
        {item.index} / {String(total).padStart(2, "0")}
      </span>
    </span>
    <span className="relative z-[2] flex items-end justify-between gap-[3vmin]">
      <h3 className="m-0 min-w-0 flex-1 font-display text-[5.2vw] font-normal leading-[0.92] tracking-[-0.03em] max-sm:text-[11vw]">
        {item.title}
      </h3>
      <span className="mb-[1vmin] inline-flex shrink-0 items-center gap-[1vmin] rounded-btn bg-accent px-[2.4vmin] py-[1.4vmin] text-[max(12px,1.7vmin)] font-medium text-accent-ink max-sm:hidden">
        View case study <span aria-hidden="true">↗</span>
      </span>
    </span>
  </Link>
);

/**
 * Fixed portfolio section. Flies up from below, scrolls its featured project cards
 * horizontally, then exits left with a scale-down — all scrubbed by the global
 * scroll spring. The aurora background counter-translates so it stays put while
 * the cards slide over it. Max horizontal pan is measured from the track.
 */
// `memo` so the stage's visibility re-renders don't re-render the portfolio
// (and reconcile its videos) when only an unrelated scene flag flips.
export const Portfolio = memo(({ p, eyebrow, items }: PortfolioProps) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [maxPan, setMaxPan] = useState(0);

  // Stable interpolations — recreating them on the `maxPan` re-renders
  // would re-attach the transforms and flash the section for a frame.
  const sectionTransform = useMemo(() => p.to(portfolioTransform), [p]);
  const trackTransform = useMemo(
    () => p.to((v) => pfTrackTransform(v, maxPan)),
    [p, maxPan],
  );

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const update = () => {
      const vp = el.parentElement;
      if (!vp) return;
      const rightGap = (3 * Math.min(window.innerWidth, window.innerHeight)) / 100;
      const next = Math.max(0, el.scrollWidth - vp.clientWidth + rightGap);
      setMaxPan((prev) => (prev === next ? prev : next));
    };
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener("resize", update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <animated.section
      className="fixed inset-0 z-40 flex flex-col overflow-hidden pb-[8vmin] pt-[9vmin] text-paper-alt will-change-transform"
      style={{ transform: sectionTransform }}
    >
      {/* No own background: the section sits on the shared pinned aurora behind
          the sticky stage (ADR-0018). No header — just the horizontally
          scrolling cards. */}
      <p className="relative z-[1] mb-[2.4vmin] flex items-center gap-[1.4vmin] pl-[3vmin] text-[max(12px,1.6vmin)] uppercase tracking-[0.22em] text-paper/70">
        <span aria-hidden="true" className="h-px w-[5vmin] bg-accent" />
        {eyebrow}
      </p>
      <div className="relative z-[1] min-h-0 flex-1 overflow-hidden">
        <animated.div
          ref={trackRef}
          className="flex h-full gap-[3vmin] pl-[3vmin] will-change-transform"
          style={{ transform: trackTransform }}
        >
          {items.map((item) => (
            <PfCard key={item.title} item={item} total={items.length} />
          ))}
        </animated.div>
      </div>
    </animated.section>
  );
});
Portfolio.displayName = "Portfolio";
