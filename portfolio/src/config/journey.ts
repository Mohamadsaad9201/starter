/**
 * Journey configuration — the single source of content & tuning for the Halcyon
 * immersive experience. Per the hard rules, *content* (copy, palettes, scroll
 * ranges) lives here as data and is fed to the canvas/overlay as props, while
 * *styles* stay in design tokens. Nothing visual is hardcoded in the components.
 *
 * The experience is one continuous scroll-driven flight across an endless sea
 * through FOUR gates, each opening into a different biome / atmosphere. New gates
 * rise out of the fog as you approach; scrolling pushes the waves and rushes the
 * clouds past the camera so it feels like flight. Scroll progress (0→1 across the
 * page) drives the shader; the narrative beats are pinned over the canvas at each
 * biome's clear centre.
 *
 * 📖 Docs: obsidian/frontend/halcyon-experience.md
 */

/** A `#rrggbb` palette for the sea shader. Mirrors the CONFIG blocks in the
 *  reference scenes (halcyon-gate / halcyon-night). */
export interface SeaPalette {
  skyTop: string;
  skyHorizon: string;
  sun: string;
  cloudLit: string;
  cloudDark: string;
  waterDeep: string;
  goldLight: string;
  goldDark: string;
}

/** Per-biome atmosphere — the scalar knobs the shader blends between as you
 *  cross from one gate to the next. */
export interface BiomeAtmosphere {
  /** waterline height on screen (0–1) */
  horizon: number;
  sunY: number;
  sunGlow: number;
  /** size of the hot sun/moon core */
  sunCore: number;
  sunBright: number;
  cloudCover: number;
  cloudOpacity: number;
  /** cloud feature scale */
  cloudScale: number;
  /** cloud edge softness */
  cloudSoft: number;
  waveScale: number;
  waveAmp: number;
  /** resting atmospheric haze inside the biome (rings emerge through it) */
  baseFog: number;
  /** starfield amount (0 = none) */
  stars: number;
  /** aurora curtain amount (0 = none) */
  aurora: number;
  /** sea state — 0 calm, 1 big rolling swell. Drives true wave amplitude. */
  swell: number;
}

export interface Biome {
  id: string;
  name: string;
  palette: SeaPalette;
  /** colour the distance / horizon fog tends toward */
  fogColor: string;
  atmosphere: BiomeAtmosphere;
}

/**
 * The four biomes, in flight order. Each is a fully different mood on the same
 * sea: warm gold → smouldering ember → moonlit indigo → linen dawn.
 */
export const BIOMES: Biome[] = [
  {
    id: "aurelian",
    name: "Aurelian — golden hour",
    palette: {
      skyTop: "#5fb4ec",
      skyHorizon: "#ffdca6",
      sun: "#fff7e6",
      cloudLit: "#fff1da",
      cloudDark: "#a9a3b4",
      waterDeep: "#1a5790",
      goldLight: "#ffe49a",
      goldDark: "#9a7330",
    },
    fogColor: "#e7ddc8",
    atmosphere: {
      horizon: 0.435,
      sunY: 0.39,
      sunGlow: 0.22,
      sunCore: 0.07,
      sunBright: 1.55,
      cloudCover: 0.36,
      cloudOpacity: 1,
      cloudScale: 4.1,
      cloudSoft: 0.19,
      waveScale: 1.8,
      waveAmp: 0.05,
      baseFog: 0.12,
      stars: 0,
      aurora: 0,
      swell: 0.95,
    },
  },
  {
    id: "ember",
    name: "Ember — smouldering dusk",
    palette: {
      skyTop: "#1c0f2e",
      skyHorizon: "#ff7a3c",
      sun: "#ffe3b0",
      cloudLit: "#ffb480",
      cloudDark: "#3a1828",
      waterDeep: "#240d1c",
      goldLight: "#ffc98a",
      goldDark: "#7a3a24",
    },
    fogColor: "#5a2a2e",
    atmosphere: {
      horizon: 0.435,
      sunY: 0.39,
      sunGlow: 0.27,
      sunCore: 0.08,
      sunBright: 1.75,
      cloudCover: 0.5,
      cloudOpacity: 1,
      cloudScale: 4.1,
      cloudSoft: 0.22,
      waveScale: 2.0,
      waveAmp: 0.038,
      baseFog: 0.2,
      stars: 0.05,
      aurora: 0,
      swell: 0.55,
    },
  },
  {
    id: "nocturne",
    name: "Nocturne — moonlit night",
    palette: {
      skyTop: "#000219",
      skyHorizon: "#2a175e",
      sun: "#ff8670",
      cloudLit: "#5244bb",
      cloudDark: "#060057",
      waterDeep: "#03000f",
      goldLight: "#080042",
      goldDark: "#140038",
    },
    fogColor: "#0a0322",
    atmosphere: {
      horizon: 0.435,
      sunY: 0.39,
      sunGlow: 0.25,
      sunCore: 0.146,
      sunBright: 1.3,
      cloudCover: 0.23,
      cloudOpacity: 0.23,
      cloudScale: 3.2,
      cloudSoft: 0.55,
      waveScale: 1.8,
      waveAmp: 0.024,
      baseFog: 0.16,
      stars: 0.9,
      aurora: 0,
      swell: 0.2,
    },
  },
  {
    // Replaces the template's emerald dawn: a warm linen sunrise that hands
    // over to the paper page below (no red-and-green pairing anywhere).
    id: "linen",
    name: "Linen — cream dawn",
    palette: {
      skyTop: "#a99a8e",
      skyHorizon: "#fbe9cf",
      sun: "#fffaf0",
      cloudLit: "#fff4e4",
      cloudDark: "#a58e80",
      waterDeep: "#4a332b",
      goldLight: "#ffe7bf",
      goldDark: "#9a6a40",
    },
    fogColor: "#efe2cf",
    atmosphere: {
      horizon: 0.435,
      sunY: 0.39,
      sunGlow: 0.24,
      sunCore: 0.08,
      sunBright: 1.45,
      cloudCover: 0.3,
      cloudOpacity: 0.8,
      cloudScale: 3.8,
      cloudSoft: 0.28,
      waveScale: 1.7,
      waveAmp: 0.042,
      baseFog: 0.24,
      stars: 0,
      aurora: 0,
      swell: 0.7,
    },
  },
];

/** Scroll positions (0→1) where each biome is at its purest. The shader blends
 *  between consecutive centres; the foggy midpoints between them mask the swap
 *  and the next gate rises out of that fog. */
export const BIOME_CENTERS = [0.125, 0.375, 0.625, 0.875];

/** Static shader tuning shared across the whole flight (geometry that doesn't
 *  change per biome). Per-biome look lives in `BIOMES[].atmosphere`. */
export const SHADER_TUNING = {
  /** entrance / cruise framing target (per-biome horizon lives in atmosphere) */
  cruiseHorizon: 0.435,
  cloudSpeed: 0.06,
  tube: 0.006,
  goldSpec: 1.26,
  camHeight: 0.1,
  waveDetail: 0.92,
  waveSpeed: 0.42,
  stretch: 0.6,
  reflFall: 12,
  grain: 0.015,
} as const;

/** Total scroll length of the experience, in viewport heights. More height =
 *  slower, more cinematic scrub. */
export const JOURNEY_SCROLL_VH = 900;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Journey length in px — the paper sections that follow the flight are not
 *  part of it, so progress is measured against the track, not the page. */
export const journeyScrollMax = () =>
  Math.max(1, (JOURNEY_SCROLL_VH / 100) * window.innerHeight - window.innerHeight);

/** Scroll progress through the flight (0→1) for a given scroll offset. */
export const journeyProgress = (scrollY: number) => clamp01(scrollY / journeyScrollMax());

/** Where the floating clock drops its ripples — as SCREEN fractions so it's easy
 *  to place under the watch: `sx` 0→1 left→right (0.5 = centre), `sy` 0→1
 *  bottom→top. A ripple is dropped each time the clock reaches the bottom of its
 *  float. */
export const WATCH_RIPPLE = { sx: 0.5, sy: 0.185 };

export interface NarrativeBeat {
  id: string;
  /** kicker / eyebrow */
  kicker: string;
  /** title lines — joined and wrapped by the text engine */
  title: string[];
  /** scroll window (0→1) where this beat is shown */
  range: { start: number; end: number };
  /** optional CTA label shown at the bottom of this beat (e.g. the last scene) */
  cta?: { label: string; href: string };
}

/**
 * The storyline beats — one per biome, telling Mohamad's story as a designer
 * (the considered work → campaigns & packaging → websites → working together).
 * Eyebrow + title only, rendered in a sticky container that reveals each beat
 * word-by-word on scroll.
 */
export const BEATS: NarrativeBeat[] = [
  {
    id: "aurelian",
    kicker: "Mohamad Saad · Designer",
    title: ["Design, Made", "To Last"],
    range: { start: 0.0, end: 0.18 },
  },
  {
    id: "ember",
    kicker: "Campaigns & Packaging",
    title: ["Made To Be", "Picked Up"],
    range: { start: 0.3, end: 0.45 },
  },
  {
    id: "nocturne",
    kicker: "Websites",
    title: ["Built To Be", "Lived In"],
    range: { start: 0.55, end: 0.7 },
  },
  {
    id: "linen",
    kicker: "Working Together",
    title: ["Quietly", "Considered"],
    range: { start: 0.82, end: 1.0 },
    cta: { label: "See the work", href: "/work" },
  },
];

/** Header chapter labels — the four beats, mapped to `BIOME_CENTERS`. */
export const NAV_LABELS = ["Intro", "Campaigns", "Websites", "Together"];
