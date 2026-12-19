"use client";

import Walk from "@/components/walk/Walk";

export default function WalkEntry() {
  return (
    <Walk
      initial={1}
      dusk={false}
      exit={() => window.location.assign("/#skills")}
    />
  );
}
