"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { profile } from "@/content/profile";
import { CanvasFallback } from "@/components/three/CanvasFallback";

const AvatarScene = dynamic(
  () => import("@/components/three/AvatarScene").then((m) => m.AvatarScene),
  { ssr: false, loading: () => <CanvasFallback /> }
);

export function Hero() {
  const [interactive, setInteractive] = useState(false);
  return (
    <section className="frame grid items-center gap-10 pt-12 pb-4 md:grid-cols-[1.45fr_1fr] md:gap-12 md:pt-16 md:pb-5">
      <div>
        <p className="kicker flex items-center gap-3">
          <span aria-hidden="true" className="h-px w-9 bg-accent" />{profile.location}
        </p>
        <h1 className="mt-5 font-display text-[clamp(3rem,8vw,6rem)] font-medium leading-none tracking-[-0.04em]">
          Rikesh <span className="italic text-accent">Puri</span>
        </h1>
        <p className="mt-5 text-balance text-xl font-medium lg:text-2xl">{profile.tagline}</p>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">{profile.bio}</p>
        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-4 text-sm sm:gap-x-7 sm:text-base">
          <a href="/walk" className="action max-sm:gap-2 max-sm:px-4">Walk the valley <span aria-hidden="true">↗</span></a>
          <a href="#valley" className="ink">View map</a>
          <a href="#contact" className="ink">Get in touch</a>
        </div>
      </div>
      <div className="relative mx-auto w-full max-w-[20rem] md:max-w-[24rem]">
        {interactive ? <AvatarScene /> : (
          <div className="relative before:absolute before:inset-0 before:-translate-y-2 before:translate-x-2 before:rounded-t-full before:border before:border-accent/60">
            <Image src="/rikesh.webp" width={960} height={960} preload
              sizes="(max-width: 768px) 320px, 384px"
              alt="Rikesh Puri" className="relative w-full rounded-t-full" />
          </div>
        )}
        <button type="button" onClick={() => setInteractive(!interactive)}
          className="mx-auto flex min-h-11 cursor-pointer items-center gap-2 font-mono text-xs text-muted hover:text-accent">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M12 2 22 7v10l-10 5-10-5V7zM2 7l10 5 10-5M12 12v10"/>
          </svg>
          {interactive ? "Back to portrait" : "Try my 3D avatar"}
        </button>
      </div>
    </section>
  );
}
