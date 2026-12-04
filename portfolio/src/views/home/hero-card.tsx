"use client";

import Image from "next/image";
import Link from "next/link";
import { memo, useEffect, useMemo } from "react";
import { animated, useSpring, to, type SpringValue } from "@react-spring/web";
import { HeroGradient } from "@/components/3d/lazy";
import { Hover } from "@/components/animation/springs/hover";
import { useSceneFlag } from "@/hooks/use-scene-visibility";
import { ScrollLetters } from "@/views/home/scroll-letters";
import type { HeroContent } from "@/data/mocks/home";
import {
  heroLetterStyle,
  heroSlidePan,
  templatesLetterStyle,
  heroSliderWidth,
  heroSliderHeight,
  heroTiltFade,
  heroContentFade,
  card1Width,
  card1Height,
} from "@/utils/showreel/timeline";

/**
 * The hero's gradient, the only thing that subscribes to the `hero` flag. Its
 * buffer is held at the card's resting (largest) size.
 */
const HERO_BUFFER = { width: card1Width(0), height: card1Height(0) };
const HeroCanvas = () => (
  <HeroGradient className="absolute inset-0 z-[1]" active={useSceneFlag("hero")} bufferSize={HERO_BUFFER} />
);

export interface HeroCardProps {
  p: SpringValue<number>;
  content: HeroContent;
  /** Transparent cut-out portrait + the carousel-face image revealed on scroll. */
  images: { portrait: string; face: string };
}

/**
 * Hero card (carousel slot 1) — a magazine-cover composition over the gold
 * mesh-gradient shader: the cut-out portrait stands centre, the wordmark runs
 * IN FRONT of it at chest height (the face is never covered), the tagline +
 * actions sit bottom-left and the bio bottom-right.
 *
 * Motion: the portrait drifts with the cursor (a pointer-driven spring); on
 * scroll the wordmark descends + blurs out letter by letter, the copy fades, and
 * the template's slider reveals the gold carousel face as the card flips. All
 * scroll motion is a pure function of the global spring `p`.
 */
export const HeroCard = memo(({ p, content, images }: HeroCardProps) => {
  const [tilt, tiltApi] = useSpring(() => ({
    rx: 0,
    ry: 0,
    config: { tension: 90, friction: 22 },
  }));

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      tiltApi.start({ rx: -ny, ry: nx });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [tiltApi]);

  // Stable interpolations (memo) so re-renders never re-attach them.
  const s = useMemo(
    () => ({
      fade: p.to(heroContentFade),
      portrait: to([p, tilt.rx, tilt.ry], (pv, rx, ry) => {
        const f = heroTiltFade(pv);
        // Parallax drift + a whisper of yaw; it sinks + softens as the card flips.
        return `translate3d(calc(-50% + ${ry * 14 * f}px), ${rx * 8 * f + (1 - f) * 40}px, 0) rotateY(${ry * 3 * f}deg)`;
      }),
      wordmark: to([tilt.rx, tilt.ry], (rx, ry) => `translate3d(${ry * -10}px, ${rx * -5}px, 0)`),
      sliderW: p.to(heroSliderWidth),
      sliderH: p.to(heroSliderHeight),
      pan: p.to((v) => `translateX(${heroSlidePan(v)}%)`),
    }),
    [p, tilt.rx, tilt.ry],
  );

  const { lines, eyebrow, templatesTitle, tagline, actions, bio, aboutLink } = content;

  return (
    <div className="relative size-full overflow-hidden rounded-card bg-ink ring-1 ring-line">
      <HeroCanvas />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] bg-hero-vignette" />

      {/* Portrait — cut-out, grounded by a floor gradient so it melts into the
          shader instead of floating as a sticker. */}
      <animated.div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 z-[3] aspect-[1312/1199] h-[86%] will-change-transform landscape:h-[90%] max-sm:h-[62%]"
        style={{ transform: s.portrait, opacity: s.fade }}
      >
        <Image src={images.portrait} alt="" fill priority sizes="(orientation: portrait) 100vw, 60vw" className="object-contain object-bottom" />
      </animated.div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-[4] h-1/2 bg-hero-floor" />

      {/* Eyebrow + wordmark. The wordmark sits IN FRONT of the portrait at chest
          height on landscape screens; on portrait screens it tops the frame. */}
      <animated.header
        className="pointer-events-none absolute inset-0 z-[5] flex flex-col items-center p-[40px] text-paper max-sm:p-5"
        style={{ opacity: s.fade }}
      >
        <p className="font-display text-[clamp(14px,1.5vw,22px)] italic tracking-[0.01em] text-paper/80 max-sm:mt-[64px]">
          {eyebrow}
        </p>
        <animated.p
          aria-hidden="true"
          className="m-0 flex flex-wrap items-baseline justify-center gap-x-[0.22em] text-center font-display text-[8.6vw] font-normal leading-[0.9] tracking-[-0.035em] drop-shadow-[0_0.08em_0.35em_var(--scrim)] landscape:mt-auto landscape:mb-[19vh] max-sm:mt-[3vh] max-sm:text-[17vw] max-sm:flex-col max-sm:items-center"
          style={{ transform: s.wordmark }}
        >
          <span>
            <ScrollLetters text={lines[0]} p={p} styleFn={heroLetterStyle} />
          </span>
          <span className="italic text-accent-soft">
            <ScrollLetters text={lines[1]} p={p} styleFn={heroLetterStyle} />
          </span>
        </animated.p>
      </animated.header>

      {/* Rotated label — reads upright once the card flips 90° into the carousel. */}
      <div className="pointer-events-none absolute inset-0 z-[7] flex items-center justify-center">
        <h2 className="text-center font-display text-[3.6vmin] font-normal leading-tight text-paper drop-shadow-lg [transform:rotate(-90deg)]">
          <ScrollLetters text={templatesTitle} p={p} styleFn={(prog, i) => templatesLetterStyle(prog, i)} />
        </h2>
      </div>

      {/* Template slider — empty at rest; the gold carousel face slides in and
          grows to cover the card as it flips (heroSlidePan / heroSlider*). */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[6]">
        <animated.div
          className="absolute left-1/2 top-1/2 overflow-hidden rounded-slider [transform:translate(-50%,-50%)]"
          style={{ width: s.sliderW, height: s.sliderH }}
        >
          <animated.div className="absolute left-full top-0 size-full overflow-hidden" style={{ transform: s.pan }}>
            <Image
              src={images.face}
              alt=""
              fill
              sizes="66vmin"
              className="object-cover [transform:rotate(-90deg)_scale(1.65)]"
            />
          </animated.div>
        </animated.div>
      </div>

      {/* Bottom row — tagline + actions left, bio right. */}
      <animated.div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[6] flex items-end justify-between gap-8 p-[40px] text-paper max-sm:flex-col max-sm:items-stretch max-sm:gap-5 max-sm:p-5"
        style={{ opacity: s.fade }}
      >
        <div className="flex max-w-[30rem] flex-col gap-6 max-sm:gap-4">
          <p className="font-display text-[clamp(20px,2.1vw,34px)] leading-[1.05] tracking-[-0.01em] max-sm:hidden">
            {tagline[0]}
            <br />
            <em className="text-paper/70">{tagline[1]}</em>
          </p>
          <div className="pointer-events-auto flex items-center gap-3 max-sm:flex-wrap">
            {actions.map((a, i) => (
              <Link
                key={a.href}
                href={a.href}
                className={
                  i === 0
                    ? "inline-flex items-center gap-3 rounded-btn bg-accent px-7 py-3.5 text-[13px] font-semibold uppercase leading-none tracking-[0.16em] text-accent-ink max-sm:px-5 max-sm:py-3"
                    : "inline-flex items-center gap-3 rounded-btn border border-line-strong bg-glass-dark px-7 py-3.5 text-[13px] uppercase leading-none tracking-[0.16em] text-paper backdrop-blur-md max-sm:px-5 max-sm:py-3"
                }
              >
                <Hover tag="span" from={{ transform: "translateX(0px)" }} to={{ transform: "translateX(3px)" }} className="inline-flex items-center gap-3">
                  {a.label}
                  <span aria-hidden="true">→</span>
                </Hover>
              </Link>
            ))}
          </div>
        </div>
        <div className="pointer-events-auto flex max-w-[19rem] flex-col items-start gap-4 text-right max-sm:hidden">
          <p className="text-[15px] leading-relaxed text-paper/80">{bio}</p>
          <Link href={aboutLink.href} className="border-b border-accent pb-1 text-[14px] text-paper">
            {aboutLink.label}
          </Link>
        </div>
      </animated.div>
    </div>
  );
});
HeroCard.displayName = "HeroCard";
