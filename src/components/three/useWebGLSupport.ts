"use client";

import { useEffect, useState } from "react";
import { getGPUTier } from "detect-gpu";

export type AvatarRenderMode = "webgl" | "static";

// Defaults to "static" until resolved so there's never a flash of the wrong
// content — the 3D chunk is only fetched once this explicitly says "webgl".
export function useWebGLSupport(): AvatarRenderMode {
  const [mode, setMode] = useState<AvatarRenderMode>("static");

  useEffect(() => {
    let cancelled = false;

    async function check() {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      const canvas = document.createElement("canvas");
      const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
      if (!gl) {
        return;
      }

      const gpuTier = await getGPUTier();
      if (cancelled) return;
      if (gpuTier.tier < 1) {
        return;
      }

      setMode("webgl");
    }

    check();
    return () => {
      cancelled = true;
    };
  }, []);

  return mode;
}
