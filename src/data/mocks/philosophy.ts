// 📖 Docs: obsidian/frontend/components/common.md

import type { TextRun } from "./home";

/**
 * The philosophy block, transcribed from Get Layers — 1443:61.
 *
 * Six serif lines, and in every one of them the roman and the italic are set by
 * hand rather than by a rule: whole words stay upright while a single letter
 * inside them turns. So the lines are stored as runs, not as strings — the run
 * list IS the typography, and flattening it to text would lose the design.
 *
 * `Look At Them.` is the one written the other way round in Figma: the
 * paragraph itself is italic and the upright parts are the exceptions. It comes
 * to the same picture, and it is kept here the way the file has it, including
 * the two spaces that fall inside the italic runs.
 */

export const philosophyLines: Record<string, TextRun[]> = {
  // 1509:333
  jewellery: [
    { text: "E", italic: true },
    { text: "very " },
    { text: "P", italic: true },
    { text: "iece" },
  ],
  // 1536:512
  quite: [
    { text: "S", italic: true },
    { text: "hould " },
    { text: "M", italic: true },
    { text: "ean " },
    { text: "S", italic: true },
    { text: "omething." },
  ],
  // 1536:533
  shapes: [
    { text: "W", italic: true },
    { text: "e " },
    { text: "H", italic: true },
    { text: "elp " },
    { text: "Y", italic: true },
    { text: "ou " },
    { text: "F", italic: true },
    { text: "ind" },
  ],
  // 1544:550
  longer: [
    { text: "T", italic: true },
    { text: "he " },
    { text: "O", italic: true },
    { text: "ne " },
    { text: "Y", italic: true },
    { text: "ou" },
  ],
  // 1544:551
  look: [
    { text: "W", italic: true },
    { text: "ear " },
    { text: "F", italic: true },
    { text: "or " },
    { text: "L", italic: true },
    { text: "ife." },
  ],
  // 1539:545
  keep: [
    { text: "C", italic: true },
    { text: "ome " },
    { text: "S", italic: true },
    { text: "ay " },
    { text: "H", italic: true },
    { text: "ello." },
  ],
};

/**
 * The small Inter Tight runs. The apostrophe is Figma's own, not a straight one.
 *
 * `right` is held as two lines rather than one string: left to the measure it
 * broke after "that", and the line wanted to break after "things". A designed
 * break, so it is stated rather than arrived at — a width tuned to produce it
 * would move the moment the type did. The left note is not stated this way
 * because its own break already falls where the file has it.
 */
export const philosophyNotes = {
  top: ["Some moments deserve", "more than ordinary."],
  left: "real diamonds, honest advice",
  right: ["and service that", "feels like family"],
  bottom: ["pieces chosen to mark the days", "you will want to remember"],
} as const;

export const philosophyCta = "Visit the store";

/**
 * The blurred plate, pre-stretched to the frame it is drawn into (1440 × 1768,
 * 0.81 from 1024 px up; `compactSrc` below) — `object-fit: fill` stretched the 1.8 master the same way, and
 * Lighthouse failed the distorted aspect (BP image-aspect-ratio). Same pixels,
 * 142 KB instead of 581. Master: `assets-source/philosophy/backdrop.jpg`.
 */
export const philosophyBackdrop = {
  src: "/assets/block-4-philosophy/backdrop-frame.jpg",
  /** Below 1024 the frame is 0.27–0.40 wide: this plate is 0.2847 (720 × 2529) — the frame at 412 px, the width Lighthouse and PSI use; the audit allows ~2 px. */
  compactSrc: "/assets/block-4-philosophy/backdrop-frame-412.jpg",
  alt: "",
};

export const philosophyPhoto = {
  src: "/assets/block-4-philosophy/hand-with-ring.png",
  alt: "A hand raised to the lips, two rings on the fingers",
};
