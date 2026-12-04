---
tags: [meta, performance]
---

# Optimization history

What the optimization pipeline (`getlayers-pipeline/optimization-pipeline`,
source record `obsidian/Projects/lumi-re.md` there) measured and changed in
this project, and what must not be undone. Last updated 2026-10-30 (pass 1,
in progress).

## Current state

**In production since 2026-10-30:** `main` fast-forwarded to pass 1 (`361d5da`)
and pushed at the owner's request; the Vercel production deploy started on
`361d5da` (earlier production deploys of this repo were BLOCKED).

Hosted on `opt-lumi-re.vercel.app` (the same code), 5 runs, 2026-10-30:

| | desktop | mobile |
|---|---|---|
| Performance (lab, people) | 98 (90–98) | 85–87 (82–90 across records) — owner's exception, D-074 |
| Robot form (crawlers) | 100 | 99–100 |
| A11y / BP / SEO | 100 / 100 / 100 | 100 / 100 / 100 |
| LCP / TBT | 0.49 s / 14–42 ms | 2.15 s / 403–444 ms |

Scroll test: desktop **smooth** (no frame > 50 ms; second visit ideal); phone
**smooth**, with one 59–68 ms frame at the hero's photo swap in the last full
record (before the per-word blur, which took that frame to 58 ms interleaved).
Baseline (`b400957`): PC 92 / mobile 80, A11y 92 / 96, BP 93, SEO 92 on
mobile; scroll janky on both.

## Invariants — do not undo

- **Robot form (D-016).** `src/proxy.ts` rewrites bot UAs on `/` to
  `/robot-view`, which renders `<HomeView robot />`: no preloader, both scenes
  as their posters, `letter-reveal` through `RobotText`, no consent banner.
  `useHasLoaded()` (`stores/preload-store.ts`) is the store's flag **or** the
  robot form, so every entrance gated on the preloader is at rest in the
  served HTML. Read every "has the preloader lifted" through it. Never read
  `headers()` in a page or view: `/` must stay static.
- **The consent banner skips the robot form after mount** (`cookie.tsx`,
  reading the served `x-robot-view` meta). An early return in `LazyCookie`
  rendered differently on server and client: React #418 on the robot form.
- **The preloader waits for the hero's own rendered images** (`[data-preload]`
  on the hero section; visible `<img>`s only; 6 s cap), never raw files. It
  used to `new Image()` 12 PNG masters, 1.1–2.6 MB each (~19 MB), which the
  page then downloaded again as `next/image` variants: a ~10 s curtain on a
  4× phone.
- **The studio EXR decodes in a worker** (`lib/scene/pendant/exr-decode.worker.ts`,
  applied in `studio-hdri.ts` exactly as `EXRLoader`'s own load does; the main
  thread is only the fallback). On a 4× phone the parse was 533 ms of a
  703 ms task in the hero's entrance; now the busiest task is 238 ms. The
  pendant renders identically (pixel diff 0.01/255).
- **Gem dispersion is one trace, split at the exit facet** (`gem-material.ts`,
  `DISPERSION == 2`). The full split traced the stone three times (once per
  colour). The pendant's halo of ~30 diamonds then held the hero at 26–36 fps
  on an M1 Pro. Split at the exit, the still differs by 0.66/255 (0.03 % of
  pixels over 24). Mode 1 is kept in the shader for reference; switching back
  needs a measured reason.
- **The rings build in idle, in steps** (`views/home/featured/featured-rings.tsx`,
  `RingsScene.create`): 4 s after the curtain, in `requestIdleCallback` (the
  150 % observer is the fallback), and WebGL context → PMREM studio → each
  ring in its own task. Built from the observer, the constructor (context +
  studio) ran as one 88–100 ms task mid-scroll in collections, 3/3 on a 4×
  phone.
- **Featured dots are 24 px buttons, edge to edge** (owner, 2026-10-30): the
  6 px marks unchanged, 24 px apart, held on their line by `margin-block: -9px`
  on the row. At 10 px apart they failed `target-size` (A11y 96).
- **The hero's text swap blurs per word, not per letter** (owner,
  2026-10-30): `LetterReveal wordBlur` (`WordBlur` in `letter-reveal.tsx`),
  switched on by `TextSwap` for swaps only. The first entrance after the
  curtain is still per letter. The letters keep their own fade; one filter per
  word follows their curve from the word's middle letter and is cleared once
  sharp, so settled frames are identical. Interleaved phone probe at the swap,
  3/3: worst frame 67–100 → 58 ms, frames over 40 ms 4–5 → 1–3.
- **Desktop draw gate 12 ms** (`lib/scene/device.ts`): 60 fps on a 120 Hz
  screen, every frame at 60 Hz (the ticker skips while `gap <= frameGapMs`).
  With the split above, the idle hero went 26–36 → 121 fps (fresh browser,
  3/3). **Phones have no cap** (`frameGapMs: 0`): `1000/30` drew 24 fps at
  120 Hz and 20 at 60 Hz.
- **Scroll stages read no layout per frame** (`lib/animation/doc-box.ts`):
  `HeroMotion`, `FeaturedMotion` and `PhilosophyStage` read a cached document
  box (re-measured when the element, the document or the window resizes).
  `getBoundingClientRect()` per ticker frame forced a whole-page layout: 44 ms
  of a 227 ms scroll frame on a 4× phone. Not for sticky elements.
- **`RingsScene.load` yields after each ring.** Five rings' gem materials and
  BVHs in one task were ~200 ms, mid-scroll in the collections block.
- **`WarmBelowFold`** (`components/common/warm-below-fold.tsx`): 2.5 s after
  the curtain, the page's own lazy `<img>`s go eager and `decode()`, one per
  idle period. Lazy, a collection photo decoded in the frame that revealed it:
  a 167 ms frame (3/3 phone runs).
- **`sizes` on the pendant posters** (`30vw`; compact
  `(max-width: 767px) 802px, 913px`) **and on the wordmarks**. Without them
  phones fetched 2560 w variants: the poster is the phone's LCP image, and the
  ~150 px wordmark came in at 2560 w.
- **Fonts are WOFF2** (`src/app/fonts/`, fontTools, no subsetting): 535 →
  190 KB, ahead of the LCP image. TTF masters: `assets-source/fonts/`.
- **The philosophy plate is pre-stretched per frame shape**
  (`backdrop-frame.jpg` 0.81 for ≥ 1024 px, `backdrop-frame-412.jpg` 0.2847 (the frame at 412 px; the audit allows ~2 px)
  below; a `<picture>` via `getImageProps`). `object-fit: fill` drew the 1.8
  master into those frames, and Lighthouse failed the distortion. Same pixels.
  Master: `assets-source/philosophy/backdrop.jpg`.
- **Footer accessibility**: the dim text role is white at 50 % (40 % was
  3.65:1 on black), and links are 24 px rows with the list gap folded in
  (`target-size`).
- **Links to unbuilt pages are `#`**: Next prefetched them, and the 404s cost
  Best Practices. The canonical falls back to Vercel's production domain
  (D-019), and an origin-sync script fixes it on any other host.

## Owner decisions

- 2026-10-30: added to the pipeline before it is published (pipeline D-073).
  Standard bar.
- 2026-10-30: featured dots — "Space dots 24 px apart" (chosen over making them
  decorative or keeping A11y 96).

## History by pass

### Pass 1 — 2026-10-30, branch `optimize/pass-1` (in progress)

| change | blamed by | before → after |
|---|---|---|
| robot form | no robot path | robot mobile 80 → 93 (with the next two rows) |
| preloader on rendered images | 19 MB of masters behind a ~10 s curtain | — |
| EXR in a worker | profile: 533 ms parse | busiest task 703 → 238 ms; mobile TBT 898 → 341 ms |
| `sizes` on posters + wordmarks | LCP image fetched at 2560 w | robot mobile LCP 5.4 → 3.2 s |
| WOFF2 fonts | 4 high-priority TTFs ahead of LCP | 535 → 190 KB |
| philosophy plate per frame shape | BP image-aspect-ratio | BP passes, same pixels |
| footer contrast + targets | A11y | items pass |
| doc-box scroll stages | profile: 44 ms forced layout per frame | *closing record* |
| rings build split, below-fold warm-up | scroll test freezes 225 / 167 ms 3/3 | *closing record* |
| gem dispersion split + desktop gate + no phone cap | fresh-browser rAF: canvas = the whole cost | idle hero 26–36 → 121 fps |
| after the rows above (local check, load 9–15) | — | scroll PC janky → smooth (warm ideal), mobile janky → smooth (freezes 225/167 → 100/76 ms) |
| rings build in idle + split | the 100 ms freeze: the rings constructor (context + PMREM) mid-scroll | *closing record* |
| featured dots 24 px (owner) | A11y target-size | 96 → (closing record) |

## Tried and reverted / didn't help

- Dispersion off on the emerald only: barely faster. The diamonds dominate.
- DPR 2 → 1.5 on desktop: helped, but 4.3 % of the pendant's pixels changed
  (softer facets). Not needed after the split + gate, so DPR stays 2.

## Open items / leads

- Mobile TBT (~340 ms locally, under heavy machine load): React hydration +
  the pendant build. Re-read on the hosted record.

## How to measure

From `getlayers-pipeline/optimization-pipeline/`, Node ≥ 20.19:

```sh
node tools/measure.mjs lumi-re --video
node tools/deploy.mjs lumi-re && node tools/measure.mjs lumi-re --hosted --psi
node tools/measure.mjs lumi-re --hosted --as-bot --only lighthouse
node tools/profile.mjs lumi-re --scroll-to ".collections"   # names a mid-scroll task
```

GPU questions: one **fresh browser per variant**, interleaved. Only the first
page in a browser is cold.
