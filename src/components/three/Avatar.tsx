"use client";

import { useEffect, useRef } from "react";
import {
  Euler,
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
const MAX_YAW = MathUtils.degToRad(30);
const MAX_PITCH = MathUtils.degToRad(14);
const LOOK_SMOOTHING = 0.12;

// How far forward/down the spine+head lean in the "settled/thinking" pose,
// and how slowly that settle blends in/out (deliberately much slower than
// LOOK_SMOOTHING — settling should read as a considered shift, not a twitch).
const THINK_PITCH = MathUtils.degToRad(16);
const SETTLE_SMOOTHING = 0.05;
// Idle plays back slower while settled — reinforces "calmer", without a
// second mocap clip (see three/README.md for why: no seated/thinking clip
// has been exported yet, this is a procedural approximation on the one
// clip we have).
const IDLE_TIMESCALE_SETTLED = 0.55;

// A head that swivels with zero neck/torso participation reads as robotic —
// real "look at something" motion is a chain, most rotation at the head,
// tapering down through the neck and upper spine. Same chain doubles as the
// "settle" pose's lean, with its own weights (spine1 only participates in
// the settle, not cursor-tracking). Names have no colon: FBX2glTF/
// gltf-transform strip it from "mixamorig:X" when sanitizing glTF node names.
const BONE_CHAIN = [
  { name: "mixamorigSpine1", lookWeight: 0, thinkWeight: 0.3 },
  { name: "mixamorigSpine2", lookWeight: 0.15, thinkWeight: 0.25 },
  { name: "mixamorigNeck", lookWeight: 0.35, thinkWeight: 0.45 },
  { name: "mixamorigHead", lookWeight: 1, thinkWeight: 0.6 },
] as const;

// Self-host the Draco decoder (public/draco/) instead of drei's default
// gstatic.com CDN path, so the pipeline has no third-party runtime dependency.
useGLTF.setDecoderPath("/draco/");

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
  const { scene, animations } = useGLTF(MODEL_URL);
  const { actions } = useAnimations(animations, group);
  const chainRefs = useRef<
    { node: Object3D; lookWeight: number; thinkWeight: number }[]
  >([]);
  const idleAction = useRef<AnimationAction | null>(null);
  const lookYaw = useRef(0);
  const lookPitch = useRef(0);
  const settleAmount = useRef(0);

  useEffect(() => {
    // FBX2glTF always names the exported clip "mixamo.com" regardless of
    // which Mixamo animation it came from, so this just plays whatever
    // clip the current avatar.glb ships with (currently "Happy Idle").
    const idle = Object.values(actions)[0];
    idle?.reset().setLoop(LoopRepeat, Infinity).play();
    idleAction.current = idle ?? null;
    return () => {
      idle?.stop();
    };
  }, [actions]);

  useEffect(() => {
    const resolved: { node: Object3D; lookWeight: number; thinkWeight: number }[] = [];
    for (const { name, lookWeight, thinkWeight } of BONE_CHAIN) {
      const node = scene.getObjectByName(name);
      if (node) resolved.push({ node, lookWeight, thinkWeight });
    }
    chainRefs.current = resolved;
  }, [scene]);

  // Head/neck/upper-spine track the cursor together, scoped to "near the
  // avatar": R3F's pointer NDC is relative to the Canvas element and isn't
  // clamped when the cursor is outside it, so `trackInfluence` fades to 0 as
  // the cursor moves away from the avatar's own canvas rather than tracking
  // anywhere on the page. Runs after useAnimations' own useFrame (registered
  // above, earlier in this component), so this offset layers on top of the
  // idle clip's per-frame animated pose instead of fighting it.
  useFrame((state) => {
    if (chainRefs.current.length === 0) return;

    const dist = Math.max(Math.abs(state.pointer.x), Math.abs(state.pointer.y));
    const trackInfluence = MathUtils.clamp(1 - (dist - 1) / 0.6, 0, 1);

    // Pointer well below the canvas (not just outside it) reads as "the
    // user's attention has moved down the page" — ramp toward the settled
    // pose instead of just going idle-neutral once trackInfluence hits 0.
    // Combined with scroll position (whichever is further along) so either
    // scrolling past the hero or parking the cursor below the avatar settles it.
    const pointerBelow = MathUtils.clamp((-1 - state.pointer.y) / 1.2, 0, 1);
    const targetSettle = Math.max(pointerBelow, scrollSettle?.current ?? 0);
    settleAmount.current = MathUtils.lerp(
      settleAmount.current,
      targetSettle,
      SETTLE_SMOOTHING
    );
    const settled = settleAmount.current;

    // Look-tracking fades out as the avatar settles so the two motions
    // don't fight over the same bones.
    const targetYaw = state.pointer.x * MAX_YAW * trackInfluence * (1 - settled);
    const targetPitch = -state.pointer.y * MAX_PITCH * trackInfluence * (1 - settled);

    lookYaw.current = MathUtils.lerp(lookYaw.current, targetYaw, LOOK_SMOOTHING);
    lookPitch.current = MathUtils.lerp(lookPitch.current, targetPitch, LOOK_SMOOTHING);

    for (const { node, lookWeight, thinkWeight } of chainRefs.current) {
      const offset = new Quaternion().setFromEuler(
        new Euler(
          lookPitch.current * lookWeight + THINK_PITCH * thinkWeight * settled,
          lookYaw.current * lookWeight,
          0
        )
      );
      node.quaternion.multiply(offset);
    }

    if (idleAction.current) {
      idleAction.current.timeScale = MathUtils.lerp(1, IDLE_TIMESCALE_SETTLED, settled);
    }
  });

  return <primitive ref={group} object={scene} />;
}

useGLTF.preload(MODEL_URL);
