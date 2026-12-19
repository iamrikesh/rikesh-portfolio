"use client";

import Image from "next/image";
import { useState } from "react";

const places = [
  { name: "The fields", note: "On my farm, I’m interested in what happens after harvest. How can a local grower show buyers what’s available while the produce is still fresh?" },
  { name: "The school", note: "A race lasts seconds. Recording the finish, checking the scores and getting results to students can take much longer. That’s the part our team worked on in Morang." },
  { name: "The café", note: "A single order passes from a customer to the counter, then to the kitchen and back. Those handoffs are what interest me about building software for hospitality." },
];

export function Valley() {
  const [selected, select] = useState<number | null>(null);
  return (
    <figure className="mx-auto max-w-6xl">
      <Image width={1200} height={274} src="/valley.svg" alt="An illustrated valley in Nepal with hillside terraces, a school track and a café." className="w-full" />
      <figcaption>
        <div className="grid grid-cols-3" aria-label="Notes from the valley" role="group">
          {places.map(({ name }, i) => (
            <button key={name} type="button" aria-expanded={selected === i} aria-controls="field-note"
              onClick={() => select(selected === i ? null : i)}
              className="flex min-h-12 cursor-pointer items-center justify-center gap-1 font-mono text-[11px] text-muted hover:text-accent aria-expanded:text-accent sm:gap-3 sm:text-sm">
              {name}<span aria-hidden="true" className="text-accent">{selected === i ? "−" : "+"}</span>
            </button>
          ))}
        </div>
        <p id="field-note" hidden={selected === null} className="mx-auto max-w-2xl px-6 pt-4 pb-9 text-center font-display text-xl leading-relaxed italic">
          {selected !== null && places[selected].note}
        </p>
      </figcaption>
    </figure>
  );
}
