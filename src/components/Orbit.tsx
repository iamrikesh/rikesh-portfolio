import { useRef, useState, type CSSProperties } from "react";
import { topics } from "@/content/topics";

export function Orbit({
  names,
  chapter,
}: {
  names: string[];
  chapter: string;
}) {
  const [selected, select] = useState(names[0]);
  const [placed, place] = useState<string[]>([]);
  const panel = useRef<HTMLDialogElement>(null);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    left: number;
    top: number;
    moved: boolean;
  } | null>(null);
  const detail = topics[selected];
  function reset(name: string) {
    place((old) => old.filter((n) => n !== name));
    const button = document.getElementById("chip-" + names.indexOf(name));
    button?.style.removeProperty("left");
    button?.style.removeProperty("top");
  }
  return (
    <>
      <div
        className="orbits"
        role="group"
        aria-label={chapter + " topics. Drag to move, select for details."}
      >
        {names.map((name, i) => (
          <button
            key={name}
            id={"chip-" + i}
            className={
              "orbit-button" + (placed.includes(name) ? " placed" : "")
            }
            style={
              {
                "--phase": (-32 * (i + 0.27)) / names.length + "s",
              } as CSSProperties
            }
            aria-haspopup="dialog"
            title={"Explore " + name + " · Drag to move"}
            onPointerDown={(e) => {
              if (!e.isPrimary || e.button !== 0) return;
              const b = e.currentTarget,
                r = b.getBoundingClientRect();
              drag.current = {
                id: e.pointerId,
                x: e.clientX,
                y: e.clientY,
                left: r.left + r.width / 2,
                top: r.top + r.height / 2,
                moved: false,
              };
              b.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d || d.id !== e.pointerId) return;
              const dx = e.clientX - d.x,
                dy = e.clientY - d.y;
              if (!d.moved && Math.hypot(dx, dy) < 5) return;
              const b = e.currentTarget;
              if (!d.moved) {
                d.moved = true;
                place((old) => (old.includes(name) ? old : [...old, name]));
              }
              const half = b.offsetWidth / 2 + 4;
              const w = b.parentElement!.clientWidth,
                h = b.parentElement!.clientHeight;
              b.style.left =
                (100 * Math.max(half, Math.min(w - half, d.left + dx))) / w +
                "%";
              b.style.top =
                (100 * Math.max(66, Math.min(h - 74, d.top + dy))) / h + "%";
            }}
            onLostPointerCapture={() => {
              if (drag.current) drag.current.id = -1;
            }}
            onClick={(e) => {
              const moved = drag.current?.moved;
              drag.current = null;
              if (moved && e.detail > 0) return;
              select(name);
              panel.current?.showModal();
            }}
          >
            <span>{name}</span>
          </button>
        ))}
      </div>
      <dialog
        className="topic-panel"
        aria-label={selected}
        ref={panel}
        onClick={(e) => {
          if (e.target === e.currentTarget) panel.current?.close();
        }}
      >
        <article>
          <header>
            <span>{chapter}</span>
            <button onClick={() => panel.current?.close()}>Close ×</button>
          </header>
          <h2>{selected}</h2>
          <p>{detail.body}</p>
          {detail.url && <a href={detail.url}>{detail.action} ↗</a>}
          {placed.includes(selected) && (
            <button
              className="return-chip"
              onClick={() => {
                reset(selected);
                panel.current?.close();
              }}
            >
              Return to orbit ↺
            </button>
          )}
        </article>
      </dialog>
    </>
  );
}
