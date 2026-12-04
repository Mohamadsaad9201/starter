---
tags: [frontend, stable]
updated: 2026-05-21
---

# Catalog — Hooks

Custom hooks in `src/hooks/`, grouped by domain.

## `hooks/animation/` — `#do-not-modify`

The hooks powering the [[animation-system]]. Consume them through the spring
components — don't call them directly unless extending the engine.

| Hook | File | Role |
|------|------|------|
| `useInViewRef` | `use-in-view-ref.ts` | IntersectionObserver ref for viewport detection |
| `useDynamicInView` | `use-dynamic-in-view.ts` | in-view detection with dynamic targets |
| `useLoopInView` | `use-loop-in-view.ts` | in-view tied to a render loop |
| `useProgressTrigger` | `use-progress-trigger.ts` | scroll → 0–1 progress (powers `<SpringTrigger>` / `<ProgressTrigger>`); returns `progress` as a `RefObject<number>` — read `.current` |
| `useSpringTrigger` | `use-spring-trigger.ts` | scroll-driven spring logic |
| `useLoop` | `use-render-loop.ts` | subscribes a callback to the shared rAF ticker (`src/lib/animation/ticker.ts`) |
| `useResizeLoop` | `user-resize-loop.ts` | runs a callback when window width changes (via `useLoop`) |

## `hooks/smooth-scroll/`

| Hook | File | Role |
|------|------|------|
| `useScroll` | `use-scroll.ts` | Zustand store for Lenis + scroll state — see [[smooth-scroll]] |

## `hooks/` (root)

| Hook | File | Role |
|------|------|------|
| `useWindowWidth` / `useWindowHeight` / `useWindowSize` | `use-window-size.ts` | SSR-safe window dimensions — all three share **one** debounced (300 ms) `resize` listener via a `useSyncExternalStore` store |
| `useScrollProgress(ref, { measureParent? })` | `use-scroll-progress.ts` | `SpringValue` of where an element is in the viewport: 1 as its top enters at the bottom, 0 centred, −1 as its bottom leaves at the top (clamped). Pushed with `set` on the shared ticker, only while the element is within 25% of the viewport (IntersectionObserver), and held at 0 under reduced motion. `measureParent` measures the parent instead — for a layer that itself moves with the value. Drives the collections parallax and the hero's frame-3 exit parallax. |
| `useAdaptiveGrid` | `use-adaptive-grid.ts` | Scales the root `<html>` font-size up while the viewport exceeds `baseWidth` — powers `<AdaptiveGrid>`, see [[components/common]] |

> [!note] Shared render loop
> Loop-based hooks (`useLoop`, `useResizeLoop`, `useLoopInView`, the trigger
> hooks) all subscribe to the single app-wide ticker in `src/lib/animation/ticker.ts`
> rather than each starting their own `requestAnimationFrame`. See
> [[animation-system]]. The ticker is **not** `#do-not-modify`.

## View-local hooks

Hooks that belong to one view live beside it, not in `src/hooks/`.

| Hook | File | Role |
|------|------|------|
| `useHeroTilt` | `views/home/hero/use-hero-tilt.ts` | Returns `{ x, y }` — `SpringValue`s of the pointer across / up the viewport (−1…1), spring config `HERO_TILT.spring`. **The single source** both frame-1 pieces tilt from: `HeroCluster` turns the card ring (`perspective(--hero-tilt-perspective) rotateX/rotateY` about `50% var(--ring-top)`, `none` at rest) and `HeroPendant` feeds `PendantScene.setTilt()` each frame. Both multiply by `HERO_TILT.yaw / pitch` and fade with `TIMELINE.pendantExit`. Mouse/pen only, off when `getSceneBudget().pointerTilt` is false or under reduced motion; leaving the window settles it to 0. **The returned object is memoised and stable for the component's life.** `HeroPendant` builds its scene in an effect keyed on it; a fresh `{ x, y }` per render rebuilt the whole pendant on every hero re-render. |
| `usePhotoScene` | `views/home/hero/hero-text-swap.tsx` | `true` from `TEXT_SWAP.toPhoto` (0.8) on the way down, `false` again only below `TEXT_SWAP.toRest` (0.74) on the way up. Hysteresis keeps a reader resting on the boundary from setting the copy flickering. It reads hero progress on the shared ticker and only sets state on a crossing. Called once in `HeroStage` and passed to the headline and the standfirst, so both change on the same frame. The handover itself is the shared `TextSwap`. |
| `useActivePiece` | `views/home/featured/featured-stage.tsx` | The ring in the featured centre slot, as state: `round(strip)` clamped to the five, changing once per crossing of a transition's middle with `PIECE_SWITCH.hysteresis` (0.06) either side. Read on the shared ticker. Drives the left panel's name (`TextSwap`), price and materials (`FadeSwap`) and the photographs' `aria-hidden`. |

## Adding a hook

Place it under `hooks/<domain>/`. Data-fetching logic belongs in hooks, not in
presentational components. Use [[templates/hook-note]] to document it here.

## Related

[[animation-system]] · [[smooth-scroll]] · [[utils]]
