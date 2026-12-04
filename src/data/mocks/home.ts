/**
 * Home page content. Placeholder copy and imagery lifted from the Figma hero —
 * swap for real data when the CMS lands. See obsidian/workflows/new-page.md.
 */

/**
 * A run of text that may be italic. The wordmark, headline and CTA all mix
 * Instrument Serif roman and italic mid-word, so they are modelled as runs
 * rather than plain strings.
 */
export interface TextRun {
  text: string;
  italic?: boolean;
}

export interface NavLink {
  label: string;
  href: string;
}

export interface HeroCard {
  /** 1-based position in the radial cluster, clockwise from 12 o'clock. */
  position: number;
  src: string;
  alt: string;
  /** Object-position for the cover crop. */
  objectPosition?: string;
}

export const navLinks: NavLink[] = [
  { label: "Shop", href: "#collections" },
  { label: "Bridal", href: "#featured" },
  { label: "About", href: "#about" },
  { label: "Visit", href: "#visit" },
];

export const utilityLinks: NavLink[] = [
  { label: "Directions", href: "https://maps.google.com/?q=609+Plaza+Dr,+West+Covina,+CA+91790" },
  { label: "Call us", href: "tel:+16268133900" },
];

/**
 * The wordmark ships as artwork. Figma frames a larger bitmap inside an 79x40
 * box, so the crop travels with it — `crop` is that inner placement, in percent
 * of the box, exactly as the frame specifies it.
 */
/**
 * Frame 3's photograph — the hero card crossfades into it once it covers the
 * screen.
 *
 * This is card 8's file, deliberately: the full 2049x3031 original. The
 * separately supplied `HeroImage.png` is the same shot already cropped to
 * 1440x800, which leaves nothing in reserve once the card grows past a 1440
 * viewport. Cropping is better left to `object-cover` here.
 */
export const FRAME_3_PHOTO = {
  src: "/assets/block-1-hero/card-08.png",
  alt: "Hand resting on a stone, wearing silver and turquoise rings",
  /**
   * Figma frames this at 1440x2130 pulled up by 372, so the hand and stone sit
   * in view rather than the middle of the shot. Anchoring to the top is the
   * closest `object-cover` gets: the hero card is taller than the viewport by
   * the time it covers it, which already lifts the crop. Raise the percentage
   * to slide the photograph down.
   */
  objectPosition: "center 0%",
} as const;

export const WORDMARK = {
  src: "/assets/block-1-hero/logo.png",
  name: "Royale Jewelers",
  tagline: "fine jewelry, West Covina",
  width: 79.07,
  height: 40,
  naturalWidth: 1536,
  naturalHeight: 1024,
  crop: { width: 190.59, height: 251.16, left: -48.82, top: -60.47 },
} as const;

/**
 * Three explicit lines. Figma breaks only after "Jewellery" and lets the rest
 * wrap inside a 350-unit measure — which holds at 1440 and nowhere else. Naming
 * the breaks keeps the same three lines on every width.
 */
export const headline: TextRun[][] = [
  [{ text: "F", italic: true }, { text: "ine jewelry" }],
  [{ text: "for every" }],
  [{ text: "milestone." }],
];

export const tagline = "Engagement rings, diamonds and fine jewelry in West Covina since 2008";

/**
 * Frame 3's copy. When the photograph takes the screen the headline and the
 * standfirst hand over to these — the first screen says what the jewellery is
 * for, this one says how it is made. The same shape as the first: three set
 * lines, an italic capital, a standfirst of about the same length.
 */
export const headlinePhoto: TextRun[][] = [
  [{ text: "C", italic: true }, { text: "hosen with" }],
  [{ text: "care, worn" }],
  [{ text: "forever." }],
];

export const taglinePhoto =
  "Personal service from a family of jewelers who know every piece in the case";

export const heroCta: TextRun[] = [
  { text: "e", italic: true },
  { text: "xplore " },
  { text: "c", italic: true },
  { text: "ollections" },
];

export const scrollLabel = "scroll";

/** Vertical category index on the right edge. */
export const categories: NavLink[] = [
  { label: "Rings", href: "#" },
  { label: "Necklaces", href: "#" },
  { label: "Earrings", href: "#" },
  { label: "Bracelets", href: "#" },
];

/**
 * The eight cards, numbered clockwise from 12 o'clock — the same numbering the
 * brief uses. Card 6 is the one that grows into the full-screen hero; card 8
 * supplies the frame-3 photograph.
 *
 * Alt text is written from the Figma render and should be reviewed by whoever
 * owns the photography.
 *
 * `objectPosition` mirrors the crop Figma applies to each fill: five of the
 * eight anchor to the bottom edge, the rest are centred. Cards 2 and 8 carry a
 * zoomed fill that Figma exports with negative dimensions (its notation for a
 * vertical flip); a plain centred cover reproduces them upright.
 */
export const heroCards: HeroCard[] = [
  {
    position: 1,
    src: "/assets/block-1-hero/card-01.png",
    alt: "Gold ear cuff resting on a linen backdrop",
  },
  {
    position: 2,
    src: "/assets/block-1-hero/card-02.png",
    alt: "Hand wearing a sculpted gold ring",
  },
  {
    position: 3,
    src: "/assets/block-1-hero/card-03.png",
    alt: "Stacked gold rings worn across a hand",
  },
  {
    position: 4,
    src: "/assets/block-1-hero/card-04.png",
    alt: "Hand wearing layered silver rings",
    objectPosition: "center bottom",
  },
  {
    position: 5,
    src: "/assets/block-1-hero/card-05.png",
    alt: "Pearl drop earrings on a linen backdrop",
  },
  {
    position: 6,
    src: "/assets/block-1-hero/card-06.png",
    alt: "Hand wearing a larimar cocktail ring",
    objectPosition: "center bottom",
  },
  {
    position: 7,
    src: "/assets/block-1-hero/card-07.png",
    alt: "Gold sunburst pendant on a linen backdrop",
  },
  {
    position: 8,
    src: "/assets/block-1-hero/card-08.png",
    alt: "Hand wearing a turquoise ring",
  },
];
