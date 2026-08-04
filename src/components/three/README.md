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
  regardless of source, so the code renames the idle clip to `"Idle"` at
  runtime — see below for why that rename has to happen synchronously
  during render, not in a `useEffect`). No auto-rotate; motion is the idle
  loop, a scoped look-tracking effect, and the lying-down/getting-up state
  machine, all described below.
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
  - **Clip renaming gotcha**: `Avatar.tsx` now loads four separate `.glb`
    files (idle plus three lying-related clips, see pipeline below) and
    combines their `animations` arrays into one `useAnimations()` call, so
    each clip needs a unique name — `drei`'s `useAnimations` builds its
    `actions` object keyed by `clip.name` once, synchronously, during that
    call. The three lying clips were already renamed on disk by the
    pipeline script; the idle clip (still `"mixamo.com"` from FBX2glTF) is
    renamed to `"Idle"` inline in the component body, *not* inside a
    `useEffect` — a `useEffect` runs after `useAnimations` has already built
    its (now-stale-keyed) `actions` map, so `actions.Idle` would silently be
    `undefined` forever. Caught by testing in the browser (T-pose, no
    errors) rather than by any type error, since `actions` is an untyped
    string-keyed record.
  - **Eye tracking**: `mixamorigRightEye`/`mixamorigLeftEye` are in
    `BONE_CHAIN` too, at a slightly larger weight (1.15) than the head
    (1.0) — eyes lead the look-tracking chain the way they would for a real
    "look at something" motion. This is deliberate compensation for a real
    rig limit, not just polish: the model has **no blendshapes and no
    jaw/eyebrow/mouth bones at all** (checked directly against the glTF —
    `avatar.glb`'s mesh primitives have no `TARGETS`/morph attributes, and
    the only face-adjacent joints in the skeleton are the eyes), so literal
    facial expression is off the table without building custom blendshapes
    in Blender. Expressive eye movement is the closest substitute available.
  - **Alert lean**: when the cursor is very close to the avatar (`dist <
    0.32`, tighter than look-tracking's own falloff), the upper spine
    (`mixamorigSpine1`/`Spine2`, via a second per-bone `alertLeanWeight` in
    `BONE_CHAIN`) leans forward a few degrees and look-tracking's yaw/pitch
    gain increases ~30% — deliberately *not* applied to the head/neck, since
    tilting those down too reads as "sad," not "attentive." Idle `timeScale`
    also nudges up slightly (up to 1.15×) for a touch more energy. Purely
    procedural, no extra Mixamo asset needed — `alertAmount` is a smoothed
    0→1 like the rest of this component's blends (`ALERT_SMOOTHING`, slower
    than look-tracking so it doesn't flicker at the boundary).
  - **Lying down / getting up**: unlike the alert lean, this *is* real
    mocap, not a procedural approximation — see the pipeline section below
    for how the three extra clips were sourced. `Avatar.tsx` runs a small
    state machine (`Stage = "idle" | "lyingDown" | "prone" | "gettingUp"`)
    driven by one `wantsDownAmount` signal that's the max of two inputs:
    `pointerBelow` (from `state.pointer.y` dropping below the canvas, R3F's
    pointer isn't clamped when the cursor leaves the `<Canvas>` element) and
    `scrollSettle` (from `AvatarScene`'s `IntersectionObserver`, ramping 0→1
    as the hero's `intersectionRatio` drops from 0.6→0.1, read directly in
    `useFrame` rather than passed as a re-rendering prop). Hysteresis
    (`DOWN_ENTER_THRESHOLD = 0.6`, `DOWN_EXIT_THRESHOLD = 0.3`) keeps it
    from flickering at the boundary. `idle ↔ lyingDown ↔ prone ↔ gettingUp`
    crossfades via `AnimationAction.fadeIn`/`fadeOut`; the two one-shot legs
    (`lyingDown`, `gettingUp`) are `LoopOnce` + `clampWhenFinished`, and the
    mixer's `"finished"` event (not a timer) triggers the next crossfade so
    it's exact regardless of clip length. Look-tracking and the alert lean
    are skipped entirely outside `"idle"` — the lying clips animate the
    whole body themselves, and layering a head/spine offset on top would
    fight the mocap. **Framing**: the camera in `AvatarScene.tsx` is tuned
    for a standing figure (mass at hip height); a prone body's mass is near
    ground level and would mostly fall out of the bottom of frame under the
    same fixed camera, so `Avatar.tsx` lerps the whole model's Y position up
    by `LYING_Y_OFFSET` (0.55) while not `"idle"`, recentering it without
    needing a second camera rig for one pose.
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

### Lying-down animation pipeline

Three more clips, sourced the same way as the base idle (Mixamo, character
**Remy**, driven interactively via claude-in-chrome with the user handling
login) but exported **Without Skin** this time — the character mesh is
already shipped in `avatar.glb`; re-downloading it With Skin per clip would
just bloat file size for data that's thrown away. "Without Skin" exports
skeleton + animation only, no mesh/materials, and are much smaller (120-175KB
each vs. megabytes with skin):

- **"Lying Down"** → `avatar-lying-down.glb`: the standing→prone transition.
- **"Prone Idle"** → `avatar-prone-idle.glb`: the sustained loop once down.
- **"Getting Up"** → `avatar-getting-up.glb`: the prone→standing transition
  back. (Mixamo also has a "Standing Up" clip that looked like a near-duplicate
  in the thumbnail; "Getting Up" was picked and "Standing Up" wasn't
  downloaded, to avoid downloading a clip that wasn't going to be used.)

All default sliders, all default Mixamo naming — none of these needed the
Overdrive-tuning trial-and-error the base idle did.

Pipeline, run locally (`@gltf-transform/core`, `@gltf-transform/extensions`,
`draco3d`, and `fbx2gltf` installed with `npm install --no-save` for this —
they aren't kept as real dependencies, matching how the original pipeline
wasn't either):

1. **`FBX2glTF --binary`** on each downloaded FBX → a raw `.glb` per clip
   (kept in `public/models/_source/anims/`, git-ignored).
2. **Rescale root motion**: the raw export is at Mixamo's ~2x raw scale, same
   as the original pipeline's problem — but since these are animation-only
   (no mesh/skin to bake a scale correction into), the fix here is narrower:
   find the `mixamorigHips` translation channel (the only bone with
   meaningful translation keyframes on a standard Mixamo humanoid rig —
   everything else only has rotation, which is scale-invariant) and multiply
   its keyframe values by the same `0.4624` factor used for the main rig.
   Skipping this would make root motion (hip height changes, the actual
   "going down to the ground" motion) roughly 2x too large relative to the
   already-corrected standing skeleton.
3. **Rename the clip**: each file only ever holds one `AnimationClip` (still
   named `"mixamo.com"` post-conversion, per usual), renamed at this same
   step to `"LyingDown"` / `"ProneIdle"` / `"GettingUp"` so they don't
   collide when combined with the idle clip at runtime (see the "Clip
   renaming gotcha" note above).
4. Both scale-fix and rename done via one `@gltf-transform/core` script
   (`NodeIO` + `draco3d` registered for read, since the *main* `avatar.glb`
   these are eventually played against is Draco-compressed — though the
   anim-only files themselves don't need Draco, reading needs the decoder
   registered regardless whenever `avatar.glb` is touched in the same kind
   of script).

**Node name mismatch, resolved by not worrying about it**: the raw FBX2glTF
output for both these clips and the original avatar keeps colons in bone
names (`mixamorig:Hips`), confirmed by inspecting `avatar-source-happy-default.glb`
directly — but `avatar.glb` as shipped, and these new files as shipped, both
still have colons when inspected with `gltf-transform`'s Node.js reader too.
The no-colon names (`mixamorigHips`) that `Avatar.tsx`'s `BONE_CHAIN` and
this pipeline's Hips-track lookup both use only exist **after** three.js's
`GLTFLoader` parses the file in the browser (its `PropertyBinding` name
sanitization strips reserved path characters, colon included) — so as long
as every file goes through that same loader at runtime, the names line up
consistently even though the on-disk glTF JSON doesn't match the code. Don't
"fix" this by renaming nodes in the pipeline script; it isn't broken.

**Skin tone**: shipped **untinted** — the default Remy skin, matching what
Mixamo's own preview shows. (v1 initially tinted `Remy_Body_Diffuse` to a
brown/tan via `sharp().tint()`; a later live user report asked for the fair
default back.) Fixed by pulling the raw `Remy_Body_Diffuse.png` straight out
of `public/models/_source/avatar-source-happy-default.glb` — the untouched
pre-tint export, kept from the original pipeline run — resizing/WebP'ing it
the same way as step 4 above (1024px, `sharp`), and swapping it into the
shipped `avatar.glb`'s `Body` material texture in place, via
`@gltf-transform/core`. No new Mixamo trip needed for this one. If that
source file is ever deleted, the only way back is re-exporting Remy from
Mixamo again (Without Skin won't help here — this needs the textures, which
only come with a skinned export).

Beyond the skin tone, v1 also ships Mixamo's default clothing/hair materials
as-is. Restyling those to `DESIGN.md`'s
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
