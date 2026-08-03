# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Personal portfolio/CV website (Next.js 16, App Router, TypeScript, Tailwind CSS v4). Built in phases: core site (done) first, a 3D avatar (Mixamo + React Three Fiber — see the "Phase 2" note below; the originally-planned Ready Player Me shut down Jan 2026) as a later, additive phase.

## Commands

- `npm run dev` — start the dev server (Turbopack)
- `npm run build` — production build; this is also the type-check gate (TypeScript errors fail the build)
- `npm run start` — run the production build
- `npm run lint` — ESLint

There is no test suite in this repo.

## Architecture

**Content/presentation split.** All editable CV data (bio, work history, projects, skills) lives in `src/content/*.ts` as typed objects (types defined in `src/types/content.ts`), not hardcoded in JSX. Section components under `src/components/sections/` (`Hero`, `About`, `Experience`, `Projects`, `Skills`, `Contact`) import only their own content file and stay presentational. This means editing the site's text/CV content never touches component code, and a malformed content entry fails at `npm run build` (TypeScript), not silently at runtime. **The current content files are placeholder data with `TODO` markers** — they are not real content yet.

`src/app/page.tsx` composes the section components in order; `src/app/layout.tsx` wires up fonts, the Navbar/Footer, and mounts `SmoothScroll` (Lenis) once globally.

**Component layout:**
- `src/components/ui/` — small reusable atoms (`Button`, `Card`, `Badge`, `SectionHeading`, `Reveal`)
- `src/components/layout/` — `Navbar`, `Footer`, `SmoothScroll`
- `src/components/sections/` — one component per page section, each pulling its data from `src/content/`
- `src/components/three/` — Phase 2 3D avatar (Mixamo-sourced rigged model + React Three Fiber). `AvatarScene.tsx` is a client-only component loaded via `next/dynamic` with `ssr: false` from `Hero.tsx`, so it doesn't affect static generation. See `src/components/three/README.md` for the asset pipeline and file breakdown.

**Animation stack** (rationale in `DESIGN.md`): Motion (`motion/react`) drives per-section scroll-reveal through the shared `Reveal` wrapper (`src/components/ui/Reveal.tsx`) and variants in `src/lib/animations.ts`; GSAP is used only in `Hero.tsx` for the one staged entrance sequence; Lenis provides global smooth scroll. This split is deliberate — don't add GSAP timelines to other sections or scatter ad-hoc Motion variants outside `lib/animations.ts`.

**Design tokens** are locked in `DESIGN.md` (fonts, palette, motion timing, spacing/radius conventions) — read it before changing colors, fonts, or adding new UI atoms, since the specific choices there exist to avoid a generic/templated look.

## Important gotchas

- **Next.js 16** is installed — notably newer than most training data; `AGENTS.md` explicitly warns of breaking changes and points to `node_modules/next/dist/docs/`. Check those bundled docs before assuming an API from an older Next.js version.
- **Tailwind CSS v4** — config is CSS-first. There is no `tailwind.config.ts`; theme tokens (colors, fonts) are declared in `src/app/globals.css` via `@theme`, and `@import "tailwindcss"` replaces the old `@tailwind` directives.
- Package name is `rikesh-portfolio` (the project folder itself, `Rikesh project`, is not a valid npm package name — has a space and capitals).
- `cn()` (in `src/lib/utils.ts`) is the standard `clsx` + `tailwind-merge` helper — use it instead of manual string concatenation when composing conditional class names.
