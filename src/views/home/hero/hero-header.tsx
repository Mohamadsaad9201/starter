"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { animated, easings, useSpring } from "@react-spring/web";

import { WORDMARK, navLinks, utilityLinks } from "@/data/mocks/home";
import { designUnit } from "@/utils/design-unit";

import { range } from "./hero-geometry";
import { RollLink } from "./hero-hover";
import {
  ITEM_STAGGER,
  MENU_EXIT_MS,
  MENU_LEAD,
  MaskedItem,
  REVEAL,
  RevealItem,
  useRevealSpring,
} from "./hero-reveal";
import { TIMELINE } from "./hero.config";
import { useHeroProgress } from "./hero-progress";

/**
 * The roll replaces the old dim: the label moves rather than fades.
 *
 * `inline-flex` and not `block`, and it matters. The roll's mask carries a
 * negative margin to hide the slack it needs around the glyphs, and inside a
 * plain block that margin collapses with the parent's — which shifts the link
 * instead of shrinking it, and the label ends up double its height. A flex
 * container does not collapse its items' margins, so the pull-back lands.
 */
const linkClass = "inline-flex";

/** Burger geometry, in px. The bars sit inside a 44px target. */
const BAR_WIDTH = 24;
/** Half the distance between the two bars at rest. */
const BAR_GAP = 3;
/** The lower bar is shorter when closed, full length once it forms the cross. */
const SHORT_BAR_RATIO = 0.66;

/**
 * Fixed chrome across the top of the hero: primary navigation, the centred
 * wordmark, and the account/cart utilities. Left and right groups are anchored
 * to their nearest edge at the 40-unit page gutter.
 */
/** Inner placement of the artwork inside its 79x40 box, as Figma frames it. */
const cropStyle = {
  width: `${WORDMARK.crop.width}%`,
  height: `${WORDMARK.crop.height}%`,
  left: `${WORDMARK.crop.left}%`,
  top: `${WORDMARK.crop.top}%`,
} as const;

export const HeroHeader = () => {
  const progress = useHeroProgress();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // Intent and presence are two different things. `isMenuOpen` is what the
  // button says; this is whether the panel is still in the DOM. Closing sets
  // the first to false and leaves the second true until the fade is over —
  // without it the overlay unmounts on the click and the menu does not leave,
  // it disappears.
  const [isMenuMounted, setIsMenuMounted] = useState(false);
  // The wordmark and the compact bar arrive as one; the desktop nav items carry
  // their own staggered entrances instead.
  const chrome = useRevealSpring(REVEAL.chrome, 10);
  // The menu's divider, drawn out from the left between the two groups.
  const { divider } = useSpring({
    divider: isMenuOpen ? 1 : 0,
    delay: isMenuOpen ? MENU_LEAD + navLinks.length * ITEM_STAGGER : 0,
    config: { tension: 120, friction: 26 },
  });

  // 0 is the burger, 1 the cross. One value drives both bars, so they can never
  // fall out of step with each other or with the button's state.
  const icon = useSpring({
    top: isMenuOpen ? 1 : 0,
    config: { tension: 320, friction: 26 },
  });

  // A menu that covers the screen must not leave the page scrolling underneath.
  useEffect(() => {
    if (!isMenuOpen) return;
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.documentElement.style.removeProperty("overflow");
    };
  }, [isMenuOpen]);

  // Mount on the way in, unmount a beat after the way out.
  useEffect(() => {
    if (isMenuOpen) {
      setIsMenuMounted(true);

      return;
    }

    if (!isMenuMounted) return;

    const id = setTimeout(() => setIsMenuMounted(false), MENU_EXIT_MS);

    return () => clearTimeout(id);
  }, [isMenuOpen, isMenuMounted]);

  const panel = useSpring({
    opacity: isMenuOpen ? 1 : 0,
    config: { duration: MENU_EXIT_MS, easing: easings.easeOutCubic },
  });

  return (
    // The header's own z-index has to rise with the menu. At z-20 it opens a
    // stacking context that the overlay inside it cannot escape, so the
    // headline (z-30) and the bottom band paint straight through the menu.
    <header
      className={`pointer-events-none absolute inset-x-0 top-0 ${
        isMenuOpen ? "z-50" : "z-20"
      }`}
    >
      {/* The nav itself no longer carries the entrance — its items do, one after
          the next, so the bar assembles left to right rather than appearing as a
          block. */}
      <nav
        aria-label="Primary"
        className="pointer-events-auto absolute top-29 left-40 hidden lg:block"
      >
        {/* Type classes sit on the list, not the link: an inline `a` does not set
          its line box's strut, so the `li` would keep the inherited 24px
          leading and push the text below the Figma position. */}
        <ul className="flex list-none items-center gap-48 font-sans text-nav font-medium uppercase">
          {navLinks.map((link, index) => (
            <RevealItem
              key={link.href}
              delay={REVEAL.chrome + index * ITEM_STAGGER}
            >
              <RollLink href={link.href} className={linkClass}>
                {link.label}
              </RollLink>
            </RevealItem>
          ))}
        </ul>
      </nav>

      {/* The wordmark is artwork now, not type. Figma crops a larger bitmap down
        to this box, so the crop is reproduced rather than the image squashed to
        fit — scaling the whole file into 79x40 would letterbox it. */}
      <Link
        href="/"
        aria-label={`${WORDMARK.name} — ${WORDMARK.tagline}, home`}
        className="pointer-events-auto absolute left-1/2 block -translate-x-1/2 overflow-hidden -translate-y-1/2 top-[calc(29*var(--raw-unit-design)_+_22px)] lg:top-14 lg:translate-y-0"
        // Tokens rather than the unit directly: the phone sizes the wordmark
        // off its own Figma frame, where it is drawn far larger relative to the
        // screen than the desktop unit would give it.
        style={{
          width: "var(--wordmark-width)",
          height: "var(--wordmark-height)",
        }}
      >
        {/* Intrinsic dimensions rather than `fill`: `fill` pins the image to
          100% and rejects a width in `style`, which is exactly what the crop
          needs to set. */}
        <Image
          src={WORDMARK.src}
            sizes="(max-width: 480px) 40vw, (max-width: 1439px) 160px, 11vw"
          alt=""
          aria-hidden
          width={WORDMARK.naturalWidth}
          height={WORDMARK.naturalHeight}
          priority
          className="absolute max-w-none"
          style={cropStyle}
        />

        {/* The wordmark is artwork, so it cannot inherit the colour inversion the
          rest of the chrome gets through `currentColor`. A white copy fades in
          over it instead — `brightness(0)` flattens the logo to black and
          `invert(1)` turns that pure white, which holds whatever the artwork
          gets replaced with. Opacity only, so this stays compositor-cheap. */}
        <animated.div
          aria-hidden
          className="absolute inset-0"
          style={{
            opacity: progress.to((p) =>
              range(p, TIMELINE.invert[0], TIMELINE.invert[1]),
            ),
          }}
        >
          <Image
            src={WORDMARK.src}
            sizes="(max-width: 480px) 40vw, (max-width: 1439px) 160px, 11vw"
            alt=""
            width={WORDMARK.naturalWidth}
            height={WORDMARK.naturalHeight}
            priority
            className="absolute max-w-none brightness-0 invert"
            style={cropStyle}
          />
        </animated.div>
      </Link>

      {/* Figma sets these at 16 and top 25, a pairing that only existed to make
        the larger cap-height sit level with the 14 menu. At a matched size they
        share the menu's top instead. */}
      <nav
        aria-label="Account"
        className="pointer-events-auto absolute top-29 right-40 hidden lg:block"
      >
        {/* Continues the primary nav's count rather than restarting it, so the
            whole top line reads as one pass across the page. */}
        <ul className="flex list-none items-center gap-48 font-sans text-nav font-medium uppercase">
          {utilityLinks.map((link, index) => (
            <RevealItem
              key={link.href}
              delay={
                REVEAL.chrome + (navLinks.length + index) * ITEM_STAGGER
              }
            >
              <RollLink href={link.href} className={linkClass}>
                {link.label}
              </RollLink>
            </RevealItem>
          ))}
        </ul>
      </nav>

      {/* Compact bar. Below 1024 the two navs above stand down and their links
          move into the overlay — the cart stays out because it is the one thing
          a shopper reaches for without opening a menu. */}
      {/* z-50 puts the bar above the overlay: at z-20 the button that opens the
          menu sat underneath it, leaving no way to close it again. */}
      {/* From 768 up the order reverses: the burger takes the left corner and
          the cart the right, which is the arrangement the tablet was asked for.
          The phone keeps cart-left. The wordmark is positioned against the
          header itself, so it stays centred either way. */}
      {/* Open, the bar sits above the overlay rather than on the hero, so it
          stops taking its colour from the scrub. Left inherited it stays white
          over the cream panel from frame 3 onwards — the cart label and the
          cross simply vanish. */}
      <animated.div
        className={`pointer-events-auto absolute inset-x-0 top-29 z-50 flex items-center justify-between px-40 md:flex-row-reverse lg:hidden ${
          isMenuOpen ? "text-content" : ""
        }`}
        // Held at rest once the menu is open, or the bar would drift under the
        // overlay if the entrance were still running.
        style={isMenuOpen ? undefined : chrome}
      >
        <RollLink
          href={utilityLinks[1].href}
          className="flex min-h-[44px] items-center font-sans text-nav font-medium uppercase"
        >
          {utilityLinks[1].label}
        </RollLink>

        {/* The two bars cross into an X when the menu opens. Both are anchored
            on the same centre line and only ever move by transform, so the
            morph costs nothing and reverses cleanly if it is interrupted. */}
        <button
          type="button"
          aria-expanded={isMenuOpen}
          aria-controls="hero-menu"
          onClick={() => setIsMenuOpen((open) => !open)}
          // The negative margin pulls the bars out to the gutter; once the row
          // reverses it has to pull the other way.
          className="relative -mr-[10px] size-[44px] md:-ml-[10px] md:mr-0"
        >
          <span className="sr-only">
            {isMenuOpen ? "Close menu" : "Open menu"}
          </span>

          <animated.span
            aria-hidden
            // Anchored to whichever gutter the button sits against, so the
            // short bar's ragged end always points inward, away from the edge.
            // On the phone the button is on the right and the bars hang right;
            // on the tablet it crosses to the left and the icon mirrors with it.
            className="absolute top-1/2 right-[10px] block h-px bg-current md:right-auto md:left-[10px]"
            style={{
              width: BAR_WIDTH,
              transform: icon.top.to(
                (t) =>
                  `translateY(${-BAR_GAP + BAR_GAP * t}px) rotate(${45 * t}deg)`,
              ),
            }}
          />
          <animated.span
            aria-hidden
            // Anchored to whichever gutter the button sits against, so the
            // short bar's ragged end always points inward, away from the edge.
            // On the phone the button is on the right and the bars hang right;
            // on the tablet it crosses to the left and the icon mirrors with it.
            className="absolute top-1/2 right-[10px] block h-px bg-current md:right-auto md:left-[10px]"
            style={{
              // The shorter bar grows to match as it becomes half of the cross.
              width: icon.top.to(
                (t) =>
                  `${BAR_WIDTH * (SHORT_BAR_RATIO + (1 - SHORT_BAR_RATIO) * t)}px`,
              ),
              transform: icon.top.to(
                (t) =>
                  `translateY(${BAR_GAP - BAR_GAP * t}px) rotate(${-45 * t}deg)`,
              ),
            }}
          />
        </button>
      </animated.div>

      {isMenuMounted && (
        <animated.div
          id="hero-menu"
          // Spacing here is in real pixels, not the spacing scale. That scale is
          // one design unit — `gap-24` would mean 24 x 0.72 = 17px — which is
          // right for reproducing Figma and wrong for a menu that has to stand
          // on its own at any size.
          // Padding carries the safe area itself rather than delegating to
          // `inset-safe`. That utility *sets* padding, so on a phone without a
          // notch it resolves to 0 and wipes out the gutter — which is how the
          // menu ended up flush against the screen edge.
          className="fixed inset-0 z-40 flex flex-col justify-center bg-surface text-content lg:hidden"
          style={{
            paddingLeft: "max(24px, env(safe-area-inset-left))",
            paddingRight: "max(24px, env(safe-area-inset-right))",
            paddingTop: "max(32px, env(safe-area-inset-top))",
            paddingBottom: "max(32px, env(safe-area-inset-bottom))",
            opacity: panel.opacity,
            // A panel on its way out must not still be catching taps meant for
            // the page underneath.
            pointerEvents: isMenuOpen ? "auto" : "none",
          }}
        >
          <div className="my-auto">
            {/* Two groups, not one list. The four above are places on the site;
                signing in is an account action. Flattening them into a single
                column loses that distinction, so a hairline holds them apart —
                the same rule that underlines the collections link, so the
                divider is borrowed from the page rather than invented for it.

                Cart is deliberately absent: it already sits in the bar above,
                where a shopper reaches it without opening anything. */}
            {/* The labels are set at 28-34px, which is headline territory, so
                they get the headline's treatment: each rises out from behind
                its own edge, one after the next. The mask sits inside the link
                rather than around it, so the 44px tap target is untouched. */}
            <nav aria-label="Primary">
              <ul className="flex list-none flex-col gap-[4px] font-serif">
                {navLinks.map((link, index) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setIsMenuOpen(false)}
                      // min-height, not padding alone: the tap target has to
                      // hold 44px even when the type clamps down on a short
                      // screen.
                      className="flex min-h-[44px] items-center text-[clamp(28px,8vw,34px)] leading-[1.2]"
                    >
                      <MaskedItem
                        active={isMenuOpen}
                        delay={MENU_LEAD + index * ITEM_STAGGER}
                      >
                        {link.label}
                      </MaskedItem>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* The rule draws itself out from the left on the same beat as the
                item it separates, so the divider arrives with the group rather
                than sitting there waiting for it. */}
            <animated.span
              aria-hidden
              className="my-[20px] block w-[48px] origin-left bg-current opacity-30"
              style={{ height: designUnit(0.7), scaleX: divider }}
            />

            <nav aria-label="Account">
              <ul className="flex list-none flex-col gap-[4px] font-serif">
                {[utilityLinks[0]].map((link, index) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setIsMenuOpen(false)}
                      className="flex min-h-[44px] items-center text-[clamp(28px,8vw,34px)] leading-[1.2]"
                    >
                      <MaskedItem
                        active={isMenuOpen}
                        delay={
                          MENU_LEAD + (navLinks.length + 1 + index) * ITEM_STAGGER
                        }
                      >
                        {link.label}
                      </MaskedItem>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </animated.div>
      )}
    </header>
  );
};
