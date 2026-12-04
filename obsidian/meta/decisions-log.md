---
tags: [meta, decision]
updated: 2026-10-29
---

# Decisions Log (ADRs)

Architecture Decision Records. Each entry captures a choice, its context, and its
consequences. Use [[templates/adr-note]] for new entries. Newest first.

---

## ADR-0025 — Pinned scrubs read Lenis's fractional scroll

- **Status:** Accepted
- **Date:** 2026-10-29

**Context.** Moving the cursor after a short scroll made the hero's pendant
and cards twitch. No frames were dropped (17 ms throughout). Lenis eases the
last pixels of a scroll over many frames, but the browser rounds
`window.scrollY` to whole pixels. The hero's progress, read from the track's
`getBoundingClientRect`, therefore moved 0.7 px, then 0, then 0.7 px. The
cursor tilt on top of it moved every frame, and the mix read as a twitch.

**Decision.** A scrub whose content is pinned reads `smoothScrollY()`
(`lib/animation/smooth-scroll-y.ts`): Lenis's `animatedScroll`, with a fallback
to the native value when there is no Lenis or the two are more than 2 px apart.
`HeroMotion` and `FeaturedMotion` do this through `smoothTop(rect.top)`.

**Consequences.**
- The tail of a scroll is continuous. Measured on a card after a 4-notch
  wheel scroll: a smooth decay instead of alternating 0.7 px / 0 steps, with
  one 0.6 px snap left as Lenis lands.
- Elements that move with the page (the collections and philosophy
  parallaxes, `useScrollProgress`) keep the rounded value, because the
  browser places them at it. Mixing the two there would set a parallax layer
  off its own frame by up to a pixel.

---

## ADR-0024 — Display headings share one letter-by-letter blur entrance

- **Status:** Accepted
- **Date:** 2026-10-29

**Context.** Each block entered its headings its own way:
- the hero and collections with line masks rising from behind their edge;
- the featured title with a rise on the pin's entry;
- the philosophy rows with rises scrubbed on the section's entry.

The brief asked for one entrance across all of them: letter by letter, out of
a blur, quicker to start and slower to settle than the first version tried on
the hero.

**Decision.**
- One preset, `LetterReveal` (`components/common/letter-reveal.tsx`), over
  `spring-text-engine`, per the project's text-animation rule.
- Opacity and blur only, and nothing moves: 24 ms stagger, 1300 ms on
  `easeOutExpo`, from 0.28 em blur.
- Lines are the caller's, one engine per line. Multi-line headings offset each
  line by the letters before it, so the run carries on.
- It plays `once`, in view. The hero is gated on the preloader instead (an
  invisible copy holds the box until then).
- Philosophy rows start 160 ms apart in reading order (`HEADING_DELAY`),
  replacing their scrubbed rises.
- Mixed-face words are kept whole by passing spaces as no-break spaces and
  laying the engine's container out as `block! whitespace-nowrap`.

**Consequences.**
- Heading lines no longer wrap. Every heading here is set as explicit lines,
  and each was checked to fit at 375.
- A heading that must wrap would need another approach.
- The old line masks (`RevealLine`, collections' `MaskedLine`) are gone.
  `Masked` remains for the burger menu labels.
- **Amended the same day.** Lines take a `direction` (`forward`, `backward`,
  `centre`), still within the engine: a negative stagger, and a split into two
  inline engines. Copy that changes in place (the hero's frame 3) is a
  `HeroTextSwap`. The outgoing copy dissolves whole, by a spring on the block,
  not per letter. The incoming copy remounts its engines so their `once`
  entrance replays. `mode="manual"` stays unused.

---

## ADR-0023 — Featured rings: black-tent studio, polished opaque metal, Neutral tone mapping

- **Status:** Accepted
- **Date:** 2026-10-29

**Context.** Once the stage panel turned black, the rings' metal read as
plastic. Three causes:
- The gold reflected the hero's cream studio (`LIGHT_STUDIO`), which is lit
  almost everywhere, so a band came out one even, milky tone.
- AgX greyed the highlights, so on black the rose gold read as brown.
- The side rings faded by alpha. A see-through band showed its own far side
  and read as smoked glass.

**Decision.**
- `createStudioEnvironment(renderer, rig)` takes a `StudioRig`. The rig holds
  the panels, the sky ramp, the gain, the cube size and the softbox feather.
  The hero keeps `LIGHT_STUDIO`, unchanged. The rings use `DARK_STUDIO`: a
  near-black room lit by large softboxes and two tall strips, with dark gaps
  between them. One box stands in front, because the face of the band toward
  the viewer reflects what is behind the camera. The cube is 512 and the
  feather is crisp (0.12).
- The rings get their own metals (`RING_METALS` in `rings-scene.ts`):
  near-measured colours and roughness 0.05–0.07. The shared presets stay
  tuned for the hero.
- The rings' renderer uses `NeutralToneMapping`; the hero keeps AgX. The gems
  were re-checked under Neutral and hold up.
- Ring metal is opaque and fades toward black instead of by alpha. The fade
  is a multiply of the final colour after tone mapping (`uRingFade`). On the
  black panel that matches the gems' alpha fade. A first cut faded
  `envMapIntensity` instead, but highlights past 1 still tone-mapped near
  white: bands stayed bright while their stones went out.

**Consequences.**
- The fade relies on the panel being black. If the panel colour changes,
  go back to alpha with a depth pre-pass.
- The Cycles posters were rendered in the light studio, so they no longer
  match exactly during the short handover before the canvas is ready.
  Re-render them with a matching dark rig if that handover becomes visible.

---

## ADR-0022 — Featured rings: a 3D strip drawn by one canvas that follows the DOM placement

- **Status:** Accepted (amended the same day)
- **Date:** 2026-10-29

**Context.** The featured stage turned three photographs of one ring through
three slots with a cyclic trajectory driven by the pin. The brief replaced them
with the five 3D rings from `rings.blend`, each spinning on its own axis with
the scroll. The first cut kept the cycle (5 rings, smoothed stops at each
state). The follow-up asked for a strip instead: no ring left of the first or
right of the last, no stops, already moving as the block arrives, still moving
as it leaves, and a little more room between the rings.

**Decision.**
- Placement is a **linear strip**: `ringOnStrip(i − strip, spread)`, which gives
  the centre at 0, the side slots at ±1, and a fade-out to ±1.5.
- `strip` is published by `FeaturedMotion`. It is linear in scroll across the
  whole time the block is on screen: 0 → 4 over the pin, the same rate
  before and after, and clamped to ±1.5 past the ends. Linear, not smoothstepped
  per step, so the strip never stands still.
- The side slots sit 15% further out (`SPREAD_OPEN`).
- One WebGL canvas covers the stage. Each frame it is handed the same
  placements the DOM posters use — screen centre, size and opacity per ring —
  and only draws, so the 3D rings and posters cannot drift apart. One canvas
  rather than one per ring: five WebGL contexts would multiply environment
  bakes and GPU memory.
- The spin is `−(i − strip) × 2π × 0.25`: a quarter turn per slot, measured
  from each ring's distance to the centre, so a ring dead centre faces the
  three-quarter view the posters are rendered in. A full turn per slot read as
  too busy.
- Each ring has its own fixed lean (`pose`: roll about the view axis, plus a
  pitch on the rest tilt), so the strip reads as pieces set down by hand. It is
  data, not motion, and the posters are rendered with the same lean.
- Opacity is a per-ring material uniform on materials created `transparent`
  once, so fading never recompiles.
- The scene loads when the block is 1.5 viewports away and redraws only when
  the strip or the spread changes.
- Each step takes 0.8 viewport, so the pin is 3.2 viewports of travel.

**Consequences.** Adding or removing a ring means a GLB, a poster and a
`featuredViews` entry, and the step count follows. Two three.js contexts can be
live on the page (the hero pendant and the rings), each with its own
environment bake. They never render at the same time, because each is gated
on its own section being in view.

---

## ADR-0021 — Gems see a photographed room; physical optics (locomotive.ca reference)

- **Status:** Accepted (third revision, same day)
- **Date:** 2026-10-29

**Context.** The brief asked for the stones to break up light like the ring on
locomotive.ca, whose stone looks photographed: every facet carries soft tonal
variation and texture. That site fakes it by sampling a blurred studio photo
(`studio_blur_small.jpg`) with a per-channel offset, plus noise and bloom.
Three attempts with procedural light were rejected as unrealistic:
1. Exaggerated optics (diamond dispersion 0.08, saturation boost, grain) in
   front of a hard-edged rig of strips and glints. Facets came out flat, hard
   cut, and full of rainbow shards.
2. Physical optics with a blurred, soft-edged rig. Still flat fills; the
   emerald broke into mint-and-black shards.
3. A screen-derivative ("ray-cone") softening of the seams. The derivatives
   jump across triangle edges, so it drew a wireframe.

The root cause was twofold. A procedural room is too clean. And with an
orthographic view and an infinitely distant room, every pixel of a flat facet
reads the same texel, so each facet is one flat colour.

**Decision.**
- The stones sample a **photographed room**: Poly Haven `hotel_room` (CC0), the
  1K EXR Blender ships as `interior.exr`, served from `public/env/`. A dark
  studio (`studio_small_01`) was tried and turned the stones near-black on the
  cream page.
- The room is a **finite sphere** around the stone (`roomRadius`). The exit
  point decides where the cube is read, so each facet holds a gradient. Facets
  carry a faint **polish waviness**.
- **Soft radiance ceiling** (`envKnee`). The window would otherwise bleach the
  emerald to white. The room is turned (`envYaw`) so the window lights the piece
  from the side, like a key light, instead of mirroring straight back off the
  table.
- **The emerald sees the room in grey** (`envSaturation` 0; diamonds 0.3).
  In full colour, the room's yellow chair, wood floor and blue window mixed
  through the green into olive and brown — "swampy". Jewellery is shot in a
  neutral studio so the stone alone colours the light; this is the same.
  Its refraction is also read well blurred (mip 2.4), so furniture becomes
  soft light and shade instead of recognisable islands.
- Optics stay physical: diamond dispersion 0.044, emerald 0.014, `fire` = 1.
- The gold keeps the procedural Blender studio (PMREM), now with soft, uneven
  variation and feathered softboxes. No bloom pass (optimize-3d-scene §7).

**Consequences.** One more request at load (189 KB EXR), fetched in parallel with
the GLB. The live stones differ from the Cycles posters, which show only
behind the preloader and to bots. Mobile traces three rays per gem pixel. **Do
not return to procedural light for the stones, or to exaggerated
dispersion** — every such attempt read as computer-generated.

---

## ADR-0020 — The hero pendant is a three.js scene with ray-traced gems over a Cycles poster

- **Status:** Accepted
- **Date:** 2026-10-29

**Context.** The hero's centrepiece photograph (a pearl pendant) was replaced by
an emerald pendant modelled in Blender (`assets-source/pendant-emerald.blend`),
and the brief was for the site to look like its Cycles renders. three.js's
`transmission` refracts once and shows what is behind the mesh, which turns a
brilliant cut into a grey lens — the dark-and-bright facet pattern and the fire
come from internal reflections.

**Decision.**
- Plain `three` (no React Three Fiber): the scene is one imperative class owned
  by one leaf component, and it already has a render loop to join — the shared
  ticker.
- Gems use a custom ShaderMaterial that traces internal reflections against a
  `three-mesh-bvh` BVH of the stone. Gold is `MeshPhysicalMaterial`. Both
  reflect the Blender preview studio, rebuilt as geometry and baked to a cube
  map at load, so no HDR file ships. Tone mapping is AgX to match Blender.
- The chain is one link mesh instanced 373 times (`EXT_mesh_gpu_instancing`):
  one draw call, 273 KB GLB with meshopt.
- A Cycles render in the exact framing is the poster. Bots, no-WebGL-2 browsers
  and first paint see it; the scene fades in over it once compiled. The
  framing is two CSS custom properties next to the box size, so one breakpoint
  moves both.
- The preloader waits for the scene (capped at 6 s).

**Consequences.** `three` + `three-mesh-bvh` add a lazily loaded chunk; nothing
three-related loads for bots. The gem look depends on the studio, not on the
gold around the stones (the shader only sees the environment), so gems carry a
small gain over Blender's values, tuned against the posters. Changing the model
means re-exporting the GLB and re-rendering both posters — see [[utils]].
Performance work on it goes through the `optimize-3d-scene` skill.

---

## ADR-0019 — The hero is measured in a viewport-proportional design unit

- **Status:** Accepted
- **Date:** 2026-08-06

**Context.** The hero is a radial composition laid out against a 1440x800 Figma
frame, and the brief requires it to hold "the same visual size relative to the
viewport" at 1440, 1920 and 2560. The starter's rem grid cannot deliver that
here: below 1440 it tracks the viewport, but its 1440–1920 band is calibrated to
a *1920-wide* design, and above `GRID_BASE_WIDTH` `useAdaptiveGrid` damps the
scale-up with `coef = 0.6666`. A rem-based cluster would therefore shrink
relative to the viewport at 1920 and grow only two-thirds as fast beyond it.
Worse, any non-uniform vertical scheme turns the cluster's circle into an
ellipse.

**Decision.** The hero is sized in `--raw-unit-design: calc(100vw / 1440)` — one
Figma pixel. `--spacing` is bound to it, so every Tailwind spacing utility takes
the Figma number directly (`top-26`, `w-350`, `gap-48`). The cluster is centred
on the viewport and the chrome is anchored to the nearest edge. The rem grid is
left untouched for the rest of the app.

**Consequences.** Verified proportional: card width is 7.319% of the viewport and
cluster radius 14.082% at all three widths, with the cluster centre landing
exactly on the viewport centre. Type in the hero scales with viewport width
rather than with the rem grid, so the hero deliberately does not share the
global scaling curve — a section built from a 1920 design must not copy this.

---

## ADR-0018 — Hero tokens are authored locally; the Figma file has no Variables

- **Status:** Accepted
- **Date:** 2026-08-06

**Context.** [[design-system]] requires every colour, radius and type value to be
a token, and the usual practice is to mirror the design file's variable names so
the two stay legible against each other. `get_variable_defs` returns `{}` for all
three hero frames — the file binds no Figma Variables at all, only raw fills.

**Decision.** The hero palette and type scale are authored as Tier 1 primitives
in `globals.css` with a comment naming the Figma frame each value came from, and
promoted through Tier 2 roles as normal. Names are ours, chosen by purpose.

**Consequences.** There is no name-level link back to Figma, so a value changed
in the design will not announce itself — it has to be re-read from the frame.
If Variables are added to the file later, the Tier 1 block is the single place
to reconcile. Radii and gutters carry `corner-` / `gutter-` role prefixes so the
Tier 2 names do not collide with the `--radius-*` / `--spacing-*` bindings.

---

## ADR-0017 — A skill states its preconditions and its own internal conflicts

- **Status:** Accepted
- **Date:** 2026-07-24

**Context.** `optimize-3d-scene` (ADR-0016) was run for the first time on a real
scene outside this repo — a raw WebGL project, no three.js, no scroll. The fix
order held up; what cost hours was everything the skill left implicit. Ranked by
time burned:

1. **§0 could not be executed at all.** `renderer.info.render` /
   `.programs.length` exist only on `THREE.WebGLRenderer`, yet the skill's own
   title says "three.js / WebGL". The agent had to invent instrumentation before
   it could take a baseline.
2. **The measurement environment was never stated**, and all three failure modes
   fired: dev-mode numbers are invalid (eager chunk serving faked a §1 failure;
   Strict Mode's double-mount faked 2 listeners and a halved frame rate), a
   stale `next start` on the port served 500s that read as a code bug, and
   `waitUntil: "networkidle0"` never fires against `next start`.
3. **§1 actively breaks §3.** `dynamic(ssr: false)` means the scene cannot
   compile until after hydration; on Regular 3G + 4× CPU programs linked at
   5.0 s against a loader that lifted at 2.36 s. Two correct steps, silently
   contradicting each other.
4. **§3's stall list was GPU-only** — all four causes shader/texture/target —
   but the worst stall measured was a 3.9 s main-thread CPU decode. Workers
   appeared nowhere in the skill.

Plus four smaller ones: the `as="fetch"` preload credentials trap (only
`use-credentials` + `include` dedupes; the other pairings silently
double-download), §5's `1000/30` actually measuring ~26 fps because of how the
ticker throttles, §7's "cut the sparse end" having no lever on a *baked* point
buffer, and §13's `lvh` being read as applying to the layout when it is for the
canvas only.

**Decision.** Fold all of it back into the skill, and adopt two rules for how
this and every future skill is written:

- **A step states its preconditions.** §0 now ships a `getContext` hook that
  gives a raw WebGL scene the counted equivalents of `renderer.info`
  (`draws` / `verts` / `links[]` timestamps / captured `attrs`), and a
  *measurement environment* block: production build, kill the old server first,
  `waitUntil: "load"`, and — because SwiftShader is not a GPU — only counted
  quantities transfer, never absolute fps.
- **A step names where it fights another step.** §3 now carries the §1 conflict
  explicitly, with the measurement that exposes it (link timestamps vs handoff
  time) and the fix (preload the data from the HTML; gate the loader on
  scene-ready, not on a duration).

Also added: §3 gains a fifth stall cause (CPU decode → Worker, with
transfer-in-both-directions) and the preload-credentials warning; §5 states the
~26 fps reality; §7 requires a decile ordering check before truncating a baked
buffer; §13 splits canvas `lvh` from content `dvh`; §1's poster is rejustified
(crawler screenshots and the no-WebGL fallback — *not* layout stability) with
two crops for tighter-axis framing and the `headers()` → `○`→`ƒ` prerender
trade-off named.

**Consequences.** The skill now works on a scene with no three.js in it, and its
first section can be executed instead of merely read. The cost is a longer §0 —
an agent must build instrumentation and a production build before touching
anything — which is the correct tax: every number the skill asks for later is
worthless without it. Deliberately kept unchanged, because the field run
confirmed them: the cheapest-first ordering, the canonical-file table, and
"don't invent new shapes; port these" — the `device.ts` port dropped in clean
and is most of why that run went as fast as it did.

---

## ADR-0016 — Skills are registered in the vault, not just dropped in `.claude/`

- **Status:** Accepted
- **Date:** 2026-07-24

**Context.** The first Claude Code skill for this starter —
`optimize-3d-scene` — arrived as a folder under `.claude/skills/`. A skill there
is discoverable to Claude Code *at runtime*, but it is invisible to the vault:
nothing in `obsidian/` said it existed, when to reach for it, or how it relates
to the hard rules. That contradicts ADR-0006 (the vault is the single source of
truth) and leaves the invocation decision to model judgement — exactly the kind
of thing this project pins down in writing. A performance request on a
scene-carrying project would otherwise get whatever fix order the agent invented
that day, when the skill exists precisely because the order matters (audit →
bot path → tiering → prewarm → visibility gate → budgets → fill).

**Decision.** A skill is only "installed" once it is registered:

1. The skill lives at `.claude/skills/<name>/`.
2. A vault note under `workflows/` documents what it does, its trigger
   conditions, and how it maps onto this project's primitives.
3. It is linked from [[README]]'s Map of Content and from the skills table in
   [[ai-agent-guide]].
4. If invocation should be non-optional, the routing rule goes into AGENTS.md's
   hard rules — the shim every agent reads first.
5. It is logged in [[changelog]].

For `optimize-3d-scene` this became **hard rule #11**: a performance / jank /
pre-ship request **and** a three.js or WebGL scene in the project → invoke the
skill and follow its order. The vault note [[optimize-3d-scene]] additionally
maps the skill's canonical patterns (which reference an external workspace) onto
what the starter already ships — the shared ticker (ADR-0009) for its one-rAF
rule, `isBot()` (ADR-0010) for its bot path, the Lenis store for scroll, the
in-view hooks for its render gate — so following the skill does not produce a
second copy of infrastructure that exists.

**Consequences.** Skill invocation becomes a documented rule rather than a guess,
and the routing survives model, tool and session changes because it lives in
AGENTS.md and the vault, not only in the skill's own `description`. The cost is
one extra note plus two index edits per skill — the same tax every component and
hook already pays. The starter still ships **no `three` dependency**
([[tech-stack]] unchanged); rule #11 is dormant until a project adds one. A
wrong vault path inside the skill (`obsidian/Meta/…`, plus an `open-questions.md`
this vault does not have) was corrected as part of registering it — registration
is also the moment a skill gets checked against reality.

---

## ADR-0015 — Strict three-tier design-token naming convention

- **Status:** Accepted
- **Date:** 2026-07-17

**Context.** ADR-0004 made tokens the styling currency but never said what a token
should be *called*. The starter shipped two tokens (`--background`,
`--foreground`) and no grammar, so every project built from it would invent its
own — defeating the point of a shared starter, since an agent moving between
projects could not predict a token name without reading `globals.css`. Reference
taken from [Mavik Labs — *Design Tokens in Tailwind v4*](https://www.maviklabs.com/blog/design-tokens-tailwind-v4-2026/)
(three tiers: primitive → semantic → component).

**Decision.** Adopt the three-tier model with an explicit grammar, documented in
[[design-system]] and codified as AGENTS.md hard rule #4:

| Tier | Grammar | Lives in |
|------|---------|----------|
| Primitive | `--raw-<category>-<name>[-<shade>]` | `:root` |
| Semantic | `--<role>[-<variant>][-<state>]` | `:root` |
| Component | `--<tw-namespace>-<component>[-<property>]` | `@theme inline` |

- Only Tier 1 holds literals; Tier 2 names purpose, never appearance; Tier 2 is
  the themeable layer (dark mode overrides there). No tier may be skipped.
- Every `@theme inline` entry is exactly `--<namespace>-<role>: var(--<role>)`.
  `inline` is load-bearing — it inlines the `var()` into each utility so Tier 2
  overrides cascade; binding a literal freezes the value and breaks theming.
- Tier 3 stays rare by design (ADR-0012 prefers a React component).

**Two deliberate deviations from the reference article**, both verified against
`tailwindcss` v4.3.3 by compiling a probe stylesheet:
1. The article names primitives `--color-blue-500`. We prefix them `--raw-*` and
   keep them out of `@theme` — under Tailwind v4 a `--color-*` entry *generates
   utilities*, so naming primitives that way would emit a `bg-blue-500` for every
   raw value and let markup bypass the semantic tier.
2. The article lists `--duration-fast` / `--duration-normal` next to `--ease-*`.
   **There is no `--duration-*` namespace in Tailwind v4** — the probe confirmed
   `duration-fast` compiles to nothing and the variable is not even emitted from
   `@theme inline`. Durations therefore stay Tier 2 only, consumed as
   `duration-[var(--duration-fast)]`. (`--ease-*` *is* a real namespace and is used.)

Retrofit is **minimal and unopinionated**: the existing background/foreground
tokens were restructured into the tiers, and the primitives/durations/`--ease-entrance`
/`--leading-display` they imply were added. **No brand palette was invented** —
the convention is the deliverable; projects add `--raw-color-brand-*` themselves.

**Consequences.** Token names are now predictable across every project from this
starter. This **amends ADR-0004**, which said only that new values go in
`globals.css` first — they must now also follow the tier grammar. `globals.css`
grew a documented tier structure but stays bounded (ADR-0012). Existing markup is
unaffected: `bg-background` / `text-foreground` still resolve, since the Tier 2
names and `@theme` bindings kept their public names.

---

## ADR-0014 — Narrow CSS-transition exception for trivial state changes

- **Status:** Accepted
- **Date:** 2026-07-17

**Context.** ADR-0002 banned CSS transitions outright to force every motion
through the spring layer. In practice the ban's cost lands hardest where its
benefit is lowest: a nav link fading its colour on hover had to become a client
component wrapping `<Hover>` with a spring config, to animate one property that
no user will ever interrupt or perceive as physical. The rule pushed teams toward
either boilerplate or quiet rule-breaking.

**Decision.** Keep hard rule #1 for all real motion; carve out one narrow,
condition-bound exception. CSS `transition-*` is allowed **only** for simple,
discrete state changes — `hover:` / `focus-visible:` / `active:` colour, opacity,
border-colour, underline, and small decorative nudges — subject to three
conditions, all required:

1. **Token-backed timing** — `duration-[var(--duration-fast)] ease-entrance`; raw
   ms/cubic-bezier values remain banned by hard rule #4.
2. **`transition-*` only** — `@keyframes` stay banned outright. Anything long
   enough to need keyframes is long enough to deserve a spring.
3. **Utilities only** — the transition lives in `className`, never in a CSS file
   (ADR-0012).

Everything scroll-driven, revealing, layout-affecting, staggered, orchestrated,
or interruptible remains spring-based; text remains [[text-engine]]. Anything
past the allowed list is `<Hover>`.

**Consequences.** A hover colour change no longer needs a client component — the
common case gets cheaper and the spring layer keeps the cases it is actually good
at. This **amends ADR-0002**, whose "CSS transitions are banned" is now "CSS
keyframes are banned; transitions are limited to the list above". The exception is
deliberately narrow and enumerated rather than a judgement call ("simple
animations") so it cannot erode into general CSS animation. `--raw-duration-*` /
`--duration-*` / `--ease-entrance` tokens exist to serve it (ADR-0015).
[[animation-system]], [[design-system]], and [[ai-agent-guide]] updated to match.

---

## ADR-0013 — `<Inview>` self-observe fix; spring components honour resize

- **Status:** Accepted
- **Date:** 2026-06-07

**Context.** `<Inview>` only animated when an external `trigger` ref was passed.
Without one it never revealed. Root cause: `useDynamicInView` returns its target
attachment as a **callback ref** (`setNode`) in the first tuple slot, but
`in-view.tsx` destructured it as `inViewRef` and wrote `inViewRef.current = node`
in the JSX `ref` callback — assigning `.current` to a function instead of calling
it. `setNode` never ran, the observed `node` stayed `null`, and with no `trigger`
the observer had nothing to watch (`trigger?.current ?? node` → `null`). With a
`trigger` it worked only because `trigger.current` bypassed the dead `node` path.
TypeScript flagged this at build time (`Property 'current' does not exist on type
'TargetRefCallback'`), so the build was already failing.

Separately, `<Inview>`, `<Spring>`, and `<Hover>` tracked `width`
(`useWindowWidth()`) as a `useMemo`/`useEffect` dependency to re-evaluate mobile
gating on resize, but never passed it to `isMobileDisabled()` — so the value was
genuinely unused (ESLint `react-hooks/exhaustive-deps` warning) **and** resize
re-evaluation silently did nothing; the check always read `window.innerWidth` at
call time.

**Decision.** This is the second authorized edit to the `#do-not-modify` engine
(after ADR-0009). Two corrections:
1. In `in-view.tsx`, call the callback ref — `setInViewNode(node)` — instead of
   assigning `.current`, so the component observes itself when no `trigger` is
   given.
2. Pass the React-tracked `width` into every `isMobileDisabled(value, width)`
   call across `in-view.tsx`, `spring.tsx`, and `hover.tsx`. This is the
   documented second parameter of `isMobileDisabled` and makes the `width`
   dependency meaningful, fixing resize re-evaluation and clearing the lint
   warnings.

**Consequences.** `<Inview>` now works standalone (the common case). `yarn build`
and `yarn lint` are both clean (0 errors, 0 warnings). The springs folder remains
`#do-not-modify` by default — these were explicitly signed-off bug fixes.

---

## ADR-0012 — Styling lives in utilities and components, not `globals.css`

- **Status:** Accepted
- **Date:** 2026-05-22

**Context.** ADR-0004 made design tokens the styling currency and ruled that
"new values must be added to `globals.css` first." Combined with the
design-system guidance to *"extract repeated multi-class patterns to
`@layer components`"*, the path of least resistance for any repeated visual
pattern became a named class in `globals.css`. On an animation-heavy,
multi-section marketing site that grows the file without bound — a single
global stylesheet accumulating hundreds of component-specific classes that are
never deleted when their component is. The fix is a placement rule, not a
file-splitting trick: splitting `globals.css` into many files only spreads the
same bloat.

**Decision.** Styling follows a strict placement order; `globals.css` stays
bounded by design.

- One-off styling → **Tailwind utilities** in `className`. Nothing enters CSS.
- A repeated pattern with markup/structure/props → a **React component**
  (`components/ui/`), *not* a CSS class. This is the default answer to "this
  looks repeated" — e.g. an eyebrow label with a `::before` dot is an
  `<Eyebrow>` component, not a `.label-eyebrow` class.
- A repeated pure-utility combo with no structure → a Tailwind v4 `@utility`.
- `@layer components` is reserved **strictly** for what utilities and
  components genuinely cannot express: pseudo-elements (`::before`/`::after`),
  third-party DOM overrides (`!important` on library markup), complex
  descendant/state selectors.
- `globals.css` only ever holds: `@import`, tokens (`:root` + `@theme`), base
  element resets (`@layer base`), and the narrow `@layer components`
  exceptions above. If it grows past that, something was misplaced.
- CSS Modules were considered and **rejected** — a second styling mechanism
  for the rare bespoke-CSS case is not worth the extra mental model when
  motion is spring-based (no keyframes — ADR-0002) and utilities + components
  cover everything else.

**Consequences.** `globals.css` stays a few-hundred-line file indefinitely.
"Repeated thing" pressure now pushes toward React components — which the
project wants anyway. This **amends ADR-0004**: design *tokens* still go in
`globals.css` first, but component-specific *classes* no longer do.
[[design-system]] and [[component-conventions]] updated to match.

---

## ADR-0011 — API layer: `app/api` route handlers, secrets server-side

- **Status:** Accepted
- **Date:** 2026-05-22

**Context.** The starter had no API layer. It needs a convention for reaching
external services that keeps secret keys off the client and gives endpoints a
consistent shape.

**Decision.** External calls go through Next.js Route Handlers —
`src/app/api/<resource>/route.ts`:
- **The handler owns the work** — business logic, multiple upstream calls,
  filtering, and reading secret env vars all live in `route.ts`. No mandatory
  passthrough service layer; extract shared code only when genuinely reused.
- Secrets are safe in handlers because `route.ts` is never bundled to the
  browser. Secret env vars are **unprefixed**; `NEXT_PUBLIC_` only for
  browser-safe values.
- Every endpoint: validates input with `zod`, returns the `{ data }` /
  `{ error }` envelope via the shared `handle()` wrapper (`src/lib/api/`), runs
  on the Node runtime (not Edge).
- `src/env.ts` validates env with zod — `publicEnv` vs `getServerEnv()`.
- Client Components fetch via `apiFetch` (`src/lib/api-client.ts`), same-origin
  only. Render-time data is read in Server Components.
- Added `zod`. The example endpoint is `app/api/contact/route.ts`.
- Codified as **AGENTS.md hard rule #9**.

**Consequences.** A clear, secret-safe API convention (full note:
[[api-architecture]]). Server Actions were considered for mutations but
deferred — for now everything goes through `app/api`. The choice can be
revisited if forms need progressive enhancement. First server dependency
(`zod`) and first server-only env var (`CONTACT_ENDPOINT`) now exist.

---

## ADR-0010 — SEO & performance hardening

- **Status:** Accepted
- **Date:** 2026-05-21

**Context.** A review found gaps that would hurt a production marketing site:
`metadataBase` defaulted to `null` (relative OG/canonical URLs never resolved to
absolute — broken social previews); `themeColor` sat on the deprecated metadata
field; there was no `robots.txt`, `sitemap.xml`, or structured data; the
`next.config.ts` was empty; `ScrollLayout` leaked a `requestAnimationFrame`
loop; the home view was a top-level `"use client"` (violating hard rule #6);
and the animation-heavy starter ignored `prefers-reduced-motion`.

**Decision.**
- **Site config.** `src/lib/site.ts` (`siteConfig`) is the single source of
  truth for SEO, fed by `NEXT_PUBLIC_SITE_URL` (fallback `http://localhost:3000`).
- **Metadata.** `metadataBase` is always set; `themeColor` moved to a
  `generateViewport()` / `viewport` export; dead `keywords` / `other` tags
  dropped; OG dimensions corrected to match the asset.
- **Crawlability.** Added `app/robots.ts`, `app/sitemap.ts`, and a JSON-LD
  `Organization`+`WebSite` helper rendered once in the root layout.
- **App Router files.** Added `loading.tsx` (enables streaming), `error.tsx`,
  `not-found.tsx`.
- **Rendering.** `HomeView` is a Server Component; client-only animation moved
  to the `HomeShowcase` leaf — models hard rule #6 instead of breaking it.
- **Reduced motion.** `<ReducedMotion>` calls react-spring's `useReducedMotion`,
  toggling the global `skipAnimation` — one app-root mount covers every spring
  and `spring-text-engine`. Chosen over per-component handling for its reach.
- **Build config.** `next.config.ts` now sets `removeConsole` (prod),
  AVIF/WebP, `next/image` breakpoints aligned to the adaptive-grid widths, and
  `poweredByHeader: false`. React Compiler is left as a documented opt-in (needs
  `babel-plugin-react-compiler`).
- Fixed the `ScrollLayout` Lenis rAF leak (cancel on unmount).

**Consequences.** Social/SEO metadata is correct in production once
`NEXT_PUBLIC_SITE_URL` is set. The first project env var now exists (see
[[environment-variables]]). `isBot()` stays available but is discouraged — it
opts routes out of static rendering; reduced-motion is the preferred lever (see
[[seo-metadata]]). React Compiler remains opt-in pending a dependency install.

---

## ADR-0009 — Shared animation ticker; authorized engine performance refactor

- **Status:** Accepted
- **Date:** 2026-05-21

**Context.** A performance review of the animation engine found load issues that
scale with the number of animated components on a page:
- `useLoop` started a **private `requestAnimationFrame` loop per hook instance** —
  N scroll-driven components meant N rAF loops, none of which ever stopped.
- `useWindowWidth` attached a **separate debounced `resize` listener per call** —
  one per spring component.
- `useDynamicInView` re-created its `IntersectionObserver` **on every render**
  (effect keyed on an unstable `options` object), and a dead `Proxy` branch
  created observers that were never disconnected.
- `useLoop`'s mount-only effect captured a **stale `onRender`**, so prop changes
  after mount were ignored.
All of this lives under `src/hooks/animation/` and `src/components/animation/springs/`
— `#do-not-modify` (ADR-0002).

**Decision.** With explicit user sign-off, apply a one-time performance refactor
to the protected engine, and introduce a shared, unprotected loop primitive:
- New `src/lib/animation/ticker.ts` — a single app-wide, reference-counted rAF
  loop (`subscribeToTicker`). It starts on the first subscriber, stops on the
  last, and throttles each subscriber independently. **Not** `#do-not-modify` —
  it is the supported extension point.
- `useLoop` now subscribes to the ticker and reads `onRender` / `framerate`
  through refs (fixes the stale-closure bug). Public signature unchanged.
- `useDynamicInView` rewritten without the `Proxy`: one observer, re-created only
  when the observed element or options actually change; exposes a callback ref.
- `use-window-size.ts` (not protected) now serves all three hooks from one
  debounced `resize` listener via `useSyncExternalStore`. The unused
  `debounceDelay` parameter was dropped.
- `mode="forward"` `scroll` listeners in `<Spring>` / `<Inview>` made `passive`.
- Hard rule #2 amended: the engine stays protected by default; changes require
  explicit sign-off.

**Consequences.** A page with N animated components now runs **one** rAF loop and
**one** resize listener instead of N of each, with no observer churn. Public
hook/component APIs are unchanged except `useWindowWidth`/`Height`/`Size`, which
no longer take a `debounceDelay` argument (no caller passed one). This **amends
ADR-0002's** do-not-modify scope.

A follow-up pass then cleared all 13 pre-existing ESLint problems in the engine
(also authorized): `isMobileDisabled` gained an optional `viewportWidth`
argument, missing `disableOnMobile` effect deps were added, a
`trigger.current`-in-cleanup hazard in `<Hover>` was fixed, `<Handle>`'s
transition effects were ref-stabilised, and `useProgressTrigger` now returns
`progress` as a `RefObject<number>` (no consumer affected).

---

## ADR-0008 — Adaptive scaling grid via root font-size

- **Status:** Accepted
- **Date:** 2026-05-21

**Context.** An adaptive scaling system was dropped into `src/components/common/`
to keep a rem-based design proportional across viewports. It shipped as a
`styled-components` implementation (`createGlobalStyle`, a `css` `media` helper,
`rm`/`em` helpers, plus `colors.ts` / `fonts.ts` / `utils.ts`). `styled-components`
is not a project dependency, and global CSS belongs in `globals.css` per ADR-0004.

**Decision.** Keep only the scaling behaviour; rebuild it to the project stack.
- **Scale down** (viewport ≤ largest breakpoint) — `vw`-based `html { font-size }`
  media queries in `globals.css`, inside `@layer base`.
- **Scale up** (viewport > largest breakpoint) — a `<AdaptiveGrid>` client
  component (`useAdaptiveGrid` hook) sets an inline `html` font-size at runtime,
  reusing the existing `useResizeLoop` render loop.
- Breakpoints live in `grid.config.ts` as typed config; the `globals.css` media
  queries mirror them and must be kept in sync (formula in both files).
- The dropped `styled-components` files were deleted, not committed.

**Consequences.** A rem-based layout now scales as one unit on every viewport.
`styled-components` stays out of the dependency tree. The breakpoint set is
duplicated across `grid.config.ts` and `globals.css` by design — the CSS-only
config rule (ADR-0004) forbids generating the media queries from JS.

---

## ADR-0007 — Automate the vault workflow with Claude Code hooks

- **Status:** Accepted
- **Date:** 2026-05-21

**Context.** The "read the vault first, follow the relevant guide, update the docs
after every change" workflow depended on the user reminding the agent each time.
Documentation drifts the moment it relies on memory.

**Decision.** Encode the workflow as Claude Code hooks in `.claude/settings.json`
(committed, team-wide):
- `SessionStart` — injects a pointer to read the vault first.
- `UserPromptSubmit` — on every request, reminds the agent to consult the relevant
  guide and to update docs for any change made.
- `Stop` — at the end of every turn, blocks **once** to confirm the vault was
  updated. A `${TMPDIR}` marker keyed by session id guarantees it blocks at most
  once per turn (no infinite loop).

**Consequences.** The documentation workflow is enforced without user prompting.
`.claude/settings.json` is now a tracked project file. Hooks are reviewable and
disableable via `/hooks`. New hooks take effect on the next session start (or after
opening `/hooks`). See [[ai-agent-guide]].

---

## ADR-0006 — The vault is the single source of truth

- **Status:** Accepted
- **Date:** 2026-05-21

**Context.** ADR-0001 left dense spec files (`project-specs.md`, `text-engine-docs.md`)
at the repo root alongside the vault, creating duplication — the same conventions
existed both as terse specs and as expanded vault notes, which would drift.

**Decision.** The vault is the **only** documentation source.
- `project-specs.md` — deleted; its content was already decomposed into the
  `architecture/` and `frontend/` notes (and `environment-variables.md`).
- `text-engine-docs.md` — moved into the vault as [[text-engine-reference]].
- `generic-layout-prompt.md` — moved into the vault (see ADR via [[changelog]]).
- Root keeps only thin shims: `AGENTS.md` carries the breaking-change warning and
  hard rules and points into the vault; `CLAUDE.md` and `.cursorrules` both
  `@`-import `AGENTS.md`.

**Consequences.** No documentation duplication. Agents bootstrap from `AGENTS.md`
and read vault notes on demand. This **amends ADR-0001** — root files no longer
hold canonical spec content.

---

## ADR-0005 — Use standard `next/link` for navigation

- **Status:** Accepted
- **Date:** 2026-05-21

**Context.** Two conflicting conventions existed: `project-specs.md` specified
standard `next/link` / `useRouter`, while `generic-layout-prompt.md` specified
custom `<AnimLink>` / `useAnimRouter()` wrappers. The custom wrappers were never
built.

**Decision.** Use standard Next.js navigation — `<Link>` from `next/link` and
`useRouter` from `next/navigation`. The `AnimLink` / `useAnimRouter` convention is
dropped. See [[routing]].

**Consequences.** `generic-layout-prompt.md` §5 updated to match. No animated-route-
transition layer exists; if one is needed later, revisit with a new ADR.

---

## ADR-0001 — Adopt an Obsidian vault as the project brain

- **Status:** Accepted — amended by ADR-0006
- **Date:** 2026-05-21

**Context.** Project knowledge was scattered across root markdown files
(`project-specs.md`, `text-engine-docs.md`, `AGENTS.md`). New contributors and AI
agents had no structured map of the system.

**Decision.** Introduce `obsidian/` as an Obsidian vault — a linked, navigable
second brain. Root spec files remain as machine-read sources; the vault expands on
them. See [[ai-agent-guide]].

**Consequences.** Docs must now be maintained alongside code. The vault is the
canonical place to *understand* the project; root files stay canonical for *tooling*.

---

## ADR-0002 — All motion is spring-based (`@react-spring/web`)

- **Status:** Accepted (inherited from starter) — amended by ADR-0014
- **Date:** Project baseline

**Context.** Marketing sites need rich, interruptible, physically natural motion.
CSS transitions and keyframes are rigid; competing libraries add weight.

**Decision.** Use `@react-spring/web` for every animation. A custom component layer
(`src/components/animation/springs/`) wraps it. CSS keyframes and `framer-motion`
are **banned**. CSS transitions were banned outright here; **ADR-0014 narrows that
to allow `transition-*` for trivial hover/focus state changes only.**

**Consequences.** All animation goes through the [[animation-system]]. The springs
folder is `#do-not-modify`. Text animation is delegated to [[text-engine]].

---

## ADR-0003 — Routes delegate to Views

- **Status:** Accepted (inherited from starter)
- **Date:** Project baseline

**Context.** Mixing routing concerns with page UI makes `app/` files heavy and hard
to test.

**Decision.** `app/**/page.tsx` files only import and render a component from
`src/views/`. All layout/UI logic lives in the view. See [[routing]].

**Consequences.** Every route is a 3-line file. Views are the real page components.

---

## ADR-0004 — Tailwind v4 with CSS-based config

- **Status:** Accepted (inherited from starter) — amended by ADR-0012 and ADR-0015
- **Date:** Project baseline

**Context.** Tailwind v4 removes `tailwind.config.js` in favour of CSS-native config.

**Decision.** All theme tokens live in `globals.css` under `:root` and `@theme inline`.
No JS config file. Raw values in class names are banned. See [[design-system]].

**Consequences.** Design tokens are the only styling currency. New values must be
added to `globals.css` first — and, per ADR-0015, must follow the three-tier
naming convention.
