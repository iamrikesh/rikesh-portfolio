"use client";

import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { Avatar } from "./Avatar";
import { StaticAvatarFallback } from "./StaticAvatarFallback";

// Model-load failures (e.g. a missing/corrupt public/models/avatar.glb) throw
// inside the R3F render tree — a plain try/catch can't see them, only a
// class-based error boundary can, so this falls back to the static image
// instead of crashing the whole Hero section.
class AvatarErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <StaticAvatarFallback />;
    }
    return this.props.children;
  }
}

// Every 10% step so intersectionRatio updates smoothly as the hero scrolls
// out, instead of firing only once at a single threshold.
const INTERSECTION_THRESHOLDS = Array.from({ length: 11 }, (_, i) => i / 10);

export function AvatarScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  // Visible by default — Hero renders above the fold, so the scene should
  // already be running by the time this mounts; the observer only matters
  // once the user scrolls past it.
  const [inView, setInView] = useState(true);
  // 0 (fully in view) → 1 (mostly scrolled past). Read directly inside
  // Avatar's useFrame rather than passed as a prop value, so scroll updates
  // don't force React re-renders of the 3D scene.
  const scrollSettleRef = useRef(0);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        // Ramp settle 0→1 as visibility drops from 60% to 10% — gives the
        // avatar a moment to "notice" it's losing the spotlight and ease
        // into the settled pose before the frameloop pauses entirely once
        // it's mostly offscreen.
        const ratio = entry.intersectionRatio;
        scrollSettleRef.current = Math.min(1, Math.max(0, (0.6 - ratio) / 0.5));
      },
      { threshold: INTERSECTION_THRESHOLDS }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className="relative aspect-square w-full">
      <div
        aria-hidden="true"
        className="absolute inset-[6%] -z-10 rounded-full bg-accent/15 blur-2xl"
      />
      <AvatarErrorBoundary>
        <Canvas fallback={<StaticAvatarFallback />}
          dpr={[1, 1.5]}
          // Model is baked to a 1.75m standing height with feet at y≈0
          // (see README's asset pipeline) — camera sits at mid-height,
          // level, so the full figure is framed with margin top/bottom.
          // rotation is required here: without it, R3F defaults to
          // camera.lookAt(0,0,0) — since the model's feet are at the
          // origin, that pitches the camera down toward the feet and
          // pushes the head out of frame.
          camera={{ position: [0, 0.9, 3.2], rotation: [0, 0, 0], fov: 32 }}
          frameloop={inView ? "always" : "never"}
        >
          <ambientLight intensity={0.6} />
          <directionalLight position={[2, 3, 2]} intensity={1.1} color="#E08A52" />
          <directionalLight position={[-2, 1, -2]} intensity={0.3} color="#FAF7F2" />
          <Suspense fallback={null}>
            <Avatar scrollSettle={scrollSettleRef} />
          </Suspense>
        </Canvas>
      </AvatarErrorBoundary>
    </div>
  );
}
