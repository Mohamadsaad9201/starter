---
tags: [architecture, stable]
updated: 2026-05-21
---

# Tech Stack

Every dependency in `package.json`, what it does, and why it is here.
Package name: `next16-claude-starter` · version `0.1.0` · private.

## Core framework

| Package | Version | Role |
|---------|---------|------|
| `next` | `16.2.0` | App Router framework. ⚠️ See warning below. |
| `react` / `react-dom` | `19.2.4` | UI runtime |
| `typescript` | `^5` | Type system — `any` is banned |

> [!warning] This is not the Next.js you may know
> `AGENTS.md` warns: APIs, conventions, and file structure may differ from older
> Next.js knowledge. Always check [[routing]] before writing routing code, and
> heed deprecation notices.

## Styling

| Package | Version | Role |
|---------|---------|------|
| `tailwindcss` | `^4` | Utility CSS — **no `tailwind.config.js`** |
| `@tailwindcss/postcss` | `^4` | PostCSS integration |

Tailwind v4 is configured entirely in `src/app/globals.css` via `@theme inline`.
See [[design-system]].

## Animation (the heart of the starter)

| Package | Version | Role |
|---------|---------|------|
| `@react-spring/web` | `^10.0.3` | Spring physics — drives **all** motion |
| `spring-text-engine` | `^0.1.5` | Scroll-aware spring text animation |

No `framer-motion`, no CSS transitions/keyframes. See [[animation-system]] and
[[text-engine]]. ADR: [[decisions-log]] ADR-0002.

## 3D

| Package | Version | Role |
|---------|---------|------|
| `three` | `^0.186.1` | WebGL renderer for the hero's emerald pendant (GLTFLoader + meshopt decoder + EXRLoader for the CC0 room HDRI, all from `three/addons`) |
| `three-mesh-bvh` | `^0.9.17` | BVH of each gem's triangles, packed into textures so the gem shader can trace internal reflections |
| `@types/three` | `^0.186.0` (dev) | Types for `three` |

Loaded only on the client, in its own chunk (`import()` inside an effect), and
never for bots or browsers without WebGL 2 — they keep the poster. See
[[utils]] (`lib/scene/`) and [[decisions-log]] ADR-0020.

## Scroll & state

| Package | Version | Role |
|---------|---------|------|
| `lenis` | `^1.3.19` | Smooth scrolling |
| `zustand` | `^5.0.12` | Lightweight global state (scroll store) |
| `resize-observer-polyfill` | `^1.5.1` | ResizeObserver fallback for animation hooks |
| `zod` | `^4.4.3` | Schema validation — env (`src/env.ts`) + API payloads. See [[api-architecture]] |

See [[smooth-scroll]] and [[data-flow]].

## Typefaces

Self-hosted via `next/font/local` from `src/app/fonts/` — no Google Fonts
request at runtime, no extra dependency.

| Face | Weights | Bound to |
|------|---------|----------|
| Instrument Serif | 400 regular + 400 italic | `--font-instrument-serif` → `--font-serif` |
| Manrope | 500 (Medium) | `--font-manrope` → `--font-sans` |

Manrope ships at Medium only — frame 1 of the Figma hero is the canon and never
uses another weight, so requesting one would silently synthesise. Onest
(`next/font/google`) was the starter default and was removed when the design
specified these two. ADR: [[decisions-log]] ADR-0018.

## Misc

No miscellaneous runtime dependencies. Cookie consent is an in-house component
(`src/components/common/Cookie/`) built on Zustand + `@react-spring/web` — the
former `react-cookie-consent` package was removed. See [[components/common]].

## Tooling

| Package | Role |
|---------|------|
| `eslint` `^9` + `eslint-config-next` | Linting — run `yarn lint` before commits |
| `@types/*` | Type definitions for node/react |

## Scripts

```bash
yarn dev      # next dev — local development
yarn build    # next build — production build
yarn start    # next start — serve production build
yarn lint     # eslint
```

Package manager: **Yarn** (`yarn.lock` is committed).

## Not yet in the stack

Auth, database/ORM, payments, i18n, data-fetching libraries. The original starter
spec listed these as "add as needed" placeholders. Document them here when adopted,
and add an ADR to [[decisions-log]].

## Related

[[system-overview]] · [[folder-structure]]
