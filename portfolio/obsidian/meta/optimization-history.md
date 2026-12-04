---
tags: [meta, optimization]
updated: 2026-10-06
---

# Optimization history — AI Studio (Superconscious)

What the performance/SEO optimization pipeline changed in this project, why,
and what must not be undone. Maintained by the optimization pipeline
(`getlayers-pipeline/optimization-pipeline`); the full chronological record with
every measurement is its `obsidian/Projects/ai-studio.md`, raw runs in
`runs/ai-studio/`. Per-change prose is in [[changelog]] (entries from
2026-10-03 and 2026-10-05); design ADRs in [[decisions-log]]. D-numbers are the
pipeline's decisions log. Last updated 2026-10-06.

## Current state

- **Live:** https://getlayers-ai-studio-guyoibjkdskajfhbln.vercel.app (Vercel
  project `ai-studio`, deploys `main`). Status: **optimized with the owner's
  scroll exception** (D-032, 2026-10-06 — "mark them all optimized, I'll review
  manually"); before that `blocked` on scroll.
- **Lighthouse, production** (D-029 sweep, 2026-10-04, 3 runs): people desktop
  98 / mobile 94, A11y/BP/SEO 100; robot desktop 100 across, mobile 98/100/100/100.
  D-031 verification (2026-10-05): people 99 / 94, A11y/BP/SEO 100.
- **Scroll, production** (D-031 sweep, 2026-10-06, 3 runs): desktop **smooth**
  (1.11 %, max 42.2 ms), mobile **janky** (5.85 %, max 125.4 ms). Short of the
  ideal bar — see Open items.
- Last optimization commit on `main`: `bd5c069`.

## Invariants — do not undo

- **Fonts are self-hosted Latin WOFF2 subsets** of Zen Kaku Gothic New
  (`src/app/fonts/ZenKakuGothicNew-{Regular,Medium,Bold}.woff2`, ~13 KB each,
  `next/font/local`). `next/font/google` with this CJK family emitted ~240
  unicode-range slices (2.8 MB) per visit; robot mobile LCP 15.8 → 2.2 s,
  people mobile 69 → 83.
- **Grid tiles use the optimizer's WebP as `background-image`**
  (`getImageProps` w=1080), not raw PNGs and **not `<Image fill>`** — page
  11.4 → 0.8 MB. `<Image fill>` inside the rounded 3D-transformed tiles took
  phone scroll from 2 % to 50 % dropped frames. Tile files were renamed: a
  `%20` in a `next/image` src is encoded twice → 404.
- **The hero LCP image is `preload()`ed from the server view**
  (`src/views/home.tsx`, `getImageProps` candidates + `fetchPriority: "high"`)
  because the stage that renders it mounts client-only. People mobile 83 → 95,
  LCP 4.5 → 2.8 s; PC 98 → 100.
- **R3F scenes are lazy chunks mounted one per 160 ms** —
  `src/components/3d/lazy.tsx`. three/fiber/drei were in the main chunk.
- **Gated canvases are prewarmed** — `src/components/3d/prewarm.tsx` compiles and
  draws one hidden frame per gated canvas at mount (they compiled on their flag
  flip, mid-scroll).
- **Scene flags are read at the leaf** — `src/hooks/use-scene-visibility.ts`
  (zustand); only the canvas/video that needs a flag reads it. When
  `HeroCard`/`SphereCard`/`Portfolio` read it, a flip re-rendered every
  per-letter binding (176 ms React freezes).
- **The hero gradient's buffer is held at full card size and stretched**
  (`src/components/3d/hero-gradient.tsx`, normalised shader — same picture). It
  used to follow the scroll-scrubbed card size: a resize every frame (102 ms at
  y=746; R3F `setSize` 227–235 ms).
- **The star-masked black panel is sized just to cover the star** (was 300vw ×
  300vh, rasterised on first open). No `will-change` on it (measured 225 ms).
- **Desktop 60 fps draw cap for aurora, sphere, star** — `src/components/3d/frame-cap.tsx`
  (`FrameCap`, priority-1 `useFrame`, draws at most every 12.5 ms on desktop,
  every tick on phones; mounted in `flame-background.tsx`, `particle-sphere.tsx`,
  `target-star.tsx`). Scene uniforms are clock-based, so speed is unchanged.
  Desktop warm worst 67–126 → 51–68 ms, phone warm 1.38 → 0.95 %.
- **Loader overlay at opacity 0.999, not 1** — `src/views/home/intro-loader.tsx`:
  an opaque overlay lets Chrome skip rasterising the stage under it, which then
  costs 175 ms at the lift (→ 75 ms).
- **Loops are gated on `useMotionOff()`** — `intro-loader.tsx` (known on the
  first render, not in an effect) and `marquee.tsx`. The live site hung under
  reduced motion.
- **Header/first-screen fades are drawn as a mask** (`src/utils/animation/fade-mask.ts`,
  used in `site-header.tsx`) — opacity stays 1, `none` at rest. axe sampled the
  header CTA mid-fade (#0e0e0e); people A11y 96 → 100, axe-sweep 6/1 → 0/0.
- **Robot form (D-016)** — `src/proxy.ts` → robot route rendering
  `src/views/robot-home.tsx` (`RobotHome`: hero card at rest with an 11 KB
  gradient still, stone image, headline, plus the marquee/Catalist/sphere/
  portfolio/CTA copy as sections) and `src/views/home/robot-release.tsx`
  (sets the loader store; header immediate). The served people HTML held only
  header + loader before. Same copy, no motion — never different content.
- **Bot list includes AI crawlers** (`src/utils/bot-ua.ts`, `86653e9`); **no
  `src/app/loading.tsx`** (`cbcd67e`); consent banner server-rendered
  (`src/components/common/Cookie/consent-flag.ts`); `/privacy-policy` exists
  (BP 96 → 100); D-019 origin in `src/env.ts`/`site.ts`; `CONTACT_ENDPOINT`
  empty → unset (`71e6198`, an empty value used to fail the build).

## Owner decisions that bind this project

- D-016 (2026-09-29) — robots get a static page, same content.
- D-017 (2026-09-29) — A11y/BP/SEO 100.
- D-018 / D-027 — pass branches pushed, merged to `main` when a pass closes.
- D-021 / D-022 (2026-09-30) — ai-studio deploys under its plain repo name;
  first of the nine `ready` projects to get pass 1.
- D-026 (2026-10-01) — keep it beautiful/immersive; no mobile 3D cut without
  asking.
- D-028 (2026-10-02) — mobile ≥ 90; people-run A11y must be 100 (mid-fade
  sampling is a defect).
- D-029 (2026-10-03) — ≥ 90 perf, 100 elsewhere, on production (met).
- D-031 (2026-10-05) — scroll ideal both devices (not reached).
- **D-032 (2026-10-06) — marked optimized with `--accept-scroll`**; the owner
  decides by hand whether it needs more work.

## History by pass

**Pass 1 — 2026-09-30, commit `ffdf831`.** Baseline hosted: PC 70 / mobile 64
(LCP 24.4 s), BP 96; robot 69/64; scroll PC janky (117–126 ms at the loader
lift), mobile smooth; live site hung under reduced motion.
- Font subsets → robot 85/75 → 100/99; people mobile 69 → 83.
- Grid tiles via optimizer WebP → page 11.4 → 0.8 MB.
- Loops on `useMotionOff()` → reduced motion responsive.
- Robot form → robot 100 across both devices.
- Banner SSR, `/privacy-policy`, origin, `math.ts` → BP 96 → 100.
- Lazy R3F scenes → people PC 70 → 98 (with fonts).
- Hero image `preload()` → mobile 83 → 95, PC 98 → 100.
- Scene flags in a store → PC frame unchanged (kept as the right shape).
- Loader at 0.999 → lift raster 175 → 75 ms.
- Hosted after: PC 99 / mobile 96, A11y 96 (mid-fade sampling), robot 100;
  PSI mobile 98. Scroll PC janky (108–166 ms at the lift), mobile smooth.
  Status `blocked`.

**Follow-ups:** `71e6198` (2026-10-01, CONTACT_ENDPOINT), `86653e9`
(2026-10-02, AI crawlers), `cbcd67e` (2026-10-03, empty `loading.tsx`).

**D-028 A11y — 2026-10-03, commit `d134b4f`.** Header fade → mask. Hosted
after: PC 98 / mobile 94, A11y 100 (was 96), robot 100/100, axe-sweep 0.
Scroll desktop janky (199–241 ms React render 5/5 at "Prompts that think
ahead").

**D-028 scroll wave — 2026-10-03, commit `d39010d`.** Gradient buffer fixed
size, flags at the leaf, `Prewarm`, smaller black panel. Local: PC cold worst
159 → 51 ms, dropped 5.2 → 1.8 % (janky → smooth); phone 59 → 43 ms. Hosted:
PC 99 / mobile 94; scroll cold ideal both, warm smooth (PC 1.77 %). Still
`blocked` on the warm pass.

**D-029 production sweep — 2026-10-04:** 98 / 94, robot 100 / 98.

**D-031 round — 2026-10-05, commit `bd5c069`.** Desktop 60 fps `FrameCap`.
Verification prod vs branch: desktop smooth 1.84 % (58 ms) → smooth 2.24 %
(max 42 ms); mobile smooth 2.4 → 1.61 %; Lighthouse 99/94.
**Production scroll sweep 2026-10-06:** desktop smooth 1.11 %, mobile janky
5.85 %. **D-032:** optimized with the owner's scroll exception.

## Tried and reverted / didn't help

- `<Image fill>` inside each grid tile — phone scroll 2 % → 50 % dropped.
- Re-encoding the portfolio clips (2900 px, 2.7 Mbps) at 1920 — came out
  *larger*; restored.
- `will-change` on the star panel (225 ms frame) and on the aurora wrapper.
- `KeepWarm` — one draw a second to keep paused canvases warm: `MakeCurrent`
  stalls unchanged (95/37 vs 108/41 ms).
- The 200 ms debounce on the gradient resize didn't stop the per-frame resize.

## Open items / leads

- **Scroll is short of ideal** (production 2026-10-06: desktop smooth, mobile
  janky 5.85 %, max 125 ms). The remaining frames are at "Prompts that think
  ahead" and the aurora/portfolio start (y≈3700): a 60–92 ms no-script frame,
  and the GPU process in `GLContextEGL::MakeCurrent` (56–140 ms) when a paused
  canvas resumes. **Lead:** four WebGL contexts on one page — share one
  renderer across the stage (one context, scissored views).
- The `pravatar.cc` avatars are third-party by design.
- Unconfirmed earlier lead: the ~100–140 ms React commit at the loader's
  `onRest` (`setRevealed` + `setPhase("done")`) — largely superseded by the
  D-028 scroll wave; re-profile if the lift frame returns.

## How to measure

Run from `getlayers-pipeline/optimization-pipeline`:

```sh
node tools/measure.mjs ai-studio --hosted --runs 5   # Lighthouse + scroll, PC + mobile
node tools/measure.mjs ai-studio --hosted --as-bot   # robot form
node tools/axe-sweep.mjs <url> --device both         # header fade sampling
node tools/profile.mjs ai-studio --scroll-to <px>    # the stage's flag flips (y≈730, ≈3610)
node tools/fps-probe.mjs <url> --desktop             # the FrameCap
node tools/check-motion.mjs ai-studio --url <url>    # reduced motion must not hang
```

Scroll records taken at machine load > ~10–15 are not readable (both arms
janky) — measure in a quiet window, interleaved against production.
