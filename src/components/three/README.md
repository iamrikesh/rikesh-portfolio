# Phase 2 seam — 3D avatar

Reserved, intentionally empty in Phase 1. When the 3D avatar phase starts, this is where it goes:

- `AvatarScene.tsx` — `"use client"` component wrapping an R3F `<Canvas>`, loading the Ready Player Me `.glb` via `@react-three/drei`'s `useGLTF`
- Loaded from `Hero.tsx` (or a new dedicated section) via `next/dynamic` with `ssr: false` and a static-image fallback, so it doesn't affect the Phase 1 bundle or SSR
- Avatar `.glb` self-hosted from `public/models/` (generate once via Ready Player Me, don't call their API repeatedly)
- See `DESIGN.md` and the plan doc for the full rationale

Nothing here yet — this file is just the placeholder so the folder exists.
