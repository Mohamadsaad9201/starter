---
tags: [meta, stable]
updated: 2026-08-14
---

# Known Issues

Divergences found and deliberately left in place. Each entry says what is wrong,
why it was not fixed, and what would break if someone "tidied" it without
reading. Newest first.

---

## The card radius has two sources and only one of them is read

- **Found:** 2026-08-14, in the pre-launch audit of unused code.
- **Status:** Left as is. Nothing renders wrongly today.

**What it is.** `hero.config.ts` carries, above `CARD`:

```
 * Both figures MUST match the tablet block in globals.css: card size and radius
```

`CARD.radius` is `32`, and it is applied inline from `hero-cluster.tsx` —
`borderRadius: designUnit(CARD.radius)` for the satellite cards, and an
interpolated value for the hero card. The sheet's own token for the same
quantity is a full three-tier chain:

```
--raw-radius-card   globals.css 98, redeclared 406 and 600
  → --corner-card   globals.css 152
    → --radius-card globals.css 239 (@theme, would generate `rounded-card`)
```

Nothing reads the end of that chain. (Its sibling `--corner-panel`, added
2026-10-29 for the collections cards, the featured panels and the philosophy
card and photo, *is* read — those
elements use it directly. The collections cards briefly used `--corner-card`
and were moved off it the same day.) `grep -r "rounded-card" src` returns zero,
so Tailwind emits the utility and no element ever asks for it; `--corner-card`'s
only reader is `--radius-card`, and `--raw-radius-card`'s only reader is
`--corner-card`. The chain is dead from the leaf down.

**Why it matters.** The comment states a pairing that the code no longer has.
The two 32s are not bound to each other by anything but that sentence: changing
`--raw-radius-card` — including its two breakpoint redeclarations, which read as
deliberate tuning — moves nothing on screen, and changing `CARD.radius` moves the
cards without touching the token. Whoever edits one next will reasonably believe
the other followed.

**Why it was not fixed.** Found during the pre-launch audit, where the standing
instruction was to change nothing that only saves bytes. Both resolutions are
real work, not tidying:

- point the cards at the token (`borderRadius: "var(--raw-radius-card)"`) and
  delete `CARD.radius`, which puts the radius back under [[design-system]]'s
  tokens-only rule — but the hero card's radius is *interpolated* across the
  scroll, so it cannot simply read a token; or
- delete the token chain and rewrite the comment to say the radius lives in
  `hero.config.ts` — which contradicts ADR-0004's "no raw values, tokens only".

Neither is a five-minute change, and neither should happen the week of a launch.

**If you touch it:** the corners appear at 1440 in the hero at rest and through
the whole cluster animation, and again in the tablet band, so any change needs
checking at 1440 and at 768 — the two widths where `--raw-radius-card` is
redeclared.

## Related

[[design-system]] · [[decisions-log]] · [[animation-system]]
