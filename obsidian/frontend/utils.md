---
tags: [frontend, stable]
updated: 2026-05-21
---

# Catalog — Utilities

Pure helper functions in `src/utils/` (no side effects, unless noted).

## `is-bot.ts`

`isBot(): Promise<boolean>` — **server-only**. Reads the `user-agent` header,
returns `true` for crawlers/audit tools. Used to skip heavy animation for bots.
See [[seo-metadata]].

## `scroll-to.ts`

`scrollTo(id?, immediate?)` — programmatic scroll to an element id (string) or a
numeric position. Integrates with the Lenis [[smooth-scroll|scroll store]];
temporarily disables scroll state during the animation. Has `//if lenis` guards so
the Lenis dependency can be stripped if smooth scroll is removed.

## `math.ts`

| Function | Purpose |
|----------|---------|
| `transformRange(value, min, max, newMin, newMax)` | remap a value between ranges (clamped) |
| `lerp(start, end, t)` | linear interpolation |
| `debounce(...)` | debounce helper (used by `useWindowSize`) |

## `lvh.ts`

CSS-string builders for viewport-height units with fallbacks
(`vh` → `lvh` → `calc(var(--vh) …)`): `heightLvh`, `minHeightLvh`, `marginTopLvh`,
`marginBottomLvh`. Solves mobile-browser viewport-height inconsistencies.

## `animation/coords.ts`

Element-coordinate helpers — `getElementCoords`, `getScrollCoordsFromElement` —
used internally by the scroll/animation system. Marked `@ts-nocheck`. `#do-not-modify`

## `seo/generate-page-metadata.ts`

`generateMetadata(props?)` — shared page-`Metadata` builder. `generateViewport()`
— the `Viewport` export (carries `themeColor`). See [[seo-metadata]].

## `seo/structured-data.ts`

`getSiteStructuredData()` — builds the `Organization` + `WebSite` JSON-LD graph
rendered by the root layout. See [[seo-metadata]].

## Scene — `src/lib/scene/` (client, side effects)

Not pure utilities — they own WebGL resources — but catalogued here because the
[[optimize-3d-scene]] workflow points here. ADR: [[decisions-log]] ADR-0020.

| Module | What it does |
|--------|--------------|
| `device.ts` | `getSceneBudget()` → `SceneBudget` (DPR cap 2 / 1.5, frame gap 0 / 33 ms, emerald bounces 4 / 3 — kept low so its facets stay broad — diamond bounces 5 / 3, `gemDispersion`, `gemCubeSize` 512 / 256 — the HDRI cube the stones sample — pointer tilt on/off) for the `desktop` / `mobile` tier — the only place that defines "mobile". Plus `isLikelyBot()`, `supportsWebGL2()`, `prefersReducedMotion()`. |
| `pendant-ready.ts` | One-shot promise: `markPendantReady()` / `whenPendantReady(timeoutMs)`. The [[components/common|Preloader]] waits on it (capped at 6 s) so the gate lifts onto the scene, not onto a poster about to be swapped. |
| `pendant/pendant-scene.ts` | `PendantScene.create(canvas, budget, isAnimated)` loads `public/models/pendant-emerald.glb` (meshopt), swaps in the materials, compiles everything before resolving. `setSize(w, h, framing)` frames an ortho camera from the box's `--pendant-oval-centre` / `--pendant-oval-span`; `setTilt(yaw, pitch)` takes the already-smoothed cursor tilt in radians (from `useHeroTilt`, shared with the card ring — the scene does no pointer smoothing of its own); `render(time)` applies the idle turn plus that tilt; `dispose()`. Only the emerald's values live here; diamond and gold come from `jewellery-presets.ts`. |
| `jewellery-presets.ts` | Shared by both scenes so a stone or a metal reads the same everywhere: `YELLOW_GOLD`, `ROSE_GOLD`, `WHITE_GOLD` (colour, roughness), `DIAMOND`, `PERIDOT`, `TEAL_SAPPHIRE` (`GemPreset` = gem options less bounces), `gemBlur(blur, cubeSize)`, `toFloatPositions(geometry)` (de-quantises meshopt positions for the BVH). |
| `rings/rings-scene.ts` | `RingsScene.create(canvas, budget, sources)` — the five featured rings in one ortho canvas. Each `RingSource` is `{ url, roll, pitch }` (radians): a per-ring lean on top of the shared rest view, nested as roll (outermost, about the view axis) → tilt (`RING_REST_VIEW.tilt + pitch`) → spin. Loads every GLB plus the HDRI in parallel, maps Blender material names (`Rose_Gold`, `White_Gold`, `Yellow_Gold`, `Diamond`, `Peridot`, `Teal_Sapphire`) to presets, nests each ring as outer (screen position, scale) → tilt → spin, centred on its bounding box, and compiles with every ring shown. `setSize(w, h, centreSize)` sets px per model unit from the centre slot. `render(slots)` takes `RingSlotState[]` (`cx`, `cy`, `size` = bounding-sphere diameter in px, `opacity`, `spin`) and only draws — **position comes from the carousel**. `RING_REST_VIEW` (yaw 0.55, tilt 0.3) MUST match the `Ring_0X_Poster` cameras in `rings.blend`. Lit by `DARK_STUDIO` with `NeutralToneMapping`, metals from its own `RING_METALS` (measured colours, roughness 0.05–0.07). Metals are opaque and fade by multiplying their final colour after tone mapping (`uRingFade`, to black over the black panel — the gems' curve); gems are `transparent` once and fade by their uniform (see `setOpacity`) — ADR-0023. |
| `pendant/gem-material.ts` | `createGemMaterial(geometry, cube, options)` — ShaderMaterial that refracts into the stone, bounces off its facets via `three-mesh-bvh`, and samples the given cube on exit. Options: IOR, bounces, tint, absorption (Beer's law per world unit, per channel), `dispersion` (IOR spread; R/G/B traced separately — keep physical), `blur` (mip level for refraction / reflection), `roomRadius` (the environment is a finite sphere around the stone: the exit point decides where it is read, so every facet carries a gradient — the key to the photographic look), `polish` (faint low-frequency normal waviness: amount, waves per world unit), `envYaw` (turns the room — where the window light falls), `envKnee` (soft ceiling on environment radiance so a bright window cannot bleach a coloured stone), `envSaturation` (how much of the room's own colour reaches the stone — emerald 0 = neutral grey studio, diamonds 0.3), `fire` (saturation boost on the split, 1 = physical), `highlight` (lift on bright facets), `sparkle` (surface-locked grain), intensity. `setOpacity(v)` sets the alpha uniform only — set `material.transparent = true` once up front, since flipping it per frame would recompile the program mid-scroll. |
| `pendant/studio-hdri.ts` | `loadHdriCube(renderer, url, size)` loads an equirect EXR (`EXRLoader`, half float) and bakes it into a mipmapped cube. `STUDIO_HDRI_URL` = `public/env/hotel-room.exr`, which is Poly Haven `hotel_room` (CC0, Greg Zaal), the 1K copy Blender ships as `studiolights/world/interior.exr` (189 KB). **What the stones see.** The decode is cached per URL for the life of the page (`decodeExr`): DWAB decompression is ~135 ms of main thread, and the pendant and the rings read the same room, so the second scene only uploads it. Each bake's `texture.dispose()` frees that renderer's GPU copy only. A failed load is not cached. |
| `pendant/studio-environment.ts` | `createStudioEnvironment(renderer, rig = LIGHT_STUDIO)` bakes a `StudioRig` (sky ramp with soft uneven variation, panels as feathered emitters, gain, cube size, feather) into a PMREM `radiance` for metal — `scene.environment`. `LIGHT_STUDIO` rebuilds the Blender `Preview_Lighting` studio (hero pendant); `DARK_STUDIO` is a black-tent set (large softboxes, two strips, dark gaps, 512 cube, crisp feather) for the featured rings — ADR-0023. |

**Consumer:** `src/views/home/hero/hero-pendant.tsx` — renders the Cycles poster
(`PENDANT.src` / `PENDANT_COMPACT.src`), creates a fresh canvas per effect run,
`import()`s the scene, subscribes to the shared ticker, gates rendering on
in-view + `document.hidden` + the hero's pendant-exit progress, and fades the
canvas in over the poster with a spring. Its exit is owned by the wrapper in
`hero-cluster.tsx`: over `TIMELINE.pendantExit` it dissolves in place, with no
translate. The wrapper's `filter` runs a blur up to `PENDANT_FOG.blur` design
units and a wash toward the paper (contrast down, brightness up, by
`PENDANT_FOG.wash`), while its opacity eases out on a smoothstep. The filter is
`none` at rest, so the scene is never filtered while it is being looked at.

**Consumer:** `src/views/home/featured/featured-rings.tsx` — the featured
ring strip. Five rings in a row slide right to left past the centre slot,
placed by `ringOnStrip(i − strip, spread)` (`featured-trajectory.ts`: distance
from centre in slots, 0 centre / ±1 side slots / fading out to ±1.5). `strip`
comes from `FeaturedMotion`: it is linear in scroll across the whole time the
block is on screen — pinned it runs 0 → 4, and at the same rate it runs on
while the section rises in and scrolls out, clamped to ±`STRIP_OVERRUN` past
the ends — so the strip never stops, and there is nothing left of the first
ring or right of the last. Poster `<Image>`s (Cycles renders,
`public/assets/block-3-featured/ring-0X.png`) follow the same placements; one
canvas over the stage is loaded once the block is 1.5 viewports away, measures
an unmoved `.featured__ring--anchor` copy of the slot box, and each ticker frame
feeds `RingsScene.render` those placements plus a per-ring `spin = −(i −
strip) × 2π × turnsPerTransition` (0.25 — a quarter turn per slot, measured
from the centre, so every ring is at its resting pose when dead centre) —
redrawing only when the strip or spread changed. The centre ring's sphere is
`min(box × RING_3D.fit, panel height × RING_3D.maxPanelShare)` (1.6, 0.92) —
the cap only bites on the stacked tablet panel. Posters are scaled by
`fit / posterFit`, so on the tablet they are briefly larger than the 3D ring
before the canvas fades in over them; they are hidden once it has.

**Changing a ring:** edit it in `assets-source/rings.blend` (generator:
`assets-source/blender/ringlib.py`), re-export its `Ring_0X` collection alone
(deselect every other scene's objects first — selection carries across scenes)
to `public/models/rings/ring-0X.glb` (apply modifiers, meshopt on), and
re-render its poster from the `Ring_0X_Poster` camera at 490x530 with the floor
hidden. The poster camera carries the ring's `pose` from `featuredViews`:
elevation `0.3 + pitch`, and a roll of `−roll` about its view axis (turning the
camera one way turns the picture the other).

**Changing the model:** edit `assets-source/pendant-emerald.blend`, re-export the
`Pendant` collection to `public/models/pendant-emerald.glb` (GLB, apply
modifiers, GPU instances on, meshopt on), and re-render both posters with the
`Poster_Camera` framings so poster and scene still line up.

## View-local — `views/home/collections/reveal-queue.ts`

`takeRevealSlot(gap)` returns how long a caller should wait before entering:
never less than `gap` ms after the previous slot handed out, and 0 once the
queue has drained. Independent components (each `CollectionCard`, on its own
`useInView`) call it the moment they are seen — the card's spring writes the
value to `--card-shown` (the sheet's `opacity` for the card; React never owns
it) and `onRest` writes 1, so a seen card cannot be left hidden — so cards seen together arrive one
by one in the order they were seen, and a card scrolled to later enters at once.
Module-level state, client only.

## `lib/animation/smooth-scroll-y.ts`

`smoothScrollY()` returns Lenis's `animatedScroll`, the fractional position,
instead of the browser's whole-pixel `window.scrollY`. It falls back to the
native value when there is no Lenis, or when the two disagree by more than
2 px (a jump, a scrollbar drag). `smoothTop(rect.top)` returns an element's
viewport top at that position.

**Use it for pinned scrubs only** (`HeroMotion`, `FeaturedMotion`): at the
tail of a smoothed scroll the rounded value moves a pixel every second or
third frame, and a scrub reading it stair-steps. An element that moves with
the page is placed at the rounded position by the browser, so it must keep
reading the rounded one. See ADR-0025.

## Adding a util

Keep utilities **pure** and side-effect-free (server-only ones like `isBot` are the
exception — note it clearly). Group by domain under `utils/<domain>/`.

## Related

[[hooks]] · [[seo-metadata]] · [[smooth-scroll]]
