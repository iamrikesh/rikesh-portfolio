"use client";
import { useEffect, useRef, useState } from "react";
import { start, type Hud } from "./engine";
import { sites, systems } from "./campus";
import "./walk.css";

const destinations = [
  ...sites,
  "Fields",
  "Class 7A",
  "Class 7B",
  "Pitch",
  "Bridge",
];
const foods = ["Masala tea", "Coffee", "Veg momo"];
const prices = [80, 150, 180];
export default function Walk({
  initial,
  dusk,
  exit,
}: {
  initial: number;
  dusk: boolean;
  exit: () => void;
}) {
  const modal = useRef<HTMLDialogElement>(null),
    host = useRef<HTMLDivElement>(null);
  const engine = useRef<ReturnType<typeof start> | null>(null);
  const [hud, show] = useState<Hud>({ area: "Valley path", action: "" });
  const [demo, setDemo] = useState<number | null>(null);
  const [failed, fail] = useState(false);
  const [help, toggle] = useState(false);
  const [attendance, mark] = useState([true, true, false, true]);
  const [basket, order] = useState([0, 0, 0]);
  const [kg, weigh] = useState(5);
  const [saved, save] = useState("");
  const [harvest, record] = useState(0);
  const [sent, send] = useState(0);
  const total = basket.reduce((sum, count, i) => sum + count * prices[i], 0);
  const menu = useRef<HTMLSelectElement>(null);
  const closeDemo = () => {
    setDemo(null);
    engine.current?.resume();
    modal.current?.focus();
  };
  function jump(i: number, inside = false) {
    engine.current?.go(i, inside);
    toggle(false);
    if (menu.current) menu.current.value = "";
    modal.current?.focus();
  }
  useEffect(() => {
    const dialog = modal.current!;
    dialog.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    try {
      engine.current = start(
        host.current!,
        initial,
        dusk,
        show,
        (i) => {
          save("");
          setDemo(i);
          toggle(false);
        },
        () => fail(true),
      );
    } catch {
      queueMicrotask(() => fail(true));
    }
    return () => {
      engine.current?.dispose();
      dialog.close();
      document.body.style.overflow = overflow;
    };
  }, [initial, dusk]);
  return (
    <dialog
      ref={modal}
      className="walk"
      aria-label="Walk through the valley"
      onCancel={(e) => {
        e.preventDefault();
        if (demo !== null) closeDemo();
        else if (help) toggle(false);
        else exit();
      }}
    >
      <div ref={host} className="walk-canvas" />
      {failed ? (
        <div className="walk-card">
          <h2>3D view unavailable</h2>
          <p>The 3D walk could not start. Check that WebGL 2 and hardware acceleration are available, or use the illustrated map.</p>
          <button onClick={exit}>Return to valley</button>
        </div>
      ) : demo === null ? (
        <div className="walk-ui">
          <header>
            <button onClick={exit}>← Map</button>
            <strong>{hud.area}</strong>
            <select
              ref={menu}
              aria-label="Go to a place"
              defaultValue=""
              onChange={(e) => {
                const value = Number(e.target.value);
                jump(value % 10, value >= 10);
              }}
            >
              <option disabled value="">
                Go to…
              </option>
              {destinations.map((name, i) => (
                <option value={i} key={name}>
                  {name}
                </option>
              ))}
              {systems.map((s, i) => (
                <option value={10 + i} key={s}>
                  {s} desk
                </option>
              ))}
            </select>
            <button aria-label="Movement help" onClick={() => toggle(!help)}>
              ?
            </button>
          </header>
          {help && (
            <div className="walk-help">
              <p>
                Walk with W A S D or the thumbstick. Drag the view to look
                around. Left and right arrows turn, R looks up and F looks down.
              </p>
              <p>
                Walk toward a door or press E to open it. Tap a computer or use
                the action button. Go to… takes you directly to any destination.
              </p>
              <button onClick={() => toggle(false)}>Got it</button>
            </div>
          )}
          <span className="aim" aria-hidden="true" />
          <div
            className="joystick"
            role="group"
            aria-label="Drag to walk"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              move(e.currentTarget, e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId))
                move(e.currentTarget, e.clientX, e.clientY);
            }}
            onLostPointerCapture={(e) => {
              engine.current?.stick(0, 0);
              e.currentTarget.style.setProperty("--move", "translate(0,0)");
            }}
          >
            <span />
          </div>
          <footer>
            {hud.action && (
              <button className="primary" onClick={() => engine.current?.use()}>
                <kbd>E</kbd> {hud.action}
              </button>
            )}
            <small>WASD to walk · Drag to look</small>
          </footer>
          <button className="turn-back" onClick={() => engine.current?.turn()}>
            Turn around
          </button>
        </div>
      ) : (
        <div className="walk-overlay">
          <div
            className="walk-card"
            role="region"
            aria-label={systems[demo] + " demonstration"}
          >
            <header>
              <h2>{systems[demo]}</h2>
              <button autoFocus onClick={closeDemo}>
                Back to walk ×
              </button>
            </header>
            <p className="walk-label">Interactive example · Sample data only</p>
            {demo === 1 ? (
              <>
                <h3>Class 7A · Attendance</h3>
                {["Student 01", "Student 02", "Student 03", "Student 04"].map(
                  (n, i) => (
                    <div className="walk-row" key={n}>
                      {n}
                      <button
                        aria-pressed={attendance[i]}
                        onClick={() => {
                          mark(attendance.map((v, j) => (i === j ? !v : v)));
                          save("");
                        }}
                      >
                        {attendance[i] ? "✓ Present" : "Absent"}
                      </button>
                    </div>
                  ),
                )}
                <button
                  className="primary"
                  onClick={() =>
                    save(
                      "Saved here · " +
                        attendance.filter(Boolean).length +
                        " of 4 present",
                    )
                  }
                >
                  Save attendance
                </button>
              </>
            ) : demo === 2 ? (
              <>
                <h3>Table 04 · New order</h3>
                {foods.map((item, i) => (
                  <div className="walk-row" key={item}>
                    <div>
                      {item}
                      <small>NPR {prices[i]}</small>
                    </div>
                    <div>
                      {[-1, 1].map((d) => (
                        <button
                          key={d}
                          aria-label={(d < 0 ? "Remove " : "Add ") + item}
                          disabled={d < 0 && !basket[i]}
                          onClick={() => {
                            order(basket.map((v, j) => (i === j ? v + d : v)));
                            save("");
                          }}
                        >
                          {d < 0 ? "−" : "+"}
                        </button>
                      ))}{" "}
                      <b>× {basket[i]}</b>
                    </div>
                  </div>
                ))}
                <button
                  className="primary"
                  disabled={!total}
                  onClick={() => {
                    send(sent + 1);
                    save(
                      "Demo kitchen ticket #" + (sent + 1) + " · NPR " + total,
                    );
                    order([0, 0, 0]);
                  }}
                >
                  Send to kitchen · NPR {total}
                </button>
              </>
            ) : (
              <>
                <h3>Tomatoes · Plot 01</h3>
                <p>Recorded today · {harvest} kg</p>
                <div className="walk-row">
                  <button disabled={kg === 1} onClick={() => weigh(kg - 1)}>
                    −
                  </button>
                  {kg} kg<button onClick={() => weigh(kg + 1)}>+</button>
                </div>
                <button
                  className="primary"
                  onClick={() => {
                    record(harvest + kg);
                    save("Added " + kg + " kg to the cabin log");
                  }}
                >
                  Record harvest
                </button>
              </>
            )}
            <p role="status">{saved}</p>
            <small>
              This simulation resets on leaving the walk. It is independent of
              live systems.
            </small>
          </div>
        </div>
      )}
    </dialog>
  );
  function move(el: HTMLDivElement, x: number, y: number) {
    const r = el.getBoundingClientRect(),
      dx = x - r.left - r.width / 2,
      dy = y - r.top - r.height / 2;
    const reach = r.width * 0.32,
      scale = Math.max(reach, Math.hypot(dx, dy));
    engine.current?.stick(dx / scale, dy / scale);
    el.style.setProperty(
      "--move",
      "translate(" +
        (dx / scale) * reach +
        "px," +
        (dy / scale) * reach +
        "px)",
    );
  }
}
