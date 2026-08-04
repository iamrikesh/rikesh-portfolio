"use client";

import { useEffect, useRef } from "react";
import {
  Euler,
  LoopOnce,
  LoopRepeat,
  MathUtils,
  Quaternion,
  type AnimationAction,
  type Object3D,
  type Group,
} from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF, useAnimations } from "@react-three/drei";

const MODEL_URL = "/models/avatar.glb";
const LYING_DOWN_URL = "/models/avatar-lying-down.glb";
const PRONE_IDLE_URL = "/models/avatar-prone-idle.glb";
const GETTING_UP_URL = "/models/avatar-getting-up.glb";

const MAX_YAW = MathUtils.degToRad(30);
const MAX_PITCH = MathUtils.degToRad(14);
const LOOK_SMOOTHING = 0.12;

const ALERT_DIST_THRESHOLD = 0.32;
const ALERT_SMOOTHING = 0.08;
const ALERT_LEAN_PITCH = MathUtils.degToRad(8);
const ALERT_LOOK_GAIN = 0.3; // eyes/head track up to 30% further when alert

// Cursor-below and scroll-away share one "wants down" signal, with hysteresis
// (down above 0.6, up below 0.3) so it doesn't flicker at the boundary.
const DOWN_ENTER_THRESHOLD = 0.6;
const DOWN_EXIT_THRESHOLD = 0.3;
const CROSSFADE_DURATION = 0.35;

// The camera is framed for a standing figure (see AvatarScene.tsx) — a prone
// body's mass sits near ground level instead of at hip height, so without
// this it mostly falls out of the bottom of frame. Raising the whole model
// while lying/getting-up recenters it in the same fixed camera rather than
// needing a second camera rig for one pose.
const LYING_Y_OFFSET = 0.55;
const Y_OFFSET_SMOOTHING = 0.08;

// A head that swivels with zero neck/torso participation reads as robotic —
// real "look at something" motion is a chain, most rotation at the head,
// tapering down through the neck and upper spine. Eyes lead the chain with
// a slightly larger range than the head, since eyes naturally move first —
// this is the closest thing to "expression" this rig can do: it has no
// blendshapes and no jaw/eyebrow/mouth bones, only these eye bones (checked
// directly against the glTF, see three/README.md). alertLeanWeight is
// separate: only the spine leans forward when the cursor is very close, the
// head/neck/eyes just track harder — leaning the head down too would read as
// "sad", not "alert". Names have no colon: FBX2glTF/gltf-transform strip it
// from "mixamorig:X" when sanitizing glTF node names.
const BONE_CHAIN = [
  { name: "mixamorigSpine1", lookWeight: 0, alertLeanWeight: 0.3 },
  { name: "mixamorigSpine2", lookWeight: 0.15, alertLeanWeight: 0.2 },
  { name: "mixamorigNeck", lookWeight: 0.35, alertLeanWeight: 0 },
  { name: "mixamorigHead", lookWeight: 1, alertLeanWeight: 0 },
  { name: "mixamorigRightEye", lookWeight: 1.15, alertLeanWeight: 0 },
  { name: "mixamorigLeftEye", lookWeight: 1.15, alertLeanWeight: 0 },
] as const;

// Self-host the Draco decoder (public/draco/) instead of drei's default
// gstatic.com CDN path, so the pipeline has no third-party runtime dependency.
useGLTF.setDecoderPath("/draco/");

type Stage = "idle" | "lyingDown" | "prone" | "gettingUp";

export function Avatar({
  scrollSettle,
}: {
  // 0 (fully engaged) → 1 (mostly scrolled past). Mutated from outside the
  // R3F render loop by AvatarScene's IntersectionObserver; read here each
  // frame rather than passed as a prop value, so scrolling doesn't force
  // React re-renders of the whole scene.
  scrollSettle?: { current: number };
}) {
  const group = useRef<Group>(null);
  const { scene, animations: idleAnimations } = useGLTF(MODEL_URL);
  const { animations: lyingDownAnimations } = useGLTF(LYING_DOWN_URL);
  const { animations: proneIdleAnimations } = useGLTF(PRONE_IDLE_URL);
  const { animations: gettingUpAnimations } = useGLTF(GETTING_UP_URL);

  // FBX2glTF always names the exported clip "mixamo.com" regardless of which
  // Mixamo animation it came from — rename just the idle clip; the other
  // three were already renamed during the local pipeline pass (see
  // three/README.md) since each file only ever holds one clip. Must happen
  // synchronously here, before useAnimations builds its name-keyed actions
  // map below — renaming in a useEffect runs too late, after that map (with
  // the old "mixamo.com" key) already exists.
  // eslint-disable-next-line react-hooks/immutability -- AnimationClip.name is a plain field, no setter; imperative three.js API, not a React Compiler concern.
  if (idleAnimations[0]) idleAnimations[0].name = "Idle";

  const allAnimations = [
    ...idleAnimations,
    ...lyingDownAnimations,
    ...proneIdleAnimations,
    ...gettingUpAnimations,
  ];
  const { actions, mixer } = useAnimations(allAnimations, group);

  const chainRefs = useRef<
    { node: Object3D; lookWeight: number; alertLeanWeight: number }[]
  >([]);
  const lookYaw = useRef(0);
  const lookPitch = useRef(0);
  const alertAmount = useRef(0);
  const groupY = useRef(0);
  const stage = useRef<Stage>("idle");

  useEffect(() => {
    actions.Idle?.reset().setLoop(LoopRepeat, Infinity).play();
    return () => {
      actions.Idle?.stop();
    };
  }, [actions]);

  useEffect(() => {
    const resolved: { node: Object3D; lookWeight: number; alertLeanWeight: number }[] = [];
    for (const { name, lookWeight, alertLeanWeight } of BONE_CHAIN) {
      const node = scene.getObjectByName(name);
      if (node) resolved.push({ node, lookWeight, alertLeanWeight });
    }
    chainRefs.current = resolved;
  }, [scene]);

  // Two one-shot transitions (LyingDown, GettingUp) bridge standing idle and
  // the prone loop. Listening for the mixer's "finished" event — rather than
  // a timer — means the next crossfade starts exactly when the clip actually
  // ends, however long that clip is.
  useEffect(() => {
    const onFinished = (event: { action: AnimationAction }) => {
      if (event.action === actions.LyingDown && stage.current === "lyingDown") {
        stage.current = "prone";
        actions.ProneIdle?.reset().setLoop(LoopRepeat, Infinity).fadeIn(CROSSFADE_DURATION).play();
        actions.LyingDown?.fadeOut(CROSSFADE_DURATION);
      } else if (event.action === actions.GettingUp && stage.current === "gettingUp") {
        stage.current = "idle";
        actions.Idle?.reset().setLoop(LoopRepeat, Infinity).fadeIn(CROSSFADE_DURATION).play();
        actions.GettingUp?.fadeOut(CROSSFADE_DURATION);
      }
    };
    mixer.addEventListener("finished", onFinished);
    return () => mixer.removeEventListener("finished", onFinished);
  }, [actions, mixer]);

  // Head/neck/eyes track the cursor together, scoped to "near the avatar":
  // R3F's pointer NDC is relative to the Canvas element and isn't clamped
  // when the cursor is outside it, so `trackInfluence` fades to 0 as the
  // cursor moves away from the avatar's own canvas rather than tracking
  // anywhere on the page. Runs after useAnimations' own useFrame (registered
  // above, earlier in this component), so this offset layers on top of
  // whichever clip is currently playing that frame instead of fighting it.
  // The whole callback mutates AnimationAction fields (clampWhenFinished,
  // timeScale) below — three.js's normal imperative playback API, not React
  // state, so it's disabled here once rather than at each mutation site.
  // eslint-disable-next-line react-hooks/immutability
  useFrame((state) => {
    const dist = Math.max(Math.abs(state.pointer.x), Math.abs(state.pointer.y));

    const pointerBelow = MathUtils.clamp((-1 - state.pointer.y) / 0.4, 0, 1);
    const wantsDownAmount = Math.max(pointerBelow, scrollSettle?.current ?? 0);

    if (stage.current === "idle" && wantsDownAmount > DOWN_ENTER_THRESHOLD) {
      stage.current = "lyingDown";
      actions.LyingDown?.reset().setLoop(LoopOnce, 1);
      // eslint-disable-next-line react-hooks/immutability -- see comment above useFrame.
      if (actions.LyingDown) actions.LyingDown.clampWhenFinished = true;
      actions.LyingDown?.fadeIn(CROSSFADE_DURATION).play();
      actions.Idle?.fadeOut(CROSSFADE_DURATION);
    } else if (stage.current === "prone" && wantsDownAmount < DOWN_EXIT_THRESHOLD) {
      stage.current = "gettingUp";
      actions.GettingUp?.reset().setLoop(LoopOnce, 1);
      if (actions.GettingUp) actions.GettingUp.clampWhenFinished = true;
      actions.GettingUp?.fadeIn(CROSSFADE_DURATION).play();
      actions.ProneIdle?.fadeOut(CROSSFADE_DURATION);
    }

    const standing = stage.current === "idle";

    const targetY = standing ? 0 : LYING_Y_OFFSET;
    groupY.current = MathUtils.lerp(groupY.current, targetY, Y_OFFSET_SMOOTHING);
    if (group.current) group.current.position.y = groupY.current;

    // Look-tracking and the alert lean only apply while standing — the
    // lying/getting-up clips animate the whole body themselves, and layering
    // a head/spine offset on top of those would fight the mocap.
    if (chainRefs.current.length === 0 || !standing) return;

    const trackInfluence = MathUtils.clamp(1 - (dist - 1) / 0.6, 0, 1);
    const alertTarget = dist < ALERT_DIST_THRESHOLD ? 1 : 0;
    alertAmount.current = MathUtils.lerp(alertAmount.current, alertTarget, ALERT_SMOOTHING);
    const alerted = alertAmount.current;

    const gain = 1 + ALERT_LOOK_GAIN * alerted;
    const targetYaw = state.pointer.x * MAX_YAW * trackInfluence * gain;
    const targetPitch = -state.pointer.y * MAX_PITCH * trackInfluence * gain;

    lookYaw.current = MathUtils.lerp(lookYaw.current, targetYaw, LOOK_SMOOTHING);
    lookPitch.current = MathUtils.lerp(lookPitch.current, targetPitch, LOOK_SMOOTHING);

    if (actions.Idle) {
      actions.Idle.timeScale = MathUtils.lerp(1, 1.15, alerted);
    }

    for (const { node, lookWeight, alertLeanWeight } of chainRefs.current) {
      const offset = new Quaternion().setFromEuler(
        new Euler(
          lookPitch.current * lookWeight + ALERT_LEAN_PITCH * alertLeanWeight * alerted,
          lookYaw.current * lookWeight,
          0
        )
      );
      node.quaternion.multiply(offset);
    }
  });

  return <primitive ref={group} object={scene} />;
}

useGLTF.preload(MODEL_URL);
useGLTF.preload(LYING_DOWN_URL);
useGLTF.preload(PRONE_IDLE_URL);
useGLTF.preload(GETTING_UP_URL);
