# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Personal portfolio/CV website (Next.js, App Router, TypeScript, Tailwind CSS). Being built in phases per the plan at first scaffold time: core site first, a 3D avatar (Ready Player Me + React Three Fiber) as a later addition. See `AGENTS.md` for Next.js-version-specific warnings.

## Commands

- `npm run dev` — start the dev server
- `npm run build` — production build (also the TypeScript/content-type check gate)
- `npm run start` — run the production build
- `npm run lint` — ESLint

## Important gotchas

- **Next.js 16** is installed — notably newer than most training data; `AGENTS.md` explicitly warns of breaking changes and points to `node_modules/next/dist/docs/`. Check those bundled docs before assuming an API from an older Next.js version.
- **Tailwind CSS v4** — config is CSS-first. There is no `tailwind.config.ts`; theme tokens (colors, fonts) are declared in `src/app/globals.css` via `@theme`, and `@import "tailwindcss"` replaces the old `@tailwind` directives.
- Package name is `rikesh-portfolio` (the project folder itself, `Rikesh project`, is not a valid npm package name — has a space and capitals).
