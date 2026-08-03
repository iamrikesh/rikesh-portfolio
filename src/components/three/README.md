# Phase 2 — 3D avatar (Mixamo + React Three Fiber)

Renders inside `Hero.tsx` (right column on `lg:` screens, stacked below the
text on mobile) via `next/dynamic(..., { ssr: false })`, so it never affects
Phase 1's static bundle or SSR output.

## Files here

- `AvatarScene.tsx` — `"use client"`, owns the R3F `<Canvas>`, the light rig,
  an `IntersectionObserver`-driven `frameloop` pause when scrolled out of
  view, and an error boundary that falls back to `StaticAvatarFallback` if
  the model fails to load.
- `Avatar.tsx` — `"use client"`, loads `public/models/avatar.glb` via drei's
  `useGLTF` (self-hosted Draco decoder, see below) and plays the "Breathing
  Idle" clip on loop via `useAnimations`. Static camera, no auto-rotate, no
  hover/scroll reaction — the idle clip is the only motion.
- `CanvasFallback.tsx` — pulsing placeholder box shown while the JS chunk
  loads.
- `StaticAvatarFallback.tsx` — static image shown on no-WebGL, low GPU tier,
  `prefers-reduced-motion`, or a model-load error. On these paths the
  three.js/fiber/drei chunk is never fetched at all.
- `useWebGLSupport.ts` — resolves `'webgl' | 'static'`; defaults to
  `'static'` until resolved.

## Asset pipeline (manual, one-time — not automated by this repo)

1. **Mixamo** (mixamo.com, free account): pick a character, animation =
   **"Breathing Idle"**. Export as FBX Binary, With Skin, In Place.
2. **Convert FBX → `.glb`** in Blender (free): import the FBX (fix the
   ~100x import scale Mixamo FBX exports have), export via Blender's
   built-in glTF 2.0 exporter with Draco compression enabled.
   - **v1 ships Mixamo's default materials as-is** — no palette restyle this
     pass. Restyling to `DESIGN.md`'s warm-editorial palette (recolor to
     `--color-foreground`/`--color-accent`, flat matte shading instead of
     photoreal skin/clothing textures) is a deliberately deferred follow-up,
     not forgotten — see the plan doc for this phase.
3. **Optimize**: `npx @gltf-transform/cli optimize <source>.glb
   public/models/avatar.glb --compress draco --texture-compress webp
   --texture-resize 1024`. Target ≤2MB, hard ceiling 5MB.
4. **Static fallback image**: render a screenshot of the model (Blender
   viewport) to `public/avatar-fallback.webp` for `StaticAvatarFallback`.
5. Working/source files (`.blend`, pre-optimization `.glb`) go in
   `public/models/_source/`, which is git-ignored.

## Draco decoder

Self-hosted at `public/draco/` (copied from
`node_modules/three/examples/jsm/libs/draco/gltf/`) instead of relying on
drei's default `gstatic.com` CDN path — `Avatar.tsx` points `useGLTF` at it
via `useGLTF.setDecoderPath("/draco/")`.

## Status

Code scaffolding is complete. `public/models/avatar.glb` and
`public/avatar-fallback.webp` do not exist yet — both require the manual
Mixamo/Blender steps above, which weren't run as part of scaffolding this.
Until they're added, `AvatarScene`'s error boundary catches the load
failure and renders `StaticAvatarFallback` — which itself has no image to
show yet either, so it'll render an empty broken-image box until
`avatar-fallback.webp` is added.
