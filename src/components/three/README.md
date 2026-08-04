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
  the file ships (currently "Happy Idle" at Mixamo's default 50/50
  Overdrive/Character Arm-Space — see the pipeline note on why *not*
  amplified — FBX2glTF always names the exported clip `mixamo.com`
  regardless of source, so the code just plays `Object.values(actions)[0]`,
  not a hardcoded display name). No auto-rotate, no full-body hover
  reaction — the idle clip plus a scoped look-tracking effect (below) are
  the only motion.
  - **Look tracking**: NOT head-only. A weighted chain —
    `mixamorigSpine2` (0.15), `mixamorigNeck` (0.35), `mixamorigHead` (1.0)
    (no colons — FBX2glTF/gltf-transform strip `mixamorig:X`'s colon when
    sanitizing glTF node names; using colons here was a real shipped bug
    where `scene.getObjectByName` silently returned nothing and tracking
    no-op'd every frame, until a live user report caught it) — each gets
    the same yaw/pitch offset scaled by its own weight, so the upper spine
    and neck subtly participate along with the head. A head that swivels
    with zero torso participation reads as robotic; a live user report
    ("look natural... completely rigid") confirmed this in practice, not
    just in theory. Rotates toward the cursor (±30° yaw, ±14° pitch at the
    head, less at neck/spine, lerped at 0.12 for smoothness) via a
    `useFrame` callback that layers a small quaternion offset on top of
    whatever the idle animation already set that frame for each bone — it
    runs after `useAnimations`' own `useFrame` (registered earlier in the
    same component), so it never fights the idle loop. Deliberately scoped
    to "near the avatar," not the whole page: R3F's `state.pointer` is
    normalized to the `<Canvas>` element and isn't clamped when the cursor
    is outside it, so an `influence` falloff (full strength inside the
    canvas, fading to 0 by ~1.6x its bounds) keeps this a contained
    character moment rather than tracking the cursor across the whole site
    — consistent with DESIGN.md's "no animation on every hover" restraint
    elsewhere on the page. **Axis signs** (both caught by live user
    reports, both fixed by flipping the sign, neither derivable correctly
    from first-principles NDC reasoning alone — same lesson as the camera
    `rotation` note above): **yaw** is `targetYaw = state.pointer.x *
    MAX_YAW * influence` (no negation — an earlier version negated
    `pointer.x`, inverting left/right). **Pitch** is `targetPitch =
    -state.pointer.y * MAX_PITCH * influence` (negated — without the
    negation, cursor-down made the head tilt up and vice versa). Don't
    "simplify" either sign without re-verifying against a real up/down or
    left/right screenshot comparison first.
  - **Settle/thinking pose**: when the user scrolls the hero mostly out of
    view, or parks the cursor well below the canvas, the avatar eases into
    a forward-lean, head-down "thinking" pose instead of just relaxing back
    to neutral once look-tracking's `trackInfluence` hits 0. Two triggers
    feed one `settleAmount` (0→1, smoothed much more slowly than look-track
    — settling should read as deliberate, not twitchy): `AvatarScene`'s
    `IntersectionObserver` ramps a `scrollSettleRef` from 0→1 as the hero's
    `intersectionRatio` drops from 0.6→0.1 (read directly inside `Avatar`'s
    `useFrame`, not passed as a re-rendering prop), and `Avatar` separately
    computes `pointerBelow` from `state.pointer.y` going past -1. Whichever
    is larger wins. The pose itself reuses the same weighted bone chain as
    look-tracking (`BONE_CHAIN`, now with a second `thinkWeight` per bone,
    including `mixamorigSpine1` which look-tracking doesn't touch) plus a
    slower idle `timeScale` while settled — **this is a procedural
    approximation on the one "Happy Idle" clip**, not a real seated pose:
    there's no second Mixamo clip for legs/hips to actually sit, so the
    figure still stands, just leans and tilts down. Look-tracking's
    influence is multiplied by `(1 - settled)` so the two motions don't
    fight over the same bones.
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
   subtle, almost-motionless sway), **at Mixamo's default 50/50
   Overdrive/Character Arm-Space**. This went through two failed attempts
   first, worth recording so they aren't retried:
   - **100/100**: looked stretched/awkward (arms out like a shrug), not
     more lively.
   - **76/76**: looked better in isolation, but a live user report
     ("looks completely robotic... natural, flexible in its hand and leg")
     traced to a real cause — inspecting the actual animation channel data
     (`gltf-transform`'s JS API, comparing min/max per channel) showed
     fingers and legs only ever rotate ~1-7° in this clip; that's *inherent
     to the mocap*, not a compression artifact (verified the shipped
     Draco-compressed file has identical channel ranges to the raw
     FBX2glTF output). Amplifying Overdrive scales the *arms/spine/head*
     motion (which has a much larger natural range) without touching that
     tiny finger/leg range, widening the gap between "big amplified
     movement up top" and "near-static extremities" — that mismatch reads
     as robotic, and cranking Overdrive further makes it worse, not
     better. Reverted to the 50/50 default, which is proportionate to the
     mocap's actual secondary motion.
   - Gesture-style clips (Cheering, Fist Pump, Cocky, etc.) were also
     considered and rejected for the base loop: they're one-shot game
     actions meant to blend back to an idle, not built to loop seamlessly
     — looping one forever would show a jarring reset snap each cycle.
     Only clips actually in Mixamo's Idle family loop cleanly.
   - Exported as FBX Binary, With Skin (no "In Place" option was offered —
     idle clips have no root motion to cancel out).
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

Final shipped asset: `public/models/avatar.glb`, **1.44MB** (target was
≤2MB). `public/avatar-fallback.webp`, 6.4KB — captured from the full
container div (canvas + background glow), not just the raw canvas, so the
no-WebGL fallback matches what WebGL users see, including the background.
Regenerate this fallback image any time the shipped pose/animation
changes — it's a static screenshot, not derived at build time.

**If genuinely more visible hand/leg motion is wanted later**: it isn't
achievable by tuning Mixamo's sliders (see above) — it needs a source clip
with a larger inherent secondary-motion range (check with the
`check-animation-variance` approach: read channel min/max per bone via
`@gltf-transform/core`, don't eyeball it in the preview pane) or manual
keyframe work in Blender.

**Skin tone**: the `Remy_Body_Diffuse` texture (the only texture covering
exposed skin — clothing/hair/shoes are separate meshes/textures) is tinted
to a light-to-medium brown/tan (`sharp().tint({r:205,g:160,b:122})`) as
part of step 4 above, before the WebP resize. Re-running the pipeline from
a different Mixamo character means finding whichever texture(s) actually
cover skin for that rig — the name won't necessarily be `*_Body_Diffuse`.

**Still deferred, not forgotten:** a real seated/thinking Mixamo clip
(e.g. "Sitting Idle" or similar) to replace the procedural lean-and-tilt
approximation described above with an actual sit-down animation, properly
crossfaded against the standing idle. Needs another Mixamo export pass
(driven interactively through the Chrome extension, same as the original
pipeline) — blocked on that connection being available, not on anything in
this codebase.

Beyond the skin tone, v1 also ships Mixamo's default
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
