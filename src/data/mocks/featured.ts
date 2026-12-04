// 📖 Docs: obsidian/frontend/components/common.md

import type { TextRun } from "./home";

/**
 * The featured piece, transcribed from Get Layers — 1443:53.
 *
 * The left panel shows the piece in the stage's centre slot — its photograph,
 * name, price and materials, changing with the scroll as the rings do. The stage
 * on the right turns through five 3D rings (`assets-source/rings.blend`,
 * exported to `public/models/rings/`), each spinning on its own axis with the
 * scroll.
 */

export interface RingView {
  /** Poster: a Cycles render of the ring in the 3D scene's resting view. */
  src: string;
  alt: string;
  /** The ring itself, for the 3D stage. */
  model: string;
  /**
   * The ring's own lean, in degrees, on top of the shared three-quarter view:
   * `roll` tips it sideways in the picture (positive = anticlockwise), `pitch`
   * shows more (+) or less (-) of its top. Each ring leans its own way so the
   * strip reads as five pieces set down by hand, not one pose five times. The
   * poster is rendered with the same lean.
   */
  pose: { roll: number; pitch: number };
}

/**
 * Every poster is the same 490x530 frame (the slot box's 245:265 at 2x), with
 * the ring's bounding sphere spanning 0.9 of the width and centred — so posters
 * and the 3D rings share one geometry outright.
 */

export const featuredCta = "Book a viewing";
export const featuredScrollCue = "Scroll to explore";

/** One ring's side of the block: the photograph and what is set over it. */
export interface FeaturedPiece {
  name: TextRun[];
  price: string;
  materials: string[];
  photo: { src: string; alt: string };
}

/**
 * The left panel, one entry per ring in `featuredViews`, in the same order —
 * the panel shows the piece the stage has in its centre slot.
 *
 * Each photograph is of the same ring as the 3D model at the same index
 * (`featuredViews[i]`), matched by metal, stone and setting; the originals are
 * in `assets-source/featured-photos/`. Names, prices and materials are
 * placeholder copy.
 */
export const featuredPieces: FeaturedPiece[] = [
  {
    name: [{ text: "T", italic: true }, { text: "rinity." }],
    price: "Price on request",
    materials: ["Rose gold", "Diamonds", "Handmade"],
    photo: {
      src: "/assets/block-3-featured/photo-ring-01.jpg",
      alt: "A rose-gold three-stone ring on a driftwood slab in pale sand",
    },
  },
  {
    name: [{ text: "S", italic: true }, { text: "olace." }],
    price: "Price on request",
    materials: ["Rose gold", "Diamond", "Handmade"],
    photo: {
      src: "/assets/block-3-featured/photo-ring-02.jpg",
      alt: "A rose-gold solitaire with a white-gold head on a sunlit block of limestone",
    },
  },
  {
    name: [{ text: "A", italic: true }, { text: "urum." }],
    price: "Price on request",
    materials: ["Yellow gold", "Diamond", "Handmade"],
    photo: {
      src: "/assets/block-3-featured/photo-ring-03.jpg",
      alt: "A yellow-gold six-claw solitaire on weathered driftwood in warm sand",
    },
  },
  {
    name: [{ text: "V", italic: true }, { text: "erdant." }],
    price: "Price on request",
    materials: ["Yellow gold", "Peridot", "Diamonds"],
    photo: {
      src: "/assets/block-3-featured/photo-ring-04.jpg",
      alt: "A yellow-gold ring with a green peridot, side diamonds and a pavé band on travertine",
    },
  },
  {
    name: [{ text: "T", italic: true }, { text: "idal." }],
    price: "Price on request",
    materials: ["White gold", "Sapphire", "Diamonds"],
    photo: {
      src: "/assets/block-3-featured/photo-ring-05.jpg",
      alt: "A white-gold ring with a teal sapphire between pear-cut diamonds on a sandstone dome",
    },
  },
];

/** In the order the block turns them. */
export const featuredViews: RingView[] = [
  {
    src: "/assets/block-3-featured/ring-01.png",
    alt: "Rose-gold three-stone ring, round diamonds on crossed trellis prongs",
    model: "/models/rings/ring-01.glb",
    pose: { roll: -9, pitch: 4 },
  },
  {
    src: "/assets/block-3-featured/ring-02.png",
    alt: "Rose-gold split-shank solitaire with a white-gold four-prong head",
    model: "/models/rings/ring-02.glb",
    pose: { roll: 11, pitch: -3 },
  },
  {
    src: "/assets/block-3-featured/ring-03.png",
    alt: "Yellow-gold solitaire, a round diamond held by six claws",
    model: "/models/rings/ring-03.glb",
    pose: { roll: -5, pitch: 9 },
  },
  {
    src: "/assets/block-3-featured/ring-04.png",
    alt: "Yellow-gold ring with a round peridot, two side diamonds and a channel of small stones",
    model: "/models/rings/ring-04.glb",
    pose: { roll: 7, pitch: 2 },
  },
  {
    src: "/assets/block-3-featured/ring-05.png",
    alt: "White-gold ring with a teal sapphire between two pear-cut diamonds",
    model: "/models/rings/ring-05.glb",
    pose: { roll: -12, pitch: -4 },
  },
];
