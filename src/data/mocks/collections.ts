// 📖 Docs: obsidian/frontend/components/common.md

import type { TextRun } from "./home";

/**
 * Copy and imagery for the collections block, transcribed from Get Layers —
 * 1443:7 (resting) and 1509:157 (hover).
 *
 * The photographs are the originals pulled out of the file, not the composited
 * frame renders: each card crops its own, so the crop has to stay in CSS where
 * the hover can leave it alone.
 */

export interface CollectionCard {
  /** Two digits, as Figma sets them. */
  index: string;
  /** Split so the first letter can be italic, as the headline runs are. */
  title: TextRun[];
  /**
   * One entry per line. Figma breaks the Earrings note deliberately rather than
   * letting the measure do it, so the lines are given rather than wrapped.
   */
  note: string[];
  /** Figma gives the note a fixed measure, and it is not the same on every card. */
  noteWidth: number;
  href: string;
  image: {
    src: string;
    alt: string;
    /** Figma's fill position, as `object-position`. */
    position: string;
    /**
     * And where to look when the card turns upright on a phone. A 4:5 window on
     * a landscape plate throws most of the width away, so the subject has to be
     * aimed at rather than inherited.
     */
    positionMobile: string;
    /**
     * Zoom past a plain cover fit, where Figma has one. Applied as a transform
     * inside the card's clip, never as a width.
     */
    scale: number;
    /**
     * The phone's own zoom, which exists for a different reason: at 4:3 every
     * one of these plates is wider than the frame, so `cover` fits the height
     * exactly and `object-position` has no vertical travel to give. Zooming
     * makes travel, and `aim` spends it — -1 pushes the picture up, +1 down, 0
     * leaves it centred. Kept off the desktop `scale`, which answers to Figma.
     */
    scaleMobile: number;
    aimMobile: number;
  };
  /** Figma alternates the two widths between the rows. */
  width: "wide" | "narrow";
}

export const collectionsHeading: TextRun[][] = [
  [
    { text: "F", italic: true },
    { text: "our " },
    { text: "C", italic: true },
    { text: "ollections." },
  ],
  [
    { text: "E", italic: true },
    { text: "ndless " },
    { text: "S", italic: true },
    { text: "tories." },
  ],
];

export const collectionsLead =
  "Hand-picked for our West Covina showroom, from everyday gold to once-in-a-lifetime diamonds.";

/** Shared by every card; the runs put the two opening letters in italic. */
export const collectionsCta: TextRun[] = [
  { text: "e", italic: true },
  { text: "xplore " },
  { text: "c", italic: true },
  { text: "ollection" },
];

export const collectionCards: CollectionCard[] = [
  {
    index: "01",
    title: [{ text: "R", italic: true }, { text: "ings." }],
    note: ["Engagement, wedding and fashion."],
    noteWidth: 113,
    href: "#visit",
    image: {
      src: "/assets/block-2-collections/rings.png",
      alt: "A hand at rest, wearing a heavy gold ring",
      position: "50% 100%",
      positionMobile: "13% 50%",
      scale: 1,
      scaleMobile: 1.4,
      aimMobile: 1,
    },
    width: "narrow",
  },
  {
    index: "02",
    title: [{ text: "N", italic: true }, { text: "ecklaces." }],
    note: ["Pendants and chains to treasure."],
    noteWidth: 113,
    href: "#visit",
    image: {
      src: "/assets/block-2-collections/necklaces.png",
      alt: "A fine chain and pendant at the collarbone",
      position: "50% 50%",
      positionMobile: "30% 50%",
      scale: 1,
      scaleMobile: 1.35,
      aimMobile: -1,
    },
    width: "wide",
  },
  {
    index: "03",
    title: [{ text: "E", italic: true }, { text: "arrings." }],
    note: ["Studs, hoops", "and drops."],
    noteWidth: 113,
    href: "#visit",
    image: {
      src: "/assets/block-2-collections/earrings.png",
      alt: "A textured gold earring against loose hair",
      position: "0% 34.4%",
      positionMobile: "0% 50%",
      scale: 1.02,
      scaleMobile: 1,
      aimMobile: 0,
    },
    width: "wide",
  },
  {
    index: "04",
    title: [{ text: "B", italic: true }, { text: "racelets." }],
    note: ["Bangles and tennis styles."],
    noteWidth: 121,
    href: "#visit",
    image: {
      src: "/assets/block-2-collections/bracelets.png",
      alt: "A slim gold bangle at the wrist, under a linen cuff",
      position: "43.8% 97.5%",
      positionMobile: "100% 50%",
      scale: 1.029,
      scaleMobile: 1,
      aimMobile: 0,
    },
    width: "narrow",
  },
];
