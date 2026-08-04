"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { motion } from "motion/react";
import { profile } from "@/content/profile";
import { Button } from "@/components/ui/Button";
import { CanvasFallback } from "@/components/three/CanvasFallback";

const AvatarScene = dynamic(
  () => import("@/components/three/AvatarScene").then((m) => m.AvatarScene),
  { ssr: false, loading: () => <CanvasFallback /> }
);

export function Hero() {
  const nameRef = useRef<HTMLHeadingElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(nameRef.current, { opacity: 0, y: 24, duration: 0.7 })
        .from(taglineRef.current, { opacity: 0, y: 16, duration: 0.6 }, "-=0.35")
        .from(
          ctaRef.current ? ctaRef.current.children : [],
          { opacity: 0, y: 12, duration: 0.5, stagger: 0.1 },
          "-=0.3"
        )
        .from(avatarRef.current, { opacity: 0, y: 16, duration: 0.6 }, "-=0.3");
    });
    return () => ctx.revert();
  }, []);

  return (
    <section className="mx-auto grid min-h-[80vh] max-w-5xl grid-cols-1 items-center gap-8 px-6 py-24 lg:grid-cols-2">
      <div className="flex flex-col justify-center">
        <h1
          ref={nameRef}
          className="font-display text-5xl font-medium text-foreground sm:text-6xl"
        >
          {profile.name}{" "}
          <motion.span
            className="inline-block"
            animate={{ rotate: [0, 14, -8, 14, -4, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 3, ease: "easeInOut" }}
          >
            👋
          </motion.span>
        </h1>
        <p ref={taglineRef} className="mt-4 max-w-xl text-lg text-muted">
          {profile.tagline}
        </p>
        <div ref={ctaRef} className="mt-8 flex flex-wrap gap-3">
          {profile.resumeUrl && (
            <Button href={profile.resumeUrl} variant="primary" target="_blank">
              Download résumé
            </Button>
          )}
          <Button href="#contact" variant="secondary">
            Get in touch
          </Button>
        </div>
      </div>
      <div ref={avatarRef} className="mx-auto w-full max-w-sm">
        <AvatarScene />
      </div>
    </section>
  );
}
