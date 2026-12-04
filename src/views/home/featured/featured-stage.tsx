"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { animated, type SpringValue } from "@react-spring/web";

import {
  featuredCta,
  featuredPieces,
  featuredScrollCue,
  featuredViews,
} from "@/data/mocks/featured";
import { FadeSwap, TextSwap } from "@/components/common/text-swap";
import { subscribeToTicker } from "@/lib/animation/ticker";
import { capTrim, capTrimSerif } from "@/views/home/collections/cap-trim";
import { HoverRoll, useHover } from "@/views/home/hero/hero-hover";

import {
  CartIcon,
  CrossesDecor,
  MaterialDot,
  ScrollCueIcon,
} from "./featured-icons";
import { clamp01, lerp, stage } from "./featured-easing";
import { useFeaturedProgress } from "./featured-progress";
import { FeaturedRings } from "./featured-rings";
import {
  CAP_RATIO_SANS,
  PHOTO_PARALLAX,
  PIECE_SWITCH,
  STRIP_OVERRUN,
  TIMELINE,
  TYPE,
} from "./featured.config";

const sans = (size: number, leading: number) =>
  capTrim(size, leading, CAP_RATIO_SANS * size);

/**
 * Figma's `#67563C` at a fifth, lifting to full as its ring nears the centre.
 * Measured along the strip — the first and last dots stay lit while the strip
 * runs on past them as the block scrolls in and out.
 */
const dotOpacity = (strip: number, index: number) => {
  const s = Math.min(Math.max(strip, 0), TIMELINE.transitions);
  return lerp(0.2, 1, clamp01(1 - Math.abs(s - index)));
};

/**
 * A rise, expressed in `em` of the element's own type rather than in design
 * units. React Spring parses a transform string and re-serialises it, and a
 * `var()` nested inside a `calc()` does not survive that — it comes back
 * truncated, and server and client disagree about it. Every unit here is
 * therefore self-referential: `em` for the type, and percentages of their own
 * box for the rings, both of which are already sized in design units.
 */
const rise = (t: number, fromUnits: number, fontUnits: number) =>
  `translate3d(0, ${(lerp(fromUnits, 0, t) / fontUnits).toFixed(4)}em, 0)`;

const easeInOutSine = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2;

/** How far photograph `index` has risen over the one before, 0…1. */
const wipeAt = (strip: number, index: number) =>
  easeInOutSine(
    clamp01((strip - (index - 1) - PIECE_SWITCH.start) / PIECE_SWITCH.span),
  );

/**
 * The soft-edged mask for a photograph `r` of the way in: opaque below the
 * edge, clear above it, with `feather`% of the frame between. The edge travels
 * from the foot to `feather`% past the head, so the photograph starts fully
 * clear and ends fully opaque.
 */
const wipeMask = (r: number) => {
  const edge = r * (100 + PIECE_SWITCH.feather);
  return `linear-gradient(to top, #000 ${(edge - PIECE_SWITCH.feather).toFixed(2)}%, transparent ${edge.toFixed(2)}%)`;
};

const LAST_PIECE = featuredPieces.length - 1;

/** Read on every frame — the handover follows the scroll. */
const everyFrame = () => 0;

/**
 * The piece in the centre slot, as state: it changes once per crossing of a
 * transition's middle, with `PIECE_SWITCH.hysteresis` either side.
 */
const useActivePiece = (strip: SpringValue<number>): number => {
  const [active, setActive] = useState(0);

  useEffect(
    () =>
      subscribeToTicker(() => {
        const s = Math.min(Math.max(strip.get(), 0), LAST_PIECE);
        setActive((was) => {
          if (Math.abs(s - was) <= 0.5 + PIECE_SWITCH.hysteresis) return was;
          return Math.min(LAST_PIECE, Math.max(0, Math.round(s)));
        });
      }, everyFrame),
    [strip],
  );

  return active;
};

export const FeaturedStage = () => {
  const { entry, strip, scrollToState } = useFeaturedProgress();
  const active = useActivePiece(strip);
  // The button rolls the way the nav links do — same helper, so the character
  // is the same by construction rather than by resemblance.
  const { hovered, handlers } = useHover();

  return (
    <section
      aria-labelledby="featured-title"
      className="featured relative isolate w-full overflow-hidden bg-surface text-content"
    >
      <Image
        src="/assets/block-1-hero/paper.png"
        alt=""
        aria-hidden
        fill
        sizes="100vw"
        className="z-0 object-cover"
      />

      <div className="featured__panels">
        {/* Left — the photograph, with everything set over it. */}
        <div className="featured__panel featured__panel--photo">
          <animated.div
            className="featured__photo-frame"
            style={{
              opacity: entry.to((e) => stage(e, 0, 0.7)),
              transform: entry.to(
                (e) => `scale(${lerp(1.04, 1, stage(e, 0, 1))})`,
              ),
            }}
          >
            {/* Parallax: a frame `PHOTO_PARALLAX` of the panel taller at each
                end. It drifts only while the section rises in and scrolls out,
                and holds through the pin. The shift is a percentage of the
                frame's own height, which is (1 + 2·r) of the panel's, hence the
                division. */}
            <animated.div
              className="featured__photo-drift"
              style={{
                ["--photo-room" as string]: `${PHOTO_PARALLAX * 100}%`,
                transform: strip.to((s) => {
                  // -1 at the start of the entry, 0 for the whole pin, 1 at
                  // the end of the exit.
                  const t =
                    s < 0
                      ? -clamp01(-s / STRIP_OVERRUN)
                      : clamp01((s - TIMELINE.transitions) / STRIP_OVERRUN);
                  const shift =
                    (t * PHOTO_PARALLAX * 100) / (1 + 2 * PHOTO_PARALLAX);
                  return `translate3d(0, ${shift.toFixed(3)}%, 0)`;
                }),
              }}
            >
              {/* One photograph per ring, stacked in strip order. Each rises
                  over the one before behind a soft edge as its ring comes to
                  the centre, and settles from a slight zoom while it does; the
                  first is the floor and never moves. */}
              {featuredPieces.map((piece, index) => (
                <animated.div
                  key={index}
                  aria-hidden={index !== active}
                  className="featured__photo-layer"
                  style={
                    index === 0
                      ? undefined
                      : {
                          maskImage: strip.to((s) =>
                            wipeMask(wipeAt(s, index)),
                          ),
                          WebkitMaskImage: strip.to((s) =>
                            wipeMask(wipeAt(s, index)),
                          ),
                          visibility: strip.to((s) =>
                            wipeAt(s, index) <= 0 ? "hidden" : "visible",
                          ),
                        }
                  }
                >
                  <animated.div
                    className="featured__photo-zoom"
                    style={
                      index === 0
                        ? undefined
                        : {
                            transform: strip.to(
                              (s) =>
                                `scale(${(1 + PIECE_SWITCH.zoom * (1 - wipeAt(s, index))).toFixed(4)})`,
                            ),
                          }
                    }
                  >
                    <Image
                      src={piece.photo.src}
                      alt={piece.photo.alt}
                      fill
                      sizes="47vw"
                      priority={index === 0}
                      className="featured__photo"
                    />
                  </animated.div>
                </animated.div>
              ))}
            </animated.div>
          </animated.div>

          {/* The site's heading entrance, played as the block is looked at. */}
          <h2
            id="featured-title"
            className="featured__title font-serif"
            style={capTrimSerif(TYPE.title.size, TYPE.title.leading)}
          >
            <TextSwap
              versions={featuredPieces.map((piece) => [piece.name])}
              active={active}
              first={{ ready: true, delay: 0 }}
            />
          </h2>

          <div className="featured__meta">
            <animated.div
              className="featured__pills"
              style={{
                opacity: entry.to((e) => stage(e, 0.3, 0.9)),
                transform: entry.to((e) => rise(stage(e, 0.3, 0.9), 12, TYPE.pill.size)),
              }}
            >
              <button
                type="button"
                className="featured__pill featured__pill--cta"
                {...handlers}
              >
                {/* Bag and words inside one roll, so they leave and arrive
                    together — two rolls side by side would read as a stumble. */}
                <HoverRoll active={hovered}>
                  <span className="featured__pill-row">
                    <span className="featured__pill-icon">
                      <CartIcon />
                    </span>
                    <span style={sans(TYPE.pill.size, TYPE.pill.leading)}>
                      {featuredCta}
                    </span>
                  </span>
                </HoverRoll>
              </button>
              <span className="featured__pill">
                <FadeSwap
                  items={featuredPieces.map((piece) => (
                    <span
                      key={piece.name.map((r) => r.text).join("")}
                      style={sans(TYPE.pill.size, TYPE.pill.leading)}
                    >
                      {piece.price}
                    </span>
                  ))}
                  active={active}
                />
              </span>
            </animated.div>

            <animated.p
              className="featured__materials font-tight"
              style={{
                opacity: entry.to((e) => stage(e, 0.45, 1)),
                transform: entry.to((e) => rise(stage(e, 0.45, 1), 12, TYPE.materials.size)),
              }}
            >
              <FadeSwap
                className="featured__materials-swap"
                active={active}
                items={featuredPieces.map((piece, pieceIndex) => (
                  <span key={pieceIndex} className="featured__materials-row">
                    {piece.materials.map((material, index) => (
                      <span key={material} className="featured__material">
                        {index > 0 && (
                          <span aria-hidden className="featured__material-dot">
                            <MaterialDot />
                          </span>
                        )}
                        <span
                          style={sans(
                            TYPE.materials.size,
                            TYPE.materials.leading,
                          )}
                        >
                          {material}
                        </span>
                      </span>
                    ))}
                  </span>
                ))}
              />
            </animated.p>
          </div>
        </div>

        {/* Right — the stage. */}
        <div className="featured__panel featured__panel--stage">
          <animated.span
            className="featured__cue font-tight"
            style={{
              // It arrives with the section, then dims with the pin — one is
              // its entrance and the other its retirement, so they multiply.
              /* Only the entry moves this. The cue used to dim as the pin ran
                 and go out by the last state; it now holds at full through the
                 whole scroll. */
              opacity: entry.to((e) => stage(e, 0.2, 0.8)),
              transform: entry.to((e) => rise(stage(e, 0.2, 0.8), 8, TYPE.cue.size)),
            }}
          >
            <span className="featured__cue-icon">
              <ScrollCueIcon />
            </span>
            <span style={sans(TYPE.cue.size, TYPE.cue.leading)}>
              {featuredScrollCue}
            </span>
          </animated.span>

          <animated.span
            aria-hidden
            className="featured__crosses"
            style={{
              opacity: entry.to((e) => stage(e, 0.35, 0.95)),
              transform: entry.to(
                (e) => `scale(${lerp(0.96, 1, stage(e, 0.35, 0.95))})`,
              ),
            }}
          >
            <CrossesDecor />
          </animated.span>

          <FeaturedRings />

          <span className="featured__indicator">
            {featuredViews.map((view, index) => (
              <button
                key={view.src}
                type="button"
                className="featured__dot"
                onClick={() => scrollToState(index)}
              >
                <animated.span
                  className="featured__dot-mark"
                  style={{ opacity: strip.to((s) => dotOpacity(s, index)) }}
                />
                <span className="sr-only">{`Ring ${index + 1} of ${featuredViews.length}`}</span>
              </button>
            ))}
          </span>
        </div>
      </div>
    </section>
  );
};
