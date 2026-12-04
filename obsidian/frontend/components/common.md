---
tags: [frontend, stable]
updated: 2026-05-21
---

# Catalog — Common Components

Files in `src/components/common/` — shared infrastructure that may depend on
providers. Conventions: [[component-conventions]].

## Cookie — `Cookie/`

Self-contained cookie consent system — a bottom-right **banner** plus a full
category **preferences modal**. No third-party library (the old
`react-cookie-consent` dependency was removed). Lives in `src/components/common/Cookie/`.

| File | Role |
|------|------|
| `Cookie.tsx` | Mount component — hydrates the store, renders banner + modal |
| `LazyCookie.tsx` | `next/dynamic` `ssr:false` wrapper — keeps cookie JS out of first-load |
| `CookieBanner.tsx` | Bottom-right consent banner |
| `CookiePreferencesModal.tsx` | Category preferences dialog with per-category toggles |
| `CookieButton.tsx` | Local button primitive — `primary` / `secondary` variants |
| `cookieStore.ts` | Zustand store + `localStorage` persistence |
| `index.ts` | Barrel exports — `Cookie`, `LazyCookie`, `useCookieStore`, `CookieConsent` |

**Mounting** — the root layout renders `<LazyCookie />` inside `ScrollLayout`:
```tsx
import { LazyCookie } from "@/components/common/Cookie";
```

**State** — `useCookieStore` (Zustand). `consent` is `null` until the user decides;
the banner shows only after hydration confirms `consent === null`. Persisted to
`localStorage` under key `cookie-consent-v1`. Three categories: `necessary`
(always on), `analytics`, `marketing`.

**Styling & motion** — ported to the project stack: Tailwind v4 with the
`background` / `foreground` design tokens (dark-mode adaptive, no hardcoded hex),
and `@react-spring/web` for all motion — `useTransition` drives the banner and
modal mount/unmount, `useSpring` drives the toggle knob. No CSS transitions.
The modal locks scroll through the Lenis [[smooth-scroll|scroll store]]
(`useScroll.stop()`), not `body` overflow.

> [!note] `#todo`
> The privacy-policy link points to `/privacy-policy` — that route does not exist
> yet. Placeholder consent copy should be reviewed before launch.

## Grid — adaptive scaling (`grid/`)

The **adaptive scaling grid** keeps a rem-based layout proportional across every
viewport by scaling the root (`<html>`) font-size. Design in `rem` once, and the
whole UI scales as one unit. Lives in `src/components/common/grid/`.

| File | Role |
|------|------|
| `grid.config.ts` | Breakpoints + `FONT_BASE` — the single source of truth for the grid |
| `adaptive-grid.tsx` | `<AdaptiveGrid>` client component — drives the scale-up, renders `null` |
| `index.ts` | Barrel exports — `AdaptiveGrid`, `GRID_BREAKPOINTS`, … |

**How it works** — two halves cover the whole viewport range:

- **Scale down** (viewport ≤ 1920px) — `vw`-based `html { font-size }` media
  queries in `globals.css`. At each breakpoint's design base width the root
  font-size resolves to 16px; between breakpoints it tracks the viewport.
- **Scale up** (viewport > 1920px) — the `<AdaptiveGrid>` component sets an
  inline `html` font-size at runtime via [[hooks|`useAdaptiveGrid`]], so the
  design keeps growing (damped by `coef`) on large displays.

The `globals.css` media queries and `grid.config.ts` describe the same
breakpoints — **keep them in sync** (formula: `font-size = 16 * 100 / baseWidth vw`).

**Mounting** — the root layout renders `<AdaptiveGrid />` inside `ScrollLayout`:
```tsx
import { AdaptiveGrid } from "@/components/common/grid";
```
Mount it once. Props: `baseWidth` (defaults to the largest breakpoint) and
`coef` (0–1 scale-up damping, default `0.6666`).

> [!note]
> This replaced a `styled-components`-based scaling system that was dropped into
> `common/` — see [[decisions-log]] ADR-0008. `styled-components` is **not** a
> project dependency; the scale-down CSS lives in `globals.css` per [[design-system]].

## LetterReveal — `letter-reveal.tsx`

The site's heading entrance: letter by letter, each glyph fading in out of a
blur. Opacity and focus only, so nothing moves. It is a preset over
`spring-text-engine` ([[text-engine]]), not a text animation of its own.

| Prop | Role |
|------|------|
| `runs` | One line of `TextRun`s. Italic runs become italic spans; line breaks are the caller's, one component per line |
| `delay` | ms before the first letter. Offset lines by `letterCount(previous lines) × LETTER_REVEAL.stagger` so the run carries across the breaks |
| `ready` | Holds the entrance (the hero waits for the preloader). Until then it renders an invisible copy, so the box keeps its size |
| `direction` | `forward` (first to last), `backward` (last to first: a line set from the right edge) or `centre` (from the middle out to both ends) |
| `stagger` | ms between letters; the preset's 24 by default |
| `still` | Draw as plain, arrived text with no entrance (a swap's resting copy) |
| `wrap` | `{ gap }`, running text that wraps to its box. The words go through the engine's wrapping row, `gap` em apart (the face's own space). No mid-word face changes |
| `rootMargin` | When it counts as in view. Defaults to −15% from the bottom; `0px` for text pinned near the bottom edge |
| `className` | Extra classes on the line |

`LETTER_REVEAL` sets the timing:
- `stagger` 24 ms between letters.
- `duration` 1300 ms per letter on `easeOutExpo`: legible almost at once, then
  a long, slow settle into focus.
- `blur` starts at 0.28 em.
- `rootMargin` −15% from the bottom.

It plays `once`, when the line is in view.

The engine makes every span a word and splits text on spaces, so a mid-word
change of face (the italic capitals) would break a word apart. Every space is
therefore passed as a no-break space, and the container is `block!
whitespace-nowrap` instead of the engine's flex row. The words then sit as text:
kerned by the face, aligned by the parent's `text-align`, and never broken at a
change of face.

How the directions work:
- **Backward** uses the engine's own arithmetic, `delayIn + index × stagger`.
  The start moves to the far end and the stagger goes negative.
- **Centre** splits the runs at the middle letter into two inline engines: the
  left half runs backward and the right half forward, from the same start.
  The halves' crawler copies are off, and one `sr-only` copy of the whole line
  stands in. Spaces count as letters (they are no-break spaces), so
  `letterCount` includes them.

Used by every display heading: the hero headline (`hero-headline.tsx`), the
collections heading, the featured "Lumina." title, and the six philosophy rows
(`HEADING_DELAY`, 160 ms apart in reading order).

## TextSwap / FadeSwap — `text-swap.tsx`

Copy that hands over to other copy in place.

- **`TextSwap({ versions, active, first?, wrap?, stagger? })`** — versions are
  `TextRun[][]` (lines of runs).
  - The outgoing copy dissolves whole into the letters' blur over
    `TEXT_SWAP_TIMING.exit` (420 ms).
  - The incoming copy remounts and resolves letter by letter (`LetterReveal`)
    from `enterAfter` (160 ms), so its `once` entrance replays in either
    direction.
  - `first` gives the first version its own entrance (`ready`, `delay`).
    Without it, the first version is simply there.
  - Used by the hero's frame 3 (headline and standfirst) and the featured
    piece's name.
- **`FadeSwap({ items, active })`** — for small type and mixed content (a
  price, a list with separators). Every version stays mounted and cross-fades
  through the same blur, so the swap just reverses.

Both stack every version in one grid cell, so the box is the largest of them
and nothing around it shifts. Inactive versions are invisible stand-ins with
`aria-hidden`.

## ReducedMotion — `reduced-motion.tsx`

`<ReducedMotion>` — a client leaf that calls react-spring's `useReducedMotion()`.
It watches the `prefers-reduced-motion` media query and toggles react-spring's
global `skipAnimation`, so every spring — and `spring-text-engine` — jumps to its
end state instead of animating. Renders `null`; mounted once in the root layout.
See [[animation-system]] and [[seo-metadata]].

## Skeleton loaders

Three skeleton components for `loading` states of async-data components — every
async component must mirror its final layout with one of these
(see [[component-conventions]]).

| Component | File | For |
|-----------|------|-----|
| `<SkeletonImage>` | `skeleton-image.tsx` | image placeholders |
| `<SkeletonLoader>` | `skeleton-loader.tsx` | generic block placeholders |
| `<SkeletonVideo>` | `skeleton-video.tsx` | video placeholders |

> [!note]
> `components/ui/` (design-system primitives) does not exist yet — create it when
> the first primitive is added. See [[folder-structure]].

## Related

[[component-conventions]] · [[components/animation-springs]]
