"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { mount, Options } from "../valley/viewer";
import "./valley.css";

const Walk = dynamic(() => import("../walk/Walk"), {
  ssr: false,
  loading: () => (
    <div role="status" className="walk-loading">
      Opening the valley…
    </div>
  ),
});
const places = [
  {
    name: "The fields",
    note: "On my farm, I’m interested in what happens after harvest. How can a local grower show buyers what’s available while the produce is still fresh?",
    link: "How I started",
    href: "#about",
  },
  {
    name: "The school",
    note: "A race lasts seconds. Recording the finish, checking the scores and getting results to students can take much longer. That’s the part our team worked on in Morang.",
    link: "The Morang project",
    href: "#projects",
  },
  {
    name: "The café",
    note: "A single order passes from a customer to the counter, then to the kitchen and back. Those handoffs are what interest me about building software for hospitality.",
    link: "Explore YAFE ↗",
    href: "https://www.yukta.app/yafe",
  },
];

const defaults: Options = {
  selected: null,
  dusk: false,
  paused: false,
  turn: 0,
};
export function Valley() {
  const [walking, setWalking] = useState(false);
  const [view, setView] = useState(defaults);
  const [status, setStatus] = useState<"loading" | "ready" | "static">(
    "loading",
  );
  const [tour, setTour] = useState(false);
  const host = useRef<HTMLDivElement>(null);
  const pins = useRef<HTMLDivElement>(null);
  const viewer = useRef<ReturnType<typeof mount> | null>(null);
  useEffect(() => {
    let active = true;
    const el = host.current!;
    function fail() {
      if (!active) return;
      viewer.current?.dispose();
      viewer.current = null;
      setStatus("static");
    }
    if (!("IntersectionObserver" in window)) {
      queueMicrotask(fail);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (!window.WebGL2RenderingContext) {
          fail();
          return;
        }
        import("../valley/viewer")
          .then(({ mount }) => {
            if (!active) return;
            viewer.current = mount(
              el,
              Array.from(pins.current!.querySelectorAll("button")),
              defaults,
              fail,
              visit,
            );
            setStatus("ready");
          })
          .catch(fail);
      },
      { rootMargin: "180px" },
    );
    observer.observe(el);
    return () => {
      active = false;
      observer.disconnect();
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, []);
  useEffect(() => {
    viewer.current?.update(walking ? { ...view, paused: true } : view);
  }, [view, status, walking]);
  const ready = status === "ready";
  const place = view.selected === null ? null : places[view.selected];
  function visit(selected: number | null) {
    setTour(false);
    setView((v) => ({ ...v, selected, turn: 0 }));
  }
  useEffect(() => {
    if (!tour || !ready || view.paused) return;
    const id = window.setTimeout(() => {
      if (view.selected === 2) visit(null);
      else
        setView((v) => ({ ...v, selected: (v.selected ?? -1) + 1, turn: 0 }));
    }, 10000);
    return () => window.clearTimeout(id);
  }, [tour, ready, view.selected, view.paused]);
  return (
    <section
      id="valley"
      aria-label="Explore the valley"
      className="valley mx-auto max-w-6xl"
      onKeyDown={(e) => {
        if (!walking && e.key === "Escape") visit(null);
      }}
    >
      {walking && (
        <Walk
          initial={view.selected ?? 1}
          dusk={view.dusk}
          exit={() => setWalking(false)}
        />
      )}
      <div className="valley-tools">
        <h2 className="font-display text-2xl font-medium">
          Explore the valley
        </h2>
        {!ready && <a className="enter-walk inline-flex min-h-11 items-center text-sm" href="/walk">Walk the valley ↗</a>}
        {ready && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              className="enter-walk"
              onClick={() => {
                setTour(false);
                setWalking(true);
              }}
            >
              {place ? "Walk here" : "Walk the valley"} ↗
            </button>
            <button
              onClick={() => {
                if (tour) {
                  setTour(false);
                  return;
                }
                setView({ ...view, paused: false, selected: 0, turn: 0 });
                setTour(true);
              }}
            >
              {tour ? "End tour" : "Start tour"}
            </button>
            <button
              aria-label="Dusk lighting"
              aria-pressed={view.dusk}
              onClick={() => setView({ ...view, dusk: !view.dusk })}
            >
              <span aria-hidden="true">{view.dusk ? "☀" : "☾"}</span>{" "}
              {view.dusk ? "Daylight" : "Dusk"}
            </button>
            <button
              className="motion-toggle"
              onClick={() => setView({ ...view, paused: !view.paused })}
            >
              {view.paused ? "Resume motion" : "Pause motion"}
            </button>
          </div>
        )}
      </div>
      <div className="landscape" data-mode={status} data-dusk={view.dusk}>
        {!ready && (
          <Image
            width={1200}
            height={274}
            src="/valley.svg"
            alt="Terraced hills, a school track and a café in Nepal"
            className="absolute inset-0 h-full w-full object-contain object-bottom"
          />
        )}
        <div
          ref={host}
          className="absolute inset-0 cursor-grab active:cursor-grabbing"
        />
        <div ref={pins} className="markers" hidden={!ready || !!place}>
          {places.map((p, i) => (
            <button
              key={p.name}
              aria-label={"Visit " + p.name}
              onClick={() => {
                visit(i);
                document
                  .getElementById("place-" + i)
                  ?.focus({ preventScroll: true });
              }}
            >
              {i + 1}
            </button>
          ))}
        </div>
        {ready && (
          <div className="orbit">
            <button
              aria-label="Rotate left"
              onClick={() => setView({ ...view, turn: view.turn - 0.24 })}
            >
              ↶
            </button>
            <button onClick={() => visit(null)}>
              {place ? "All places" : "Reset view"}
            </button>
            <button
              aria-label="Rotate right"
              onClick={() => setView({ ...view, turn: view.turn + 0.24 })}
            >
              ↷
            </button>
          </div>
        )}
      </div>
      <div className="grid grid-cols-3">
        {places.map(({ name }, i) => (
          <button
            key={name}
            id={"place-" + i}
            className="destination"
            aria-expanded={view.selected === i}
            aria-controls="field-note"
            onClick={() => visit(view.selected === i ? null : i)}
          >
            <span>0{i + 1}</span>
            {name}
          </button>
        ))}
      </div>
      <div id="field-note" aria-live="polite" className="px-5 py-5 text-center">
        {place ? (
          <>
            <p className="mx-auto max-w-2xl font-display text-xl leading-relaxed">
              {place.note}
            </p>
            <a className="ink mt-4 inline-block" href={place.href}>
              {place.link}
            </a>
          </>
        ) : (
          <p className="text-sm text-muted">
            {ready
              ? "Choose Walk the valley to step inside the buildings, or tap a marker for its story."
              : "Choose a place to read its story."}
          </p>
        )}
      </div>
    </section>
  );
}
