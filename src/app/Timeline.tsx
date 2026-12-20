"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { profile } from "@/content/profile";
import { stops } from "@/content/timeline";
import { stage } from "@/components/stage";
import { Orbit } from "@/components/Orbit";
import "@fontsource/barlow-condensed/latin-800.css";
import "./timeline.css";
import "./preview.css";

const last = stops.length - 1;
const email = "mailto:" + profile.email;
export default function Home() {
  const [active, setActive] = useState(0),
    [study, select] = useState(0);
  const canvas = useRef<HTMLCanvasElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const idx = useRef(0);
  const stop = stops[active],
    item = stop.cases[study] ?? stop.cases[0];
  const [copied, copy] = useState(false);
  function go(n: number, animate = true) {
    const id = stops[n].id;
    document.getElementById(id)?.scrollIntoView({
      behavior:
        animate &&
        Math.abs(idx.current - n) === 1 &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "smooth"
          : "instant",
    });
    history.replaceState(null, "", "#" + id);
  }
  useEffect(() => {
    const el = canvas.current!;
    const scene = stage(
      el,
      () => idx.current,
      (height) => window.scrollY / height,
    );
    function update() {
      const n = Math.max(
        0,
        Math.min(last, Math.round(window.scrollY / el.clientHeight)),
      );
      if (n !== idx.current) {
        idx.current = n;
        setActive(n);
        scene.request();
        if (location.hash !== "#" + stops[n].id)
          history.replaceState(null, "", "#" + stops[n].id);
      }
    }
    function key(e: KeyboardEvent) {
      if (
        document.querySelector("dialog[open]") ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        e.target instanceof HTMLInputElement
      )
        return;
      if (
        [
          "ArrowUp",
          "ArrowLeft",
          "ArrowDown",
          "ArrowRight",
          "PageDown",
          "PageUp",
          "End",
          "Home",
        ].includes(e.key)
      ) {
        e.preventDefault();
        go(
          e.key === "Home"
            ? 0
            : e.key === "End"
              ? last
              : Math.max(
                  0,
                  Math.min(
                    last,
                    idx.current + (/Left|Up/.test(e.key) ? -1 : 1),
                  ),
                ),
        );
      }
    }
    const n = stops.findIndex((s) => "#" + s.id === location.hash);
    if (n > 0) go(n, false);
    if (location.hash === "#valley") go(7);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("keydown", key);
    const observer = new ResizeObserver(() => {
      if (idx.current) go(idx.current, false);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      scene.dispose();
      window.removeEventListener("scroll", update);
      window.removeEventListener("keydown", key);
    };
  }, []);
  function open(n: number) {
    select(n);
    dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
  }
  return (
    <main id="main" className={"folio " + (active % 2 ? "paper" : "night")}>
      {stops.map((s) => (
        <div className="stop" id={s.id} key={s.id} aria-hidden="true" />
      ))}
      <div className="exhibit">
        <canvas ref={canvas} aria-hidden="true" />
        {stop.chips.length > 0 && (
          <Orbit key={stop.id} chapter={stop.label} names={stop.chips} />
        )}
        <div
          className="letters"
          role="group"
          aria-label="Draggable letters. Double-click a letter to reset."
        />
        <header className="bar">
          <button onClick={() => go(0)}>Rikesh Puri</button>
          <nav aria-label="Portfolio">
            <a href="/about">About</a>
            <a href="/projects">Projects</a>
            <a href="/walk">3D Walk</a>
            <a href={email}>Email</a>
            {profile.socials.map((s) => (
              <a key={s.label} href={s.url}>
                {s.label}
              </a>
            ))}
          </nav>
        </header>
        <h1 className="sr-only">
          Rikesh Puri · Co-founder and COO at Yukta Applications
        </h1>
        <div className="sides" key={active} aria-live="polite">
          <section
            className={
              "story " + (active === 0 || active === last ? "intro" : "")
            }
          >
            {active === 0 ? (
              <>
                <h2>
                  Co-founder &amp; COO,
                  <br /> Yukta Applications.
                </h2>
                <p>{stop.lead}</p>
                <div className="start">
                  <button onClick={() => go(1)}>Start at 2016 ↓</button>
                  <span>or scroll down</span>
                </div>
              </>
            ) : active === last ? (
              <>
                <h2>Get in touch.</h2>
                <p>
                  Based in {profile.location}. For product demos or
                  partnerships,{" "}
                  <a href="https://www.yukta.app/contact">contact Yukta</a>. To
                  work with us, visit{" "}
                  <a href="https://www.yukta.app/career">Yukta careers</a>.
                </p>
                <a href={email}>{profile.email}</a>
                <button
                  className="copy"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(profile.email);
                      copy(true);
                      setTimeout(() => copy(false), 2200);
                    } catch {
                      location.href = email;
                    }
                  }}
                >
                  {copied ? "Copied" : "Copy"}
                </button>
              </>
            ) : (
              <>
                <h2>{stop.date.replace("–", " — 20")}</h2>
                <div className="mono">{stop.role}</div>
                <h3>{stop.lead}</h3>
                <p>{stop.body}</p>
              </>
            )}
          </section>
          {stop.tasks.length > 0 && (
            <aside className="notes">
              <div className="duties">
                <h3 className="mono">
                  {active === 7 ? "Tools I use" : "What I did"}
                </h3>
                <ul>
                  {stop.tasks.map((task) => (
                    <li key={task}>{task}</li>
                  ))}
                </ul>
              </div>
              {stop.cases.length > 0 && (
                <div className="cases">
                  <h3 className="mono">Projects</h3>
                  {stop.cases.map((entry, j) => (
                    <button key={entry.name} onClick={() => open(j)}>
                      {entry.name} <small>case</small>
                    </button>
                  ))}
                </div>
              )}
            </aside>
          )}
        </div>
        {active > 0 && (
          <button
            className="next"
            onClick={() => go((active + 1) % stops.length)}
          >
            {active === last
              ? "Back to start ↑"
              : "Next · " + stops[active + 1].label + " ↓"}
          </button>
        )}
        <nav className="rail" aria-label="Career stops">
          <input
            type="range"
            aria-label="Timeline"
            min={0}
            max={last}
            value={active}
            aria-valuetext={stop.label}
            onChange={(e) => go(+e.target.value, false)}
            style={{ backgroundSize: (active / last) * 100 + "% 2px" }}
          />
          <div>
            {stops.map((s, j) => (
              <button
                key={s.id}
                onClick={() => go(j)}
                aria-label={s.date + " " + s.label}
                aria-current={active === j ? "step" : undefined}
              >
                <span
                  data-short={
                    [
                      "Hi",
                      "16–18",
                      "19–25",
                      "2024",
                      "2025",
                      "Dec",
                      "Today",
                      "Build",
                      "Now",
                    ][j]
                  }
                >
                  {s.date.replace("Dec ", "").replace("Ongoing", "Build")}
                </span>
                <b>{s.label}</b>
              </button>
            ))}
          </div>
        </nav>
      </div>
      <dialog
        ref={dialog}
        className="study"
        aria-label="Project case study"
        onClick={(e) => {
          if (e.clientX < e.currentTarget.getBoundingClientRect().left)
            dialog.current?.close();
        }}
      >
        {item && (
          <>
            <header>
              <span>
                Case {study + 1} / {stop.cases.length} · {stop.label}
              </span>
              <button onClick={() => dialog.current?.close()}>Close ×</button>
            </header>
            <article key={item.name}>
              <h2>{item.name}</h2>
              {item.name === "Interactive portrait" ? (
                <Image
                  src="/rikesh.webp"
                  width={960}
                  height={960}
                  alt="Original portrait of Rikesh Puri"
                  className="w-full max-h-[44vh] object-cover object-[50%_36%]"
                />
              ) : (
                <div className="plate" aria-hidden="true">
                  <div>
                    {item.name
                      .split(" ")
                      .map((w) =>
                        w.length > 2 && w === w.toUpperCase() ? w : w[0],
                      )
                      .join("")
                      .slice(0, 4)}
                  </div>
                  <span>
                    {stop.title} / 0{study + 1}
                  </span>
                </div>
              )}
              <div className="spec">
                <span>{stop.role}</span>
                <span>{item.stack}</span>
              </div>
              <h3>{item.text}</h3>
              <p>{item.detail}</p>
              {item.url && (
                <a href={item.url}>
                  {item.url.startsWith("/walk")
                    ? "Enter the valley"
                    : item.url.includes("github")
                      ? "View the code"
                      : item.url.includes("linkedin")
                        ? "Read the event update"
                        : "Explore " + item.name}{" "}
                  ↗
                </a>
              )}
              {stop.cases.length > 1 && (
                <button onClick={() => open((study + 1) % stop.cases.length)}>
                  Next project →
                </button>
              )}
            </article>
          </>
        )}
      </dialog>
      <noscript>
        <div className="plain">
          <h1>Rikesh Puri · Co-founder and COO at Yukta Applications</h1>
          <nav>
            <a href="/about">About Rikesh</a> ·{" "}
            <a href="/projects">Software projects</a> ·{" "}
            <a href="/walk">3D walk</a>
          </nav>
          {stops.map((s) => (
            <article key={s.id}>
              <h2>
                {s.label} · {s.date}
              </h2>
              {s.role}
              <h3>{s.lead}</h3>
              <p>{s.body}</p>
              {s.cases.map((c) => (
                <p key={c.name}>
                  <a href={c.url}>{c.name}</a> — {c.text}
                </p>
              ))}
            </article>
          ))}
          <a href={email}>{profile.email}</a>
        </div>
      </noscript>
    </main>
  );
}
