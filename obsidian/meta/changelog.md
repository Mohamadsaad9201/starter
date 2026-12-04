---
tags: [meta, changelog]
updated: 2026-08-14
---

# Changelog

Chronological log of notable changes to the project. Newest first.
This is a human-curated log — not a mirror of `git log`.

## 2026-10-30 — optimization pass 1 (`optimize/pass-1`)

- **Robot form** for crawlers and lab tools (`src/proxy.ts` → `/robot-view`);
  `/privacy-policy`; the canonical falls back to Vercel's production domain.
- **Loading:** the preloader waits for the hero's rendered images (not 19 MB
  of masters); fonts are WOFF2; the studio EXR decodes in a worker; `sizes` on
  the posters and wordmarks.
- **Scroll:** stages read a cached document box (`lib/animation/doc-box.ts`);
  below-fold images warm after load; the featured rings build under the
  curtain; gem dispersion is one trace split at the exit facet; desktop draw
  gate 60 fps, no phone cap; the hero's text swap blurs per word.
- **Accessibility:** footer dim text 50 %, 24 px link rows; featured dots
  24 px apart (owner).
- Details, numbers and invariants: [[optimization-history]].

## 2026-10-29

- **Featured: each ring has its own photograph.** The three new photographs
  (`Ring 3/4/5 — premium`, dropped in `block-4-philosophy/`) are matched to the
  3D models by metal, stone and setting. They line up with `featuredViews` one
  to one:
  - 3: yellow-gold solitaire
  - 4: yellow gold with a peridot and a pavé band
  - 5: white gold with a teal sapphire between pear-cut diamonds

  They are now 2000 px JPEGs, q88, 437 / 596 / 383 KB, as
  `photo-ring-03…05.jpg`. The originals are in
  `assets-source/featured-photos/`. The re-dropped `Ring 1` and `Ring 2` were
  byte-identical to those already in use and were removed. The stand-in reuse
  for rings 3–5 is gone.
- **Featured left panel follows the ring.** The Lumina placeholder
  (`lumina-stone.png`) is gone. The panel shows the piece in the stage's
  centre slot: `featuredPieces` in `featured.ts` holds a photograph, name,
  price and materials per ring.
  - **Photographs.** The two new photos came from `block-4-philosophy/` as
    2402 px PNGs, 6.7 and 5.4 MB, fully opaque. They are now 2000 px JPEGs
    (q88, 592 and 328 KB): `block-3-featured/photo-ring-01.jpg` (three-stone)
    and `photo-ring-02.jpg` (solitaire). The originals are kept outside
    `public/`, in `assets-source/featured-photos/`.
    - The dev optimiser hung on the 6.7 MB PNG at `w=1024`, so the first ring
      showed no photograph.
    - Rings 3–5 borrow the two photos until theirs are shot. Names and prices
      are placeholder copy.
  - **Photo switch, scrubbed by the strip** (`PIECE_SWITCH`). Each ring's
    photograph rises over the last from the frame's foot behind a soft edge: a
    `mask-image` gradient, 45% of the frame deep. It runs across the whole
    transition on a sine ease and settles from 1.05×.
    - The first cut was a hard `clip-path` wipe over the middle 60% at 1.1×,
      and was asked to be much smoother.
    - It runs backwards on the way up and sits inside the parallax drift.
  - **Text handover.** The name, price and materials hand over at each
    transition's middle (`useActivePiece`, with hysteresis). The name goes
    letter by letter (`TextSwap`), the price and materials as a blur
    crossfade (`FadeSwap`).
  - **`TextSwap` / `FadeSwap` moved to `components/common/text-swap.tsx`.**
    `TextSwap` generalises the hero's frame-3 swap to any number of versions,
    and the hero now uses it.
  - **Pills.** White plate (`rgb(255 255 255 / 0.72)`, hover 0.92), black
    type, `backdrop-filter: blur(14 units)`.
  - **Type stays white over a shade.** The photographs are pale, so
    `.featured__photo-frame::after` lays a gradient under the type:
    - black at 0.62 fading out by halfway, from the foot;
    - 0.32 fading out by 28%, from the head, under the name.
    The values are `--featured-shade-*`.
- **Philosophy card and photo rounded.** `--corner-panel` (21.33) is now on
  `.philosophy__card`, `.philosophy__photo` (which clips at the poster width)
  and `.philosophy__frame` (which clips in the column below 1024). That makes
  it the same corner as the collections cards and the featured panels.
- **Fix: philosophy card could scroll inside itself.** The card was
  `overflow: hidden`, which can still be scrolled. Focusing the story link, or
  any `scrollIntoView`, slid its content up to 180 px within the frame and left
  a bare band at the foot. It is now `overflow: clip`.
- **Preloader is black.**
  - `bg-content`, with the content in `text-content-inverse`: the rule and the
    count follow `currentColor`.
  - The wordmark is turned white with `brightness-0 invert`, as the header does
    over the frame-3 photograph.
  - The paper texture is dropped; it belonged to the cream page. The gate now
    fades from black straight to the hero's cream.
- **Fix: hero twitch on cursor movement after a scroll** (ADR-0025). Pinned
  scrubs (hero, featured) now read Lenis's fractional scroll through
  `smoothTop`, not the browser's whole-pixel one. The tail of a scroll had
  moved the hero in 0.7 px / 0 / 0.7 px steps under a tilt that moves every
  frame.
- **Hero ring entrance quicker:** `HERO_INTRO.duration` 1900 → 1150 ms, delay
  150 → 100.
- **Philosophy rows start earlier.**
  - They play as they enter the viewport (`HEADING_ROOT_MARGIN` 0px, was the
    preset's −15%).
  - Offsets are 0 / 90 / 180 ms within each group of three, not 0–800 ms
    across all six, since each group triggers on its own.
- **Featured photo parallax stronger:** `PHOTO_PARALLAX` 0.12 → 0.22.
  Checked: no edge shows at any point of the entry or exit.
- **Fix: hero stutter as the card grows to frame 3.** Measured on a production
  build at 1440×900, scrubbing y 800 → 2400 at 6 px/frame.
  - **Cause 1.** `useHeroTilt` returned a new `{ x, y }` every render.
    `HeroPendant`'s scene effect depends on it, so every hero re-render tore
    down and rebuilt the whole pendant: canvas, GLB, HDRI decode, compile. That
    happened as the preloader lifted, and mid-scroll when frame 3's copy
    swapped in. The object is now memoised.
  - **Cause 2.** The rings scene starts loading during the hero's last frame,
    and it decoded the same EXR again. The decode is now cached per URL in
    `studio-hdri.ts`.
  - Before: the pendant built 3 times, the EXR decoded 4 times, two long
    animation frames of 137 and 139 ms in the scrub (both
    `Response.arrayBuffer.then`, the EXR parse), worst frame 142 ms.
  - After: built once, decoded once, no frames over 50 ms, worst 29 ms (the
    rings' canvas being created).
  - The rings look unchanged. Not measured on a throttled phone.
- **Philosophy rows set from their own edge.** `LetterReveal` gained a
  `direction` prop; `HEADING` in `philosophy.config.ts` gives each row its
  delay and direction.
  - Left rows ("Jewellery Doesn`t", "The Longer You") run left to right.
  - Right rows ("Need To Be Quite.", "Look At Them.") run right to left: the
    engine's delay arithmetic with a negative stagger.
  - The two centred rows open from the middle out: two inline engines from the
    same start, one `sr-only` copy for readers.
  - `letterCount` now counts spaces, which the engine animates as no-break
    letters.
- **Hero frame 3 has its own copy.** As the photograph takes the screen, the
  headline becomes "*M*ade by hand, / worn every / day." and the standfirst
  becomes "Shaped and finished by hand, in small batches, in our own studio".
  The copy is placeholder (`headlinePhoto`, `taglinePhoto` in `home.ts`).
  - **The handover (`HeroTextSwap`).** The outgoing copy dissolves whole into
    the letters' blur over 420 ms. The incoming copy resolves letter by letter
    from 160 ms in, so the two overlap.
  - **Scrolling up** reverses it. Thresholds 0.8 down, 0.74 up
    (`TEXT_SWAP`, `usePhotoScene`).
  - **Layout.** Both versions share one grid cell, so nothing moves.
  - **Standfirst.** It wraps, so it uses `LetterReveal`'s new `wrap` mode with
    Manrope's measured 0.2em space and a 10 ms stagger. It plays at
    `rootMargin` 0px: under the preset's −15% it sat too low ever to count as
    in view, and never appeared.
- **Hero ring: clockwise entrance after the preloader (`HERO_INTRO`).**
  - The cards come up one by one from 12 o'clock round by index. Each fades
    in from a 14-unit blur and 0.86 scale over 42% of a 1.9 s entrance, the
    starts spread evenly.
  - Meanwhile the whole ring swings 40° along its circle into place on an
    ease-out. The cards' positions and turns rotate about the cluster centre
    (`swungBy`), so it reads as a dial settling.
  - Filters are `none` once a card has arrived.
- **Every display heading enters letter by letter out of a blur**
  (`LetterReveal`, ADR-0024). This covers the hero headline, the collections
  heading, the featured "Lumina." title, and the six philosophy rows.
  - Faster to start and slower to settle than the hero's first version:
    stagger 32 → 24 ms, and per letter 900 ms easeOutCubic → 1300 ms
    easeOutExpo.
  - Mixed italic/roman words stay whole: spaces are passed as no-break spaces
    and the engine's container is set as inline text.
  - Checked at 1440: positions unchanged, and the philosophy notes are still
    on the photo's centre line. Checked at 375: no heading line overflows.
- **Hero headline: letter-by-letter reveal from a blur.** The line masks
  (`RevealLine`, now removed) are replaced by `HeroHeadline`
  (`hero-headline.tsx`), built on `spring-text-engine`.
  - Each letter fades in from `blur(0.28em)`, opacity only and nothing moves,
    32 ms apart. The run carries straight across the line breaks.
  - It starts at `REVEAL.headline` after the preloader lifts.
  - Before that, each line is an invisible static copy, so there is no layout
    shift.
  - The italic J line uses `columnGap 0`, and the others use the face's
    measured 0.17em space instead of the engine's 0.3em default.
  - Checked at 1440: the lines keep their 74 px leading and the 350 measure.
- **Collection cards can no longer get stuck hidden.** The fade value now
  lives in `--card-shown`. The sheet reads it as the card's `opacity`,
  defaulting to 0, and the spring writes it with `setProperty`. React never
  owns it, so no render or hot reload can reset a seen card. `onRest` writes
  the final 1 whatever happened to the frames in between.
  - It didn't reproduce on the current build: wheel scrolling and rapid
    back-and-forth all ended at 1. The reported state matches the short-lived
    `animated(Link)` version, which left cards at 0, as seen by a page that
    hot-reloaded into it.
  - The stagger is unchanged: 180 ms, measured.
- **Hero pendant: fog exit, no movement.** It used to be drawn up out of frame
  over `pendantExit`. It now stays where it hangs and dissolves: a blur up to
  28 design units, a wash toward the paper (contrast −45%, brightness +27% at
  the end), and opacity on a smoothstep (`PENDANT_FOG`). The filter is `none`
  at rest.
- **Large-card corner, a third smaller, on the featured panels too.** There is
  a new three-tier radius: `--raw-radius-panel` → `--corner-panel` →
  `--radius-panel`. Its value is 32 / 1.5 = 21.33 design units, pinned to
  21.33px below 930, the way the other radii are.
  - The collection cards use it instead of `--corner-card`.
  - Both featured panels (Lumina photo, rings stage) use it too. Their
    existing `overflow: hidden` clips the photo, its parallax frame and the
    rings' canvas.
  - The hero cards keep their 32. They read `CARD.radius` inline, so
    `--corner-card` is once again read by nothing but its own `@theme`
    binding; see known-issues.
- **Collection cards: rounded corners and a one-by-one fade.**
  - Cards take the site's card corner (`--corner-card`, the hero cards' 32).
    The card's `overflow` clips the photograph, its parallax frame and the
    hover scrim to it.
  - Each card fades in, opacity only, with no lift or scale, so the grid never
    shifts. It starts on its own `useInView`, queued by
    `takeRevealSlot(CARD_REVEAL.stagger)` (180 ms), over
    `CARD_REVEAL.duration` (880 ms, easeOutCubic). Cards seen together arrive
    in reading order.
  - The spring writes opacity straight onto the `<Link>` from `onChange`.
    `animated(Link)` did not pass its ref on to the anchor, which silently
    broke both the in-view gate and the card parallax.
  - Under reduced motion the cards show at once.
- **Philosophy notes centred.** From 1024 up, the two notes ("Some pieces
  blend in…" and "the kind of details…") now stand on the card's centre line,
  which is the photograph's.
  - Each used to sit in its row between two words of unequal width: the top
    note landed 14 units left of the photo, the bottom one 33 right.
  - Each is now absolutely placed at `--philosophy-note-centre`
    (565.5 − 32.45 units), centred by its own width in `em`, with its foot on
    the row's foot.
  - The words do not move. The bottom row is `space-between`, so its words keep
    their ends. In the top row the second word takes the note's 188 + 55 gap
    as a margin.
  - Checked at 1024 and 1440: the words sit exactly where they were, and the
    gaps to the notes are 35–54 px at 1024.
- **Featured rings: stones stay lit, rings bigger, photo still during the
  pin.**
  - Side-ring stones went out because metal and stones faded differently.
    Stones faded by alpha (to 15% over black). Metal faded its reflections
    (`envMapIntensity`), and the highlights run past 1, so the band still
    tone-mapped near white. Metal now multiplies its final colour by the fade
    after tone mapping (`uRingFade`, injected in `onBeforeCompile`), the same
    curve as the stones.
  - `SLOTS.side.opacity` went from 0.15 to 0.6. Figma's value was for photos
    on cream; on black, 0.15 put the neighbours out.
  - Rings are larger: `RING_3D.fit` went from 1.28 to 1.6. The centre ring is
    capped at `RING_3D.maxPanelShare` (0.92) of the panel's height. Only the
    stacked tablet panel reaches the cap; without it the ring ran into the
    scroll cue and the dots.
  - The Lumina photo parallax now runs only while the section rises in and
    scrolls out: −r…0 over the entry overrun, 0…+r over the exit. It holds
    still through the whole pin.
- **Featured rings: realistic metal.** The rings now have their own
  black-tent studio (`DARK_STUDIO`): a near-black room with large softboxes
  and two tall strips. Polished metal shows bright where it faces a light and
  deep where it faces the room, instead of one milky tone.
  - Ring metals use measured colours and less roughness (0.05–0.07).
  - The renderer uses Neutral tone mapping instead of AgX, so gold stays gold
    and does not turn brown.
  - Side rings are opaque and fade by dimming to black. They no longer turn
    see-through.
  - The hero pendant is unchanged (`LIGHT_STUDIO`, AgX). See ADR-0023.
- **Philosophy photo dead centre.** `.philosophy__aside--right` is now the
  left aside's width (8.3889 em, was Figma's 6.8333). The row is centred as a
  whole, so the unequal notes put the photo 14 units right of centre. Now it
  sits on the centre and both notes stand 24 off it.
- **Featured: photo parallax.** The Lumina photograph sits in a
  `.featured__photo-drift` frame that is `PHOTO_PARALLAX` (0.12) of the panel
  taller at each end. It drifts from one end to the other across the whole
  `strip`: entering, pinned and leaving. It is driven by `strip`, not by the
  panel's position, because the panel stands still for the pin. The entry
  fade and scale stay on the outer frame.
- **Hero: frame-3 exit parallax.** Once the pin lets go, the full-screen
  frame-3 photograph lags the page by `FRAME_3_PARALLAX` (0.4). It runs on
  `useScrollProgress` on the cluster root, which is 0 for the whole pin.
  - The frame-3 card is drawn taller than the screen, so the lag is converted
    from screen height to a share of the card's height.
  - The lag opens a strip at the card's top edge. That strip is always above
    the viewport, so the photo needs no extra room and its tuned crop is
    unchanged.
- **Featured stage: dark theme.** The ring panel is black
  (`--raw-color-featured-panel` → `--raw-color-black`). The marks and dots are
  a light warm `#c9b994`. The scroll cue is translucent white with
  `--raw-color-featured-cue-ink` text. The photo panel's pill tokens are
  unchanged.
- **Footer: black.** `--site-footer-ground` → `--raw-color-black` (was
  `#272116`).
- **Collections block: scroll parallax.** Each card's photograph now sits in a
  `.collections__photo-frame` that is `depth` of the card taller at both ends,
  and slides against the card slower than the page. Each card has its own
  depth (`PARALLAX.photo` = 0.18 / 0.14 / 0.16 / 0.20), so the four read as
  photographs at four distances rather than one grid sliding. The first values
  (0.07–0.12) moved the photo only ~6% of the scroll and read as no parallax.
  The headline drifts against the page by 0.5 em. Both run on the new `useScrollProgress`
  hook (shared ticker, only near the viewport, off under reduced motion). The
  card text and its hover states are untouched.
- **Each featured ring leans its own way.** `featuredViews[i].pose` sets a
  per-ring lean on top of the shared three-quarter view: `roll` (degrees,
  anticlockwise positive) and `pitch` (more or less of the top). The rings are
  at (−9, 4), (11, −3), (−5, 9), (7, 2) and (−12, −4). `RingsScene` takes
  `RingSource { url, roll, pitch }` and nests a roll group outermost. The five
  posters were re-rendered with the same leans, so the 3D rings still land
  exactly on them.
- **Featured rings turn less.** The spin went from a full turn per slot to a
  quarter (`RING_3D.turnsPerTransition = 0.25`). It is now measured from each
  ring's own distance to the centre rather than from the strip as a whole, so
  every ring still comes to rest in its three-quarter view when centred.
- **Featured rings: a strip, not a carousel.** The rings stand in a row and
  slide right to left at one steady speed: nothing is left of ring 1 at the
  start, and nothing is right of ring 5 at the end.
  - The motion is linear — the per-turn smoothstep holds are gone — and it
    keeps going while the section rises in and scrolls out. A new `strip`
    progress (slots, linear in scroll, clamped to `STRIP_OVERRUN` = 1.5 past
    either end) replaces `pin` for placement, spin and the indicator.
  - `ringAt` / `cyclePosition` / `START_AT` were replaced by
    `ringOnStrip(d, spread)`.
  - `TIMELINE.transitions` = 4 (ring 1 → ring 5), so the pin is 3.2
    viewports of travel.
  - The side slots sit 15% further out (`SPREAD_OPEN`).

  ADR-0022 amended.
- **Featured carousel now turns five 3D rings.** The three photographs of the
  pearl ring (`ring-front/angled/side.png`) are gone. The stage shows the five
  rings from `rings.blend` (`public/models/rings/ring-01…05.glb`, 83–255 KB
  each), each spinning one full turn round its own vertical axis per scroll
  step and coming to rest in its three-quarter view. They are drawn by
  `lib/scene/rings/rings-scene.ts` in one canvas that reads the carousel's own
  trajectory, over Cycles posters (`ring-01…05.png`) that remain the fallback.
  - The trajectory is generalised to N rings (`ringAt(u, spread, count)`; the
    extra rings wait parked and unseen), and `cyclePosition` moved into
    `featured-trajectory.ts`.
  - `RING_COUNT = 5` and `TIMELINE.transitions = 5`, at 0.8 viewport per turn
    (`viewportsPerTransition`), so the pin is now 5 viewports of travel.
  - `START_AT` is derived from the count, and the indicator shows 5 dots.
  - Shared materials moved to `lib/scene/jewellery-presets.ts`; the pendant
    uses them too.
  - The gem shader gained `setOpacity`.

  The Lumina photo, name and price on the left are unchanged. ADR-0022.
- **Five rings modelled in Blender — source only, not on the site.**
  `assets-source/rings.blend` holds one scene per ring, each with its own
  camera and a shared soft studio (`Ring_Studio` lights, a shadow-catcher
  floor, and the `Ring_Studio_World`):
  - `Ring_01_Trellis`: rose-gold three-stone, trellis prongs, cathedral
    shoulders. ~17.1k triangles.
  - `Ring_02_SplitShank`: rose-gold split shank with a white-gold 4-prong head.
    ~13.8k.
  - `Ring_03_Solitaire6`: yellow-gold 6-claw solitaire. ~12.2k.
  - `Ring_04_Peridot`: yellow gold, a peridot on 4 double prongs, two side
    diamonds and a channel of small stones on each shoulder. ~24.3k.
  - `Ring_05_Sapphire`: white gold, a teal sapphire with two pear diamonds.
    ~12.5k.

  Metal is quads; gems keep their natural facets (no triangulation pass).
  Units are 1 BU = 1 cm, the ring's axis is Y, and the head is at +Z, so each
  ring stands on the floor. The generator is `assets-source/blender/ringlib.py`
  (bands as swept profiles, tube prongs, quad-sphere tips, round and pear
  brilliants, studio setup); rerun it to rebuild or change a ring.
  `*.blend1` (Blender auto-backups) is now in `.gitignore`.
- **Featured block: one gutter on all four sides.** It was Figma's fixed
  1360x736 pair hung off the top-left corner of an 800-unit section. On any
  window wider than 1440:800, all the spare width landed on the right (about
  200 px against 50 px at 2000x1012). The panels sat flush to the top, and on
  taller windows the section floated centred (90 px above and below against 40
  at the sides at 1440x900). Now the section is `100svh` on desktop as well,
  and `.featured__panels` is inset by `--featured-gutter` with a
  `--featured-seam` (12 units) between two exactly equal panels, sized with
  `flex: 0 0 calc((100% - seam) / 2)`. The ring and the cross field are
  centred on the panel instead of placed at Figma's offsets. Stacked layouts
  (below 1024) are unchanged.
- **Emerald back to a clean green.** In the photographed room it read swampy:
  the room's colours mixed through the stone into olive and brown, and the
  furniture showed as odd islands. The gem shader now has an `envSaturation`
  option: the emerald sees the room in grey (0), so its own green is the only
  colour, and the diamonds keep 0.3 of the room's warmth. Emerald refraction
  blur went from 1.4 to 2.4, absorption density from 1.5 to 1.2, and intensity
  from 1.3 to 1.85. ADR-0021.
- **The card ring tilts toward the cursor with the pendant.** One spring pair
  (`useHeroTilt`) now drives both pieces. The ring gets a CSS 3D
  `rotateX / rotateY` about its own centre, and the pendant scene gets
  `setTilt()`, which replaces the scene's own pointer listener and easing. The
  angles live in `HERO_TILT` (yaw 0.28 rad, pitch 0.1 rad, spring 90 / 24)
  and the depth in the new token `--hero-tilt-perspective` (1600 units). The
  tilt fades out over `pendantExit`, and at rest the ring's transform is
  `none`, so the hero card still grows sharp. Desktop fine pointer only, off
  under reduced motion.
- **Gems now look photographed (locomotive.ca reference).** The stones sample a
  real room: Poly Haven `hotel_room`, CC0, `public/env/hotel-room.exr` (189 KB),
  loaded with `EXRLoader` into a 512 / 256 cube (`lib/scene/pendant/studio-hdri.ts`).
  That room is read as a finite sphere around the stone, so each facet carries a
  gradient instead of one flat fill. Facets get a faint polish waviness. A soft
  radiance ceiling keeps the window from bleaching the emerald, and the room is
  turned so the window lights the piece from the side. Optics are physical:
  dispersion 0.044 / 0.014, traced per channel on every tier, and the emerald
  has 4 / 3 bounces. The gold keeps the procedural studio, now with uneven soft
  variation and feathered softboxes, in a deeper yellow (1.0, 0.64, 0.2).
  Earlier procedural strip rigs and exaggerated dispersion read as fake and
  were removed. New gem options: `blur`, `roomRadius`, `polish`, `envYaw`,
  `envKnee`, `fire`, `highlight`, `sparkle`. New budget fields: `gemDispersion`,
  `gemCubeSize`. ADR-0021.
- **Hero pendant is now 3D.** The pearl-pendant photographs are gone
  (`pendant.png`, `pendant-compact.png` deleted); the hero shows an emerald
  pendant rendered live with three.js (`views/home/hero/hero-pendant.tsx`,
  `lib/scene/`). Gems are ray-traced against their own facets, gold reflects the
  Blender studio, tone mapping is AgX — tuned side by side against the Cycles
  posters (`pendant-emerald.png`, `pendant-emerald-compact.png`), which are also
  the fallback for bots and no-WebGL-2 browsers. Framing comes from new CSS
  properties `--pendant-oval-centre` / `--pendant-oval-span`; the compact
  `--pendant-nudge-x` is 0 now that the artwork is centred. The preloader also
  waits for the scene (max 6 s). New deps: `three`, `three-mesh-bvh`,
  `@types/three`. ADR-0020.
- **Model: `assets-source/pendant-emerald.blend`** → `public/models/pendant-emerald.glb`
  (273 KB, meshopt). Oval-brilliant emerald, 24-stone diamond halo on open cups
  with prongs, four teardrop claws, tapered pavé bail, jump rings, and a chain
  lengthened to 373 links so it runs off the top of every layout (one instanced
  link). ~73.6k triangles; gold is pure quads, gems keep their natural facets
  (no triangulation pass).

## 2026-08-14

- **Pre-launch audit.** The import graph from `app/` reaches all 76 `.ts/.tsx`
  files — no orphans. `public` carries no unreferenced asset; the android icons
  are reached through `manifest.json`, whose paths are written with escaped
  slashes. Dead exports and dead token chains were catalogued and deliberately
  left in place: they cost nothing to ship and every edit before a launch is a
  risk. One divergence was worth recording rather than fixing — see
  [[known-issues]].
- **`lumina-stone.png` resampled** from 2696x2944 to 1600x1747 and re-encoded
  without its alpha channel, which was opaque in every one of its 2.8M pixels.
  7.44 MB to 2.95 MB, same pixels — the ring is shown at `sizes="47vw"`, so no
  variant `next/image` builds from it was ever wider than 1600. The original is
  kept outside `public/` at `assets-source/lumina-stone-original.png` so it does
  not ship.
- **Package renamed** from `next16-claude-starter` to `lumiere`.

## 2026-08-06

- **Hero section, frame 1 (static)** — the home view now renders the Figma
  "Get Layers / Hero 5" opening state: eight photo cards on a circle, the
  chain-and-pendant centrepiece, headline, nav, category index and footer band.
  Components live in `src/views/home/hero/`, geometry in `hero.config.ts`,
  copy and imagery in `src/data/mocks/home.ts`, assets in
  `public/assets/hero/`. Scroll animation is not wired yet.
- **Cluster geometry is polar, not per-card coordinates.** The eight measured
  radii span 202.3–203.3 and the angles land within 0.3° of a 45° step, so the
  spread is export rounding. `resolveCardPlacements()` derives every card from
  one circle instead, reproducing Figma to within 1.5px worst-case (card 3,
  whose Figma centre is itself 1.5 off its own circle) and staying rigid when
  the cluster rotates — per-card values would visibly wobble.
- **New tokens** — hero palette, type scale (sizes paired with their resolved
  px line-heights), `--radius-card` / `--radius-pill`, and `--spacing` bound to
  a viewport-proportional design unit. ADRs [[decisions-log]] 0018 and 0019.
- **Fonts changed** — Onest (`next/font/google`) removed; Instrument Serif
  (regular + italic) and Manrope Medium are now self-hosted via
  `next/font/local` from `src/app/fonts/`, where they were already vendored.
  `--font-sans` now resolves to Manrope, and `--font-serif` is new. See
  [[tech-stack]].
- **`min-h-stage` utility** — `100vh` with a `100dvh` override, for
  full-viewport sections.
- **`body` reset** — the starter's placeholder flex-centring and
  `height: 100vh` were removed so real page content lays out in normal flow.

## 2026-07-25

- **Released into the public domain (Unlicense)** — the starter now ships a root
  `LICENSE.md` carrying the [Unlicense](https://unlicense.org) and declares
  `"license": "Unlicense"` in `package.json`. Anyone may copy, modify, sell, or
  redistribute it with **no attribution requirement and no copyright retained** —
  the intent being that projects built from this starter can absorb it wholesale
  without carrying a notice. Briefly authored as MIT in the same session and
  changed before any release; the MIT attribution clause was the specific thing
  being dropped, so a recognized no-attribution licence was chosen over an
  edited MIT text. `"private": true` is unchanged, so npm publishing stays
  blocked regardless — the licence governs redistribution of the source, not
  registry availability.

## 2026-07-24

- **`optimize-3d-scene` hardened from its first field run** — the skill was run
  on a real raw-WebGL scene (no three.js, no scroll) and eight gaps came back,
  ranked by the time each cost. Fixed in `SKILL.md` and `references/patterns.md`:
  **§0** now ships a `getContext` hook so a non-three.js scene has counted
  equivalents of `renderer.info` (`draws` / `verts` / `links[]` timestamps /
  captured `attrs`) — previously §0 was unexecutable there — plus the
  *measurement environment* rules that invalidate everything if missed
  (production build only: dev's eager chunks fake a §1 failure and Strict Mode's
  double-mount fakes 2 listeners and a halved fps; kill the stale server;
  `waitUntil: "load"`, since `networkidle0` never fires against `next start`;
  SwiftShader is not a GPU, so only counted quantities transfer). **§3** now
  states that **§1 breaks it** — `dynamic(ssr: false)` pushes compilation past
  hydration, measured at 5.0 s against a loader lifting at 2.36 s — and gains a
  fifth stall cause (CPU decode/parse → **Worker**, 3.9 s measured) and the
  `as="fetch"` preload credentials trap (only `use-credentials` + `include`
  dedupes; the others silently download twice). **§5** admits `1000/30` measures
  ~26 fps given the ticker's `<=` throttle. **§7** requires a decile ordering
  check before truncating a baked point buffer (one was spatially sorted —
  truncating would have deleted half the subject). **§13** splits canvas `lvh`
  from content `dvh`. **§1**'s poster is rejustified — crawler screenshots and
  the no-WebGL fallback, not layout stability — with two crops and the
  `headers()` → static-prerender (`○`→`ƒ`) trade-off named. Unchanged on
  purpose: the cheapest-first order, the canonical-file table, and "port, don't
  invent". ADR: [[decisions-log]] ADR-0017.
- **`optimize-3d-scene` skill registered in the vault** — the new skill at
  `.claude/skills/optimize-3d-scene/` is now a first-class part of the workflow
  set, documented in [[optimize-3d-scene]] and linked from the
  [[README|Map of Content]] and [[ai-agent-guide]].
  **Routing rule (AGENTS.md hard rule #11):**
  a performance / jank / pre-ship request on a project that renders a three.js
  or WebGL scene must invoke the skill and follow its fourteen-step order — no
  improvised fix list. The vault note also maps the skill's canonical patterns
  onto primitives the starter *already* ships, so nothing gets duplicated:
  `subscribeToTicker` (`src/lib/animation/ticker.ts`, ADR-0009) is the one
  app-wide rAF loop the skill's §4/§5 ask for, `isBot()` (`src/utils/is-bot.ts`,
  ADR-0010) is the §1 bot path, the Lenis scroll store is the §9/§10 scroll
  source, `useDynamicInView` is the §4 visibility gate, and `lvh.ts` covers §13
  sizing. Only device tiering (§2) has no local equivalent. The starter itself
  carries **no `three` dependency** ([[tech-stack]] unchanged) — this applies to
  projects built from it. ADR: [[decisions-log]] ADR-0016.
- **Fixed a broken path inside the skill** — its closing "write it down" step
  pointed at `obsidian/Meta/changelog.md` / `decisions-log.md` (capital `M`, and
  an `open-questions.md` that does not exist here), so an agent following it
  would have written to a non-existent folder. Rewritten against this vault's
  actual `obsidian/meta/` layout.
- **`ai-agent-guide` gained a Skills section** — how skills are registered
  (drop in `.claude/skills/<name>/`, add a `workflows/` note, link from the MoC
  and the skills table, log in the changelog), so the next skill follows the
  same path.

## 2026-07-17

- **README — one-prompt quick start** — added a copy-paste **⚡ Start in one
  prompt** block at the top of the README: a single prompt that has Claude Code
  (or Cursor) clone the starter, detach it from this repo's git history, read the
  vault first, and run the default install. The manual [Getting started](../../README.md#getting-started)
  path stays below for anyone who prefers it.
- **Fixed: `cp .env.example .env` broke `/api/contact`** — surfaced by writing
  that step into the quick-start prompt. Copying the example leaves
  `CONTACT_ENDPOINT=` (blank), which reaches zod as `""`, and `""` is not
  `undefined` — so `z.url().optional()` rejected it. The route returned **HTTP
  400 `{"path":"CONTACT_ENDPOINT","message":"Invalid URL"}`**, misreporting a
  *server misconfiguration* as the caller's bad input. `src/env.ts` now routes
  optional URLs through an `optionalUrl()` helper that preprocesses `""` →
  `undefined`. Verified end-to-end: a valid POST now returns 200, and genuinely
  invalid payloads still return 400. Any new **optional** variable must use the
  same helper — see [[environment-variables]].
- **README — corrected clone URL & Node requirement** — step 1 pointed at
  `github.com/textura/next16-claude-starter` (wrong org — the repo is
  `textura-agency/…`), so the documented clone would 404. Also added the Node
  floor (**22.13+**; 20.19+ works, 24 LTS recommended) — below it `yarn install`
  fails outright on `eslint-visitor-keys` — and the missing
  `cp .env.example .env` step.
- **TextEngine alignment & clipping rules documented** — two failure modes that
  bite every TextEngine block, now written into [[text-engine]] (new *Alignment &
  line-height* section), [[text-engine-reference]], and AGENTS.md hard rule #3.
  **(1)** The container renders `display: flex; flex-wrap: wrap`, so words are
  flex items and `text-align` cannot position them — a lone `text-center`
  silently does nothing. Always pair `text-*` with `justify-*` on the tag
  (`justify-between` is a trap: it spreads *words*, not lines). **(2)** `overflow`
  sets `overflow: hidden` on `inline-block` wrap layers whose height comes from
  `line-height`, so tight leading shaves descenders and accented caps — keep
  leading ≥ 1.1 via the new `leading-display` token, never `leading-none` with
  `overflow`, and watch for `text-5xl`+ which ship `line-height: 1`. Both fixes
  are **classes on the `TextEngine` tag** — no wrapper component, no helper to
  import. Verified against the `spring-text-engine@0.1.5` dist source.
- **Strict three-tier token naming convention** — tokens now follow a fixed,
  portable grammar so names are predictable across every project built from this
  starter: `--raw-<category>-<name>` primitives → `--<role>` semantic →
  `--<tw-namespace>-<role>: var(--<role>)` bindings in `@theme inline`. Only
  Tier 1 holds literals; Tier 2 names purpose and is the themeable layer.
  `globals.css` restructured accordingly — **no brand palette invented**, the
  convention is the deliverable. Two deviations from the reference article,
  verified by compiling a probe against `tailwindcss` v4.3.3: primitives are
  `--raw-*` and stay out of `@theme` (a `--color-*` entry would generate
  utilities and let markup skip the semantic tier), and **`--duration-*` is not a
  Tailwind v4 namespace** — `duration-fast` compiles to nothing, so durations
  stay Tier 2 and are used as `duration-[var(--duration-fast)]`. See
  [[decisions-log]] ADR-0015 and [[design-system]].
- **Narrow CSS-transition exception** — hard rule #1 no longer bans CSS
  transitions outright. CSS `transition-*` is allowed for simple discrete state
  changes only (hover/focus colour, opacity, border, small nudges), requiring
  token-backed timing (`duration-[var(--duration-fast)] ease-entrance`),
  `transition-*` only (`@keyframes` still banned), and utilities only. Everything
  scroll-driven, revealing, staggered, or layout-affecting stays spring-based.
  A hover colour fade no longer needs a client component wrapping `<Hover>`. See
  [[decisions-log]] ADR-0014, [[animation-system]], [[design-system]].
- **New tokens** — `--raw-color-white` / `--raw-color-neutral-100/900/950`,
  `--raw-duration-fast/normal`, `--duration-fast/normal`, `--leading-display`
  (1.1 — the TextEngine clip floor), `--ease-entrance`.
- **Build & lint verified clean** — `yarn lint` and `yarn build` both pass with 0
  errors and 0 warnings; no lint fixes were needed. Note: `yarn install` **fails
  on Node 20.17** (`eslint-visitor-keys` requires `^20.19 || ^22.13 || >=24`) —
  use Node ≥ 20.19; this repo was verified on 24.16.

## 2026-06-07

- **Fixed `<Inview>` standalone reveal + spring resize gating** — `<Inview>`
  never animated unless an external `trigger` ref was passed. The JSX `ref`
  callback wrote `inViewRef.current = node`, but that tuple slot is a *callback
  ref* (`setNode`), so the element was never observed and the `node` stayed
  `null`. Now calls `setInViewNode(node)`. This was also a build-breaking type
  error. Additionally, `<Inview>`, `<Spring>`, and `<Hover>` tracked `width` as a
  hook dependency but never passed it to `isMobileDisabled` — fixed by passing the
  tracked `width`, restoring resize re-evaluation and clearing the
  `react-hooks/exhaustive-deps` warnings. `yarn build` and `yarn lint` are now
  clean. See [[decisions-log]] ADR-0013 and [[components/animation-springs]].

## 2026-06-05

- **Home view emptied** — removed the animation showcase (`src/views/home-showcase.tsx`
  deleted) and reduced `HomeView` to an empty `<main>`. The home view is now the
  blank starting point for new work. Documented the convention — *if the project
  is empty and no other instructions are provided, start developing in the home
  view on route `/`* — in [[ai-agent-guide]] and [[new-page]].

## 2026-05-23

- **README — setup + Vercel deploy steps added** — *Getting started* expanded
  into a four-step flow (clone the template → delete bundled `.git` →
  initialise your own GitHub repo → install & run), with a macOS hint for
  revealing the hidden `.git` folder (`⇧ + ⌘ + .`). Added a *🚀 Deploy to
  Vercel* section covering the CLI flow (`vercel` / `vercel --prod`) and the
  dashboard import path, plus an `env pull` pointer to
  [[environment-variables]].
- **README rewritten to lead with the AI workflow** — root `README.md`
  reorganised so the AI usage guide is the first section: how the three
  `.claude/settings.json` hooks (`SessionStart`, `UserPromptSubmit`, `Stop`)
  enforce the vault workflow automatically, how to write a good request
  against this convention layer, and a cost-expectations note recommending
  **Claude Max (5×)** as the minimum plan (the vault-fan-out + hook
  re-injection on every turn is token-intensive by design). Technical
  *Getting started* and the existing AI-agents entry-point pointer stay
  below.

## 2026-05-22

- **Styling-placement convention added** — to stop `globals.css` accumulating
  hundreds of component-specific classes, styling now follows a strict
  placement order: one-offs are Tailwind utilities, repeated patterns become
  **React components** (not `@layer components` classes), and `@layer
  components` is reserved strictly for pseudo-elements and third-party
  overrides. `globals.css` stays bounded — `@import`, tokens, base resets only.
  No CSS Modules. Codified in [[decisions-log]] ADR-0012; [[design-system]]
  (new *Where a style goes* section) and [[component-conventions]] updated.
- **Semantic-HTML / SEO-markup convention added** — new [[html-semantics]]
  rulebook: landmarks, one `<h1>` + heading outline, native elements over
  `div`s, forms/images/ARIA, JSON-LD over microdata, a `data-*` convention, and
  passing a semantic `tag` to animation components. Codified as AGENTS.md hard
  rule #10; cross-linked from [[component-conventions]] and [[new-page]]. Fixed
  the demo (`home-showcase.tsx`) to a single `<h1>` to follow it.
- **API layer added** — a convention for reaching external services.
  `app/api/<resource>/route.ts` Route Handlers own their logic and read secret
  env vars directly (safe — route files never reach the browser). New: `zod`
  dependency; `src/env.ts` (validated env, public/server split); `src/lib/api/`
  (`handle` wrapper + `ApiError` + `{ data }`/`{ error }` envelope);
  `src/lib/api-client.ts` (typed same-origin fetch); example
  `app/api/contact/route.ts`. Codified as AGENTS.md hard rule #9. See
  [[decisions-log]] ADR-0011 and [[api-architecture]].

## 2026-05-21

- **Asset convention added** — site content assets (images, videos) now live
  under `public/assets/<section>/`, one folder per section; meta/PWA/SEO assets
  stay at the `public/` root. Documented in [[folder-structure]],
  [[component-conventions]], and the [[new-page]] playbook; `public/assets/`
  created with a `.gitkeep`.
- **SEO & performance hardening** — a broad pass on the starter. **SEO:** new
  `src/lib/site.ts` config (single source of truth, fed by `NEXT_PUBLIC_SITE_URL`);
  `metadataBase` is now always set (relative OG/canonical URLs resolve);
  `themeColor` moved to a `viewport` export; added `app/robots.ts`,
  `app/sitemap.ts`, and an `Organization`+`WebSite` JSON-LD helper; OG image
  dimensions corrected to match the asset; dead `keywords`/`other` tags dropped.
  **Performance:** populated `next.config.ts` (`removeConsole` in prod,
  AVIF/WebP, `next/image` breakpoints aligned to the grid, `poweredByHeader:
  false`); fixed a `requestAnimationFrame` leak in `ScrollLayout` (Lenis loop
  never cancelled on unmount); `HomeView` is now a Server Component with the
  animation demo split into the `HomeShowcase` client leaf; added
  `<ReducedMotion>` (honours `prefers-reduced-motion` via react-spring's global
  `skipAnimation`); removed a per-frame `console.log` from the demo; added
  `app/loading.tsx` / `error.tsx` / `not-found.tsx`. See [[decisions-log]]
  ADR-0010, [[seo-metadata]], and [[environment-variables]].
- **Animation engine — lint pass** — cleared all 13 pre-existing ESLint problems
  in the engine (2 errors + 11 warnings), an authorized engine edit (ADR-0009).
  `isMobileDisabled` now takes an optional `viewportWidth` argument, so the
  `active` memos in `<Spring>` / `<Hover>` / `<Inview>` / the trigger hooks
  depend on it genuinely. Added missing `disableOnMobile` effect deps; fixed a
  `trigger.current`-in-cleanup hazard in `<Hover>`; ref-stabilised `<Handle>`'s
  transition effects. **API change:** `useProgressTrigger` now returns `progress`
  as a `RefObject<number>` (read `.current`) instead of a render-time ref read —
  no consumer was affected (`<ProgressTrigger>` discards the return).
- **Animation engine — performance refactor** — fixed load issues that scaled
  with the number of animated components. Added `src/lib/animation/ticker.ts`, a
  single reference-counted `requestAnimationFrame` loop; `useLoop` (and all loop
  hooks) now subscribe to it instead of each starting its own rAF. `useWindowWidth`
  / `Height` / `Size` now share one debounced `resize` listener via a
  `useSyncExternalStore` store (the `debounceDelay` param was dropped — unused).
  `useDynamicInView` rewritten without the per-render `Proxy`/observer churn.
  Fixed a stale-closure bug in `useLoop`. `mode="forward"` scroll listeners made
  `passive`. This was an **authorized edit to `#do-not-modify` engine files** —
  hard rule #2 amended. See [[decisions-log]] ADR-0009 and [[animation-system]].
- **`spring-text-engine` updated** — bumped `^0.1.3` → `^0.1.5` (latest). The
  public API, types, and dependencies are unchanged between these versions
  (verified) — an internal-only patch bump, no code changes required.
- **Adaptive scaling grid added** — a root-font-size scaling system landed in
  `src/components/common/grid/` (`<AdaptiveGrid>` + `useAdaptiveGrid` hook +
  `grid.config.ts`), with `vw` media queries in `globals.css` for scale-down.
  It was dropped into `common/` as a `styled-components` system; ported to the
  project stack — config-driven TS + CSS-only Tailwind, no `styled-components`.
  The unused dropped files (`colors.ts`, `fonts.ts`, `utils.ts`, `index.ts`,
  the `styled-components` `grid.tsx`) were removed. Mounted via `<AdaptiveGrid>`
  in the root layout. See [[components/common]] and [[decisions-log]] ADR-0008.
- **Vault created** — `obsidian/` Obsidian vault initialised as the project's
  second brain. Architecture, frontend, and workflow docs populated. See [[decisions-log]] ADR-0001.
- **Root README rewritten** — replaced `create-next-app` boilerplate with a real
  project README that points into this vault.
- **`generic-layout-prompt.md` moved** — relocated from repo root to
  `obsidian/workflows/` as [[generic-layout-prompt]].
- **Navigation convention resolved** — standard `next/link` confirmed; the unbuilt
  `<AnimLink>` / `useAnimRouter()` convention dropped. See [[decisions-log]] ADR-0005.
- **Docs consolidated into the vault** — `project-specs.md` deleted (decomposed into
  vault notes + new [[environment-variables]]); `text-engine-docs.md` moved in as
  [[text-engine-reference]]. `AGENTS.md` rewritten as a thin shim; `.cursorrules`
  repointed to `@AGENTS.md`. The vault is now the single source of truth.
  See [[decisions-log]] ADR-0006.
- **Vault renamed & restructured** — vault folder `getlayers.io/` → `obsidian/`;
  number prefixes dropped from section folders (`00-meta` → `meta`, etc.). Project
  name standardised to **`next16-claude-starter`** across docs and `package.json`.
- **Components linked to docs** — every file in `src/components/` now carries a
  `// 📖 Docs:` pointer comment to its catalog note, so agents can jump from code
  to docs and back.
- **Vault workflow automated** — added `.claude/settings.json` with `SessionStart`,
  `UserPromptSubmit`, and `Stop` hooks that make agents read the vault first,
  follow the relevant guide, and update docs after every change — with no manual
  reminder. See [[decisions-log]] ADR-0007 and [[ai-agent-guide]].
- **Cookie component replaced** — the `react-cookie-consent`-based `cookie.tsx`
  was replaced by an in-house `Cookie/` component (banner + category preferences
  modal + Zustand store). `react-cookie-consent` removed from dependencies. The
  component shipped using `styled-components` + an external design system; it was
  ported to the project stack — Tailwind v4 tokens and `@react-spring/web` motion.
  Mounted via `<LazyCookie>`. See [[components/common]].
- **Fixed TextEngine spring type mismatch** — the `mode="once"` heading in
  `views/home.tsx` mixed `lineIn={{ y: 0 }}` (number) with `lineOut={{ y: "100%" }}`
  (string), throwing *"Cannot animate between _AnimatedString and _AnimatedValue"*.
  Changed to `y: "0%"`. The buggy pattern in [[text-engine]] / [[text-engine-reference]]
  examples was corrected and a type-matching gotcha note added.

## Project baseline (git history)

| Commit | Description |
|--------|-------------|
| `94b0870` | feat: update starter |
| `5280ef2` | fix: linter errors & build |
| `b2b84e6` | initial — `next16-claude-starter` scaffold |

> [!note]
> The starter shipped with: Next.js 16.2, React 19.2, Tailwind v4, `@react-spring/web`,
> `spring-text-engine`, Lenis, and Zustand. See [[tech-stack]] for the current state.
