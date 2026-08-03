# Phase 2 — 3D avatar (Mixamo + React Three Fiber)

Renders inside `Hero.tsx` (right column on `lg:` screens, stacked below the
text on mobile) via `next/dynamic(..., { ssr: false })`, so it never affects
Phase 1's static bundle or SSR output.

## Files here

- `AvatarScene.tsx` — `"use client"`, owns the R3F `<Canvas>`, the light rig,
  a soft `bg-accent/15 blur-2xl` circular glow behind the canvas (the
  "background" — pure CSS, not part of the 3D scene), an
  `IntersectionObserver`-driven `frameloop` pause when scrolled out of
  view, and an error boundary that falls back to `StaticAvatarFallback` if
  the model fails to load. Camera is positioned level (`rotation: [0,0,0]`,
  overriding R3F's default `lookAt(0,0,0)`) — the model's feet sit at world
  origin, so without this override the camera pitches down toward the feet
  and crops the head out of frame.
- `Avatar.tsx` — `"use client"`, loads `public/models/avatar.glb` via drei's
  `useGLTF` (self-hosted Draco decoder, see below) and plays whichever clip
  the file ships (currently "Happy Idle" — FBX2glTF always names the
  exported clip `mixamo.com` regardless of source, so the code just plays
  `Object.values(actions)[0]`, not a hardcoded display name). No
  auto-rotate, no full-body hover reaction — the idle clip plus a scoped
  head-tracking effect (below) are the only motion.
  - **Head tracking**: the `mixamorigHead` bone (note: no colon — FBX2glTF/
    gltf-transform strip `mixamorig:Head`'s colon when sanitizing glTF node
    names; using the colon version here was a real shipped bug where
    `scene.getObjectByName` silently returned nothing and tracking no-op'd
    every frame, until a live user report caught it) rotates toward the
    cursor (±25° yaw, ±12° pitch, lerped for smoothness) via a `useFrame`
    callback that layers a small quaternion offset on top of whatever the
    idle animation already set that frame — it runs after `useAnimations`'
    own `useFrame` (registered earlier in the same component), so it never
    fights the idle loop. Deliberately scoped to "near the avatar," not the
    whole page: R3F's `state.pointer` is normalized to the `<Canvas>`
    element and isn't clamped when the cursor is outside it, so an
    `influence` falloff (full strength inside the canvas, fading to 0 by
    ~1.6x its bounds) keeps this a contained character moment rather than
    tracking the cursor across the whole site — consistent with
    DESIGN.md's "no animation on every hover" restraint elsewhere on the
    page. **Yaw sign**: `targetYaw = state.pointer.x * MAX_YAW * influence`
    (no negation) — an earlier version negated `pointer.x`, which a live
    user report caught as inverted (moving the cursor right turned the
    head left). Don't re-add the negation without re-verifying against a
    real screenshot comparison; the "obvious" sign from first-principles
    reasoning about NDC axes was wrong once already in this file (see the
    camera `rotation` note above too).
- `CanvasFallback.tsx` — pulsing placeholder box shown while the JS chunk
  loads.
- `StaticAvatarFallback.tsx` — static image (`public/avatar-fallback.webp`)
  shown on no-WebGL, low GPU tier, `prefers-reduced-motion`, or a model-load
  error. On these paths the three.js/fiber/drei chunk is never fetched at
  all.
- `useWebGLSupport.ts` — resolves `'webgl' | 'static'`; defaults to
  `'static'` until resolved.

## Asset pipeline (as actually run — Blender was not available)

The plan originally called for Blender; it wasn't installed on the dev
machine, and since the material-restyle pass is deferred anyway (see
below), the whole pipeline was done headlessly instead:

1. **Mixamo** (mixamo.com, free account — driven interactively via
   claude-in-chrome, with the user handling login): character **Remy**,
   animation **"Happy Idle"** (swapped from the original "Breathing Idle"
   — the user wanted a more playful/cheerful pose than that clip's very
   subtle, almost-motionless sway), with Mixamo's own **Overdrive** and
   **Character Arm-Space** sliders raised from the 50/50 default to
   **76/76** before export — this amplifies the *same* clip's existing
   motion curve (bigger, more open arm movement) rather than swapping to a
   different clip. Tried 100/100 first: looked stretched/awkward (arms out
   like a shrug), not more lively — dialed back to 76 for a natural-looking
   boost. Gesture-style clips (Cheering, Fist Pump, Cocky, etc.) were
   considered and rejected: they're one-shot game actions meant to blend
   back to an idle, not built to loop seamlessly — looping one forever
   would show a jarring reset snap each cycle. Only clips actually in
   Mixamo's Idle family loop cleanly. Exported as FBX Binary, With Skin
   (no "In Place" option was offered — idle clips have no root motion to
   cancel out).
2. **Convert FBX → `.glb`**: `FBX2glTF` (the `fbx2gltf` npm package's
   bundled binary, `node_modules/fbx2gltf/bin/<platform>/FBX2glTF`), run
   directly — no Blender needed for a straight format conversion.
3. **Fix the ~2x scale issue**: Mixamo's raw rig comes out roughly double
   real human scale (Hips bone at ~2.1m off the ground; a real adult's hip
   height is ~0.9–1m). This isn't a `node.scale` property (all nodes are
   `[1,1,1]`) — it's baked into the raw vertex/joint positions. Fixed by
   applying a uniform scale (`~0.4624`) to the scene-root nodes via the
   `@gltf-transform/core` JS API, targeting a 1.75m standing height. **If
   you regenerate this asset from a different Mixamo character, recompute
   this factor** — measure the bbox height first, don't reuse `0.4624`
   blindly.
4. **Textures**: gltf-transform CLI's built-in `--texture-compress` failed
   in this environment (`colourspace: parameter space not set` — a
   libvips/sharp version mismatch in its internal resize step, not a
   problem with the source textures themselves — every texture opens fine
   in `sharp` standalone). Worked around by resizing/recompressing each
   texture to 1024px WebP directly via `sharp`, through the
   `@gltf-transform/core` JS API (`texture.setImage()` /
   `setMimeType("image/webp")`), registering `EXTTextureWebP` on the
   document so the extension is properly declared. Diffuse PNGs went from
   ~1-4.5MB each down to 24-90KB.
5. **Geometry compression**: `npx @gltf-transform/cli optimize <in> <out>
   --compress draco --texture-compress false --simplify false` (mesh
   simplification explicitly disabled — wasn't part of the plan and could
   visibly degrade the model; the CLI defaults it to `true`).
6. **Static fallback image**: rather than a Blender viewport render,
   captured directly from the live rendered `<canvas>` (via a headless
   Playwright screenshot of the actual dev build) and converted to WebP.
7. Working/source files (`avatar-source.fbx`, unoptimized `avatar-source.glb`)
   live in `public/models/_source/`, which is git-ignored.

Final shipped asset: `public/models/avatar.glb`, **1.43MB** (target was
≤2MB). `public/avatar-fallback.webp`, 6.8KB — captured from the full
container div (canvas + background glow), not just the raw canvas, so the
no-WebGL fallback matches what WebGL users see, including the background.
Regenerate this fallback image any time the shipped pose/animation
changes — it's a static screenshot, not derived at build time.

**Skin tone**: the `Remy_Body_Diffuse` texture (the only texture covering
exposed skin — clothing/hair/shoes are separate meshes/textures) is tinted
to a light-to-medium brown/tan (`sharp().tint({r:205,g:160,b:122})`) as
part of step 4 above, before the WebP resize. Re-running the pipeline from
a different Mixamo character means finding whichever texture(s) actually
cover skin for that rig — the name won't necessarily be `*_Body_Diffuse`.

**Still deferred, not forgotten:** beyond the skin tone, v1 ships Mixamo's
default clothing/hair materials as-is. Restyling those to `DESIGN.md`'s
warm-editorial palette (recolor to `--color-foreground`/`--color-accent`,
flat matte shading instead of the current photoreal look) is a follow-up
pass — see the plan doc for this phase. Whoever does that pass will need
Blender (or equivalent) for the actual material editing; the headless
pipeline above only handles format conversion, scale, texture tint, and
compression.

## Draco decoder

Self-hosted at `public/draco/` (copied from
`node_modules/three/examples/jsm/libs/draco/gltf/`) instead of relying on
drei's default `gstatic.com` CDN path — `Avatar.tsx` points `useGLTF` at it
via `useGLTF.setDecoderPath("/draco/")`.
