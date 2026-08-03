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

export function AvatarScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  // Visible by default — Hero renders above the fold, so the scene should
  // already be running by the time this mounts; the observer only matters
  // once the user scrolls past it.
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.1 }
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
        <Canvas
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
            <Avatar />
          </Suspense>
        </Canvas>
      </AvatarErrorBoundary>
    </div>
  );
}
