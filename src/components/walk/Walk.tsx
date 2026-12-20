"use client";
import { useEffect, useRef, useState } from "react";
import { start, type Hud } from "./engine";
import { sites, systems } from "./campus";
import { guideStep, demoHint } from "./journey";
import { newLife, menu as foods } from "./life";
import { Play } from "./Play";
import { Music } from "./Music";
import "./walk.css";
import "./play.css";
import {rides,type Flight} from "./sky";
import "./sky.css";

const destinations = [
  ...sites,
  "Fields",
  "Class 7A",
  "Class 7B",
  "Volleyball",
  "Bridge",
  "Café table", "Wildflower meadow",
];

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
  const [hud, show] = useState<Hud>({
    area: "Valley path",
    action: "",
    place: initial,
    stage: initial > 2 ? "visit" : "door",
  });
  const [guided, setGuided] = useState(false);
  const [flight,setFlight]=useState<Flight|null>(null);
const [light,setLight]=useState<"Auto"|"Day"|"Night">("Auto");
 const [life, setLife] = useState(newLife);
  const [completed, setCompleted] = useState<number[]>([]);
  const [visited, setVisited] = useState<number[]>([]);
  const tip = guideStep(hud, completed, visited);
  function follow() {
    if (tip.target === -1 && hud.place === 3) engine.current?.log();
    else if (tip.target === -1) engine.current?.use();
    else if (tip.target === -2) exit();
    else jump(tip.target % 10, tip.target >= 10);
  }
  function toggleGuide() {
    engine.current?.guide(!guided);
    setGuided(!guided);
  }
  function complete(text: string) {
    save(text);
    if (demo !== null)
      setCompleted((v) => (v.includes(demo) ? v : [...v, demo]));
  }
  const [demo, setDemo] = useState<number | null>(null);
  const [failed, fail] = useState(false);
  const inCafe = !failed && (hud.area === sites[2] || life.seat >= 0);
  const music = useRef<HTMLDialogElement>(null);
  const player = (
    <button
      className="music-launch"
      aria-label="Music"
      title="Music (P)"
      onClick={() => music.current?.showModal()}
    >
      ♫ <span>Music</span>
    </button>
  );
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
    if(i>=20)engine.current?.ride(i-20);else engine.current?.go(i, inside);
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
        (h) => {
          show(h);
          setVisited((v) => (v.includes(h.place) ? v : [...v, h.place]));
        },
        (i) => {
          save("");
          setDemo(i);
          toggle(false);
        },
        () => fail(true),
        setLife,setFlight,
      );
      engine.current.guide(false);
    } catch {
      queueMicrotask(() => fail(true));
    }
    return () => {
      engine.current?.dispose();
      dialog.close();
      document.body.style.overflow = overflow;
    };
  }, [initial, dusk]);
 useEffect(()=>{
 if(light!=="Auto"){engine.current?.lighting(light==="Night");return}
 const abort=new AbortController();
 async function sync(){
 const hour=new Date().getHours();
 let night=hour<6||hour>=18;
 try{const response=await fetch("/api/daylight",{signal:abort.signal,cache:"no-store"});const data=await response.json();if(typeof data.night==="boolean")night=data.night}catch{/* Offline preview uses device hours. */}
 if(!abort.signal.aborted)engine.current?.lighting(night)
 }
 void sync();const timer=setInterval(sync,300000);
 return ()=>{abort.abort();clearInterval(timer)}
 },[initial,dusk,light])
  return (
    <dialog
      ref={modal}
      className="walk"
      aria-label="Walk through the valley"
      onCancel={(e) => {
        e.preventDefault();
        if (life.locked) engine.current?.release();
        else if (life.panel) engine.current?.panel(null);
        else if (life.playing || life.seat >= 0)
          engine.current?.command("Stand");
        else if (demo !== null) closeDemo();
        else if (help) toggle(false);
      }}
    >
      <div ref={host} className="walk-canvas" />
      <Music dialog={music} inside={inCafe} />
      {failed ? (
        <div className="walk-card">
          <h2>3D view unavailable</h2>
          <p>
            The 3D walk could not start. Check that WebGL 2 and hardware
            acceleration are available, or use the illustrated map.
          </p>
          <button onClick={exit}>Return to valley</button>
        </div>
      ) : life.panel ? (
        <Play
          key={life.panel}
          player={player}
          life={life}
          api={{
            command: (value) => engine.current?.command(value),
            panel: (value) => engine.current?.panel(value),
            log: () => engine.current?.log(),
          }}
        />
      ) : demo === null ? (
        <div className="walk-ui">
          <header>
            <button onClick={exit}>← Map</button>
            <strong>
              {flight?rides[flight.id]:life.playing
                ? "You " + life.score[0] + "  /  " + life.score[1] + " Nima"
                : life.seat >= 0
                  ? "Table " + (life.seat + 1)
                  : hud.area}
            </strong>
            {!flight&&!life.playing && (
              <button
                onClick={() => {
                  toggle(false);
                  engine.current?.panel("bag");
                }}
              >
                Bag
              </button>
            )}
            {player}
            <select
              ref={menu}
              aria-label="Go to a place"
              defaultValue=""
              onChange={(e) => {
                const value = Number(e.target.value);
                jump(value>=20?value:value%10,value>=10);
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
            <optgroup label="Sky rides">{rides.map((name,i)=><option key={name} value={20+i}>{name}</option>)}</optgroup></select>
            {!flight&&<button aria-label="Movement help" onClick={() => toggle(!help)}>
              ?
            </button>}
          </header>
<div className="sky-tools">
<button title="Switch lighting" onClick={()=>setLight(light==="Auto"?"Night":light==="Night"?"Day":"Auto")}>{light==="Night"?"☾":light==="Day"?"☀":"◐"} {light}</button>
{!flight&&!help&&!life.playing&&life.seat<0&&<button onClick={()=>jump(20)}>Fly drone</button>}
</div>
{flight&&<>
<div className="sky-info">{flight.landing?"Returning":flight.view} · {flight.height} m</div>
<div className="sky-buttons">
{[1,-1].map(v=><button key={v} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);engine.current?.lift(v)}} onLostPointerCapture={()=>engine.current?.lift(0)}>{flight.id===3?v>0?"Pump":"Ease":v>0?"↑ Up":"↓ Down"}</button>)}
</div>
<div className="sky-bar"><div><button onClick={()=>engine.current?.view()}>View</button>
{flight.id!==3&&<button disabled={flight.landing} onClick={()=>engine.current?.land()}>Land</button>}
<button onClick={()=>engine.current?.exitRide()}>Exit</button></div>
<small>{flight.id===3?"W / S swing":(flight.id===0?"WASD fly · ":"")+"Space / Shift altitude · L land"} · Mouse look · V view · Q exit</small></div>
</>}
{!flight&&<>

          {!help &&
            !life.playing &&
            life.seat < 0 &&
            (guided ? (
              <aside className="guide-panel">
                <button
                  className="guide-hide"
                  onClick={toggleGuide}
                  aria-label="Hide guide"
                >
                  ×
                </button>
                <div aria-live="polite" aria-atomic="true">
                  <b>Rikesh · {tip.title}</b>
                  <p>{tip.text}</p>
                </div>
                {tip.button && (
                  <button className="primary" onClick={follow}>
                    {tip.button} →
                  </button>
                )}
              </aside>
            ) : (
              <button className="show-guide" onClick={toggleGuide}>
                Show guide
              </button>
            ))}
          {!help && life.playing && (
            <div className="play-hint">
              {life.score[0]} – {life.score[1]} · First to 5 · A / D or stick ·
              Space or tap to hit
            </div>
          )}
          {!help && life.seat >= 0 && life.meal && (
            <div className="play-hint">
              {life.meal} ·{" "}
              {life.served ? "Delivered" : Math.ceil(life.due - life.now) + "s"}
            </div>
          )}
          {help && (
            <div className="walk-help">
              <p>
                Click the scene once for mouse look. Esc releases the cursor.
                Walk with WASD or the stick. On touchscreens drag to look
                around. Left and right arrows turn, R looks up and F looks down.
              </p>
              <p>
                Walk toward a door or press E to open it. Tap a computer or use
                the action button. Go to… takes you directly to any destination.
              </p>
              <p>
                Press I for crafting. Choose Fields to grow crops, Volleyball to
                play or Café table to sit, order and play board games. Q stands
                up or leaves a match. Press T near a person to chat. P opens
                music, N skips and M plays or pauses. Progress lasts for this
                visit.
              </p>
              <button onClick={() => toggle(false)}>Got it</button>
            </div>
          )}
</>}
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
{!flight&&<><footer>
            {hud.neighbor && !help && (
              <button onClick={() => engine.current?.talk()}>
                <kbd>T</kbd> Talk to {hud.neighbor}
              </button>
            )}
            {hud.action &&
              (!guided ||
                help ||
                life.playing ||
                life.seat >= 0 ||
                tip.target !== -1 ||
                !tip.button) && (
                <button
                  className="primary"
                  onClick={() => engine.current?.use()}
                >
                  <kbd>E</kbd> {hud.action}
                </button>
              )}
            <small>
              {life.playing
                ? "Q to leave · Time your return"
                : life.locked
                  ? "WASD · E to interact · I bag · P music · Esc cursor"
                  : life.seat >= 0
                    ? "E for table · Q to stand"
                    : "Click scene for mouse look · WASD to walk"}
            </small>
          </footer>
          <button
            className="turn-back"
            onClick={() =>
              life.playing || life.seat >= 0
                ? engine.current?.command("Stand")
                : engine.current?.turn()
            }
          >
            {life.playing
              ? "Leave match"
              : life.seat >= 0
                ? "Stand up"
                : "Turn around"}
          </button></>}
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
            {player}
            <p className="walk-label">Interactive example · Sample data only</p>
            {guided && (
              <p aria-live="polite">
                Rikesh · {demoHint(demo, !!saved, total)}
              </p>
            )}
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
                    complete(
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
                    complete(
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
                  <button
                    disabled={kg === 1}
                    onClick={() => {
                      weigh(kg - 1);
                      save("");
                    }}
                  >
                    −
                  </button>
                  {kg} kg
                  <button
                    onClick={() => {
                      weigh(kg + 1);
                      save("");
                    }}
                  >
                    +
                  </button>
                </div>
                <button
                  className="primary"
                  onClick={() => {
                    record(harvest + kg);
                    complete("Added " + kg + " kg to the cabin log");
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
