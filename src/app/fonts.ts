import localFont from "next/font/local";

/**
 * Project typefaces, all self-hosted from `src/app/fonts/`.
 *
 * The hero calls for Instrument Serif (regular + italic) and Manrope Medium.
 * The collections block adds Inter Tight Regular, which Figma sets on the
 * standfirst and the card notes — vendored here like the rest, so nothing is
 * fetched from Google Fonts at runtime. Frame 1 is the canon for weights:
 * Manrope is only ever used at 500. See obsidian/frontend/design-system.md.
 *
 * Served as WOFF2: the same fonts, every glyph kept (fontTools, no subsetting),
 * 535 → 190 KB — the four were high-priority requests ahead of the phone's LCP
 * image. The TTF masters are in `assets-source/fonts/`.
 */

export const instrumentSerif = localFont({
  src: [
    {
      path: "./fonts/InstrumentSerif-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/InstrumentSerif-Italic.woff2",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-instrument-serif",
  display: "swap",
});

export const interTight = localFont({
  src: [
    {
      path: "./fonts/InterTight-Regular.woff2",
      weight: "400",
      style: "normal",
    },
  ],
  variable: "--font-inter-tight",
  display: "swap",
});

export const manrope = localFont({
  src: [
    {
      path: "./fonts/Manrope-Medium.woff2",
      weight: "500",
      style: "normal",
    },
  ],
  variable: "--font-manrope",
  display: "swap",
});
