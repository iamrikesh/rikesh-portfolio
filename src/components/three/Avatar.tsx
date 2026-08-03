"use client";

import { useEffect, useRef } from "react";
import { LoopRepeat, type Group } from "three";
import { useGLTF, useAnimations } from "@react-three/drei";

const MODEL_URL = "/models/avatar.glb";

// Self-host the Draco decoder (public/draco/) instead of drei's default
// gstatic.com CDN path, so the pipeline has no third-party runtime dependency.
useGLTF.setDecoderPath("/draco/");

export function Avatar() {
  const group = useRef<Group>(null);
  const { scene, animations } = useGLTF(MODEL_URL);
  const { actions } = useAnimations(animations, group);

  useEffect(() => {
    const idle = actions["Breathing Idle"] ?? Object.values(actions)[0];
    idle?.reset().setLoop(LoopRepeat, Infinity).play();
    return () => {
      idle?.stop();
    };
  }, [actions]);

  return <primitive ref={group} object={scene} />;
}

useGLTF.preload(MODEL_URL);
