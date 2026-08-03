"use client";

import { useEffect, useRef } from "react";
import { Euler, LoopRepeat, MathUtils, Quaternion, type Object3D, type Group } from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF, useAnimations } from "@react-three/drei";

const MODEL_URL = "/models/avatar.glb";
const MAX_YAW = MathUtils.degToRad(30);
const MAX_PITCH = MathUtils.degToRad(14);
const LOOK_SMOOTHING = 0.12;

// A head that swivels with zero neck/torso participation reads as robotic —
// real "look at something" motion is a chain, most rotation at the head,
// tapering down through the neck and upper spine. Names have no colon:
// FBX2glTF/gltf-transform strip it from "mixamorig:X" when sanitizing glTF
// node names.
const LOOK_CHAIN = [
  { name: "mixamorigSpine2", weight: 0.15 },
  { name: "mixamorigNeck", weight: 0.35 },
  { name: "mixamorigHead", weight: 1 },
] as const;

// Self-host the Draco decoder (public/draco/) instead of drei's default
// gstatic.com CDN path, so the pipeline has no third-party runtime dependency.
useGLTF.setDecoderPath("/draco/");

export function Avatar() {
  const group = useRef<Group>(null);
  const { scene, animations } = useGLTF(MODEL_URL);
  const { actions } = useAnimations(animations, group);
  const chainRefs = useRef<{ node: Object3D; weight: number }[]>([]);
  const lookYaw = useRef(0);
  const lookPitch = useRef(0);

  useEffect(() => {
    // FBX2glTF always names the exported clip "mixamo.com" regardless of
    // which Mixamo animation it came from, so this just plays whatever
    // clip the current avatar.glb ships with (currently "Happy Idle").
    const idle = Object.values(actions)[0];
    idle?.reset().setLoop(LoopRepeat, Infinity).play();
    return () => {
      idle?.stop();
    };
  }, [actions]);

  useEffect(() => {
    const resolved: { node: Object3D; weight: number }[] = [];
    for (const { name, weight } of LOOK_CHAIN) {
      const node = scene.getObjectByName(name);
      if (node) resolved.push({ node, weight });
    }
    chainRefs.current = resolved;
  }, [scene]);

  // Head/neck/upper-spine track the cursor together, scoped to "near the
  // avatar": R3F's pointer NDC is relative to the Canvas element and isn't
  // clamped when the cursor is outside it, so `influence` fades to 0 as the
  // cursor moves away from the avatar's own canvas rather than tracking
  // anywhere on the page. Runs after useAnimations' own useFrame (registered
  // above, earlier in this component), so this offset layers on top of the
  // idle clip's per-frame animated pose instead of fighting it.
  useFrame((state) => {
    if (chainRefs.current.length === 0) return;

    const dist = Math.max(Math.abs(state.pointer.x), Math.abs(state.pointer.y));
    const influence = MathUtils.clamp(1 - (dist - 1) / 0.6, 0, 1);
    const targetYaw = state.pointer.x * MAX_YAW * influence;
    const targetPitch = -state.pointer.y * MAX_PITCH * influence;

    lookYaw.current = MathUtils.lerp(lookYaw.current, targetYaw, LOOK_SMOOTHING);
    lookPitch.current = MathUtils.lerp(lookPitch.current, targetPitch, LOOK_SMOOTHING);

    for (const { node, weight } of chainRefs.current) {
      const offset = new Quaternion().setFromEuler(
        new Euler(lookPitch.current * weight, lookYaw.current * weight, 0)
      );
      node.quaternion.multiply(offset);
    }
  });

  return <primitive ref={group} object={scene} />;
}

useGLTF.preload(MODEL_URL);
