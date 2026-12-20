import { useState } from "react";
import type { start } from "./engine";
import { menu, neighbors, recipes, type Life } from "./life";
import { ChessTable, Ludo } from "./Boards";
type Engine = ReturnType<typeof start>;
export function Play({
  life: l,
  player,
  api,
}: {
  life: Life;
  player: React.ReactNode;
  api: Pick<Engine, "command" | "panel" | "log">;
}) {
  const [reply, say] = useState(1);
  const { command: act, panel: open } = api;
  const p = l.panel,
    bed = l.beds[l.bed],
    wait = Math.ceil(bed.ready - l.now);
  const friend = neighbors[l.guest];
  const table = l.seat >= 0;
  const time = Math.max(0, Math.ceil(l.due - l.now));
  const title =
    p === "bag"
      ? "Your bag"
      : p === "talk"
        ? friend[0]
        : p === "garden"
          ? "Kitchen garden"
          : p === "table"
            ? "Hillside café"
            : p === "chess"
              ? "Chess with Tara"
              : "Mini Ludo";
  function back() {
    open(table && p !== "table" ? "table" : null);
  }
  return (
    <div
      className={
        "walk-overlay play-overlay " +
        (p === "garden" || p === "table" ? "side-panel" : "")
      }
    >
      <div className="walk-card play-card" role="region" aria-label={title}>
        <header>
          <h2>{title}</h2>
          <button aria-label="Close panel" onClick={() => open(null)}>
            ×
          </button>
        </header>
        {player}
        {table && l.meal && (
          <div className="ticket" role="status">
            {l.meal} · {l.served ? "Delivered" : time + "s to your table"}
          </div>
        )}
        {p === "bag" && (
          <>
            <div className="items">
              {Object.entries(l.bag).map(([key, n]) => (
                <div key={key}>
                  <b>{n}</b> {key}
                  {(key === "Salad" || menu.includes(key)) && n > 0 && (
                    <button onClick={() => act("Use " + key)}>
                      {["Masala tea", "Coffee"].includes(key) ? "Drink" : "Eat"}
                    </button>
                  )}
                </div>
              ))}
            </div>
            <small>
              Watering can · Unlimited water. Your items last for this visit.
            </small>
            <h3>Craft at the workbench</h3>
            {recipes.map((r) => (
              <div className="walk-row" key={r.item}>
                <div>
                  <b>{r.item}</b> ·{" "}
                  {Object.entries(r.cost)
                    .map(([k, n]) => n + " " + k.toLowerCase())
                    .join(" + ")}
                  <small>{r.hint}</small>
                </div>
                <button
                  disabled={
                    !Object.entries(r.cost).every(([k, n]) => l.bag[k] >= n)
                  }
                  onClick={() => act(r.item)}
                >
                  Craft
                </button>
              </div>
            ))}
          </>
        )}
        {p === "garden" && (
          <>
            <div className="beds">
              {l.beds.map((b, i) => (
                <button
                  key={i}
                  aria-pressed={i === l.bed}
                  onClick={() => act("Bed" + i)}
                >
                  Bed {i + 1}
                  <span>{b.crop || "Empty"}</span>
                </button>
              ))}
            </div>
            <p>
              {!bed.crop
                ? "Choose a seed to plant."
                : !bed.ready
                  ? "A little water will start growth."
                  : wait > 0
                    ? bed.crop + " · " + wait + "s until ripe"
                    : bed.crop + " · Ready to pick"}
            </p>
            {bed.ready > 0 && (
              <progress
                max={bed.ready - bed.watered}
                value={Math.min(l.now, bed.ready) - bed.watered}
              />
            )}
            {!bed.crop ? (
              <>
                {["Tomato", "Carrot"].map((c) => (
                  <button
                    disabled={!l.bag.Seeds}
                    onClick={() => act(c)}
                    key={c}
                  >
                    Plant {c.toLowerCase()}
                  </button>
                ))}
                {!l.bag.Seeds && (
                  <button onClick={() => act("Gather")}>Collect seeds</button>
                )}
              </>
            ) : !bed.ready ? (
              <button onClick={() => act("Water")}>Water crop</button>
            ) : wait <= 0 ? (
              <button onClick={() => act("Harvest")}>Harvest</button>
            ) : (
              <button disabled={!l.bag.Compost} onClick={() => act("Feed")}>
                Add compost
              </button>
            )}
            <small>
              {l.bag.Seeds} seeds · {l.bag.Compost} compost · 18s to grow
            </small>
            <button onClick={() => open("bag")}>Bag & craft</button>
            <button onClick={api.log}>Harvest log</button>
          </>
        )}
        {p === "table" && (
          <>
            <p>
              Take a break with Tara. Your seat is yours until you stand up.
            </p>
            {!l.meal ? (
              <div className="orders">
                {menu.map((item, i) => (
                  <button key={item} onClick={() => act(item)}>
                    {item}
                    <span>NPR {[80, 150, 180][i]}</span>
                  </button>
                ))}
              </div>
            ) : l.served ? (
              <button onClick={() => act("Pack")}>Pack order in bag</button>
            ) : (
              <button onClick={() => open(null)}>Watch for delivery</button>
            )}
            <small>Practice orders only · No payment</small>
            <h3>At this table</h3>
            <button
              onClick={() => {
                say(1);
                act("Talk");
              }}
            >
              Chat
            </button>
            <button onClick={() => open("chess")}>Chess</button>
            <button onClick={() => open("ludo")}>Ludo</button>
            <button className="primary" onClick={() => act("Stand")}>
              {l.meal ? "Leave order & stand up" : "Stand up"}
            </button>
          </>
        )}
        {p === "talk" && (
          <>
            <p className="speech">{friend[reply]}</p>
            {[2, 4].map((i) => (
              <button key={i} onClick={() => say(i + 1)}>
                {friend[i]}
              </button>
            ))}
            <button onClick={back}>
              {table ? "Back to table" : "See you later"}
            </button>
          </>
        )}
        {p === "chess" && <ChessTable />}
        {p === "ludo" && <Ludo />}
        {(p === "chess" || p === "ludo") && (
          <button onClick={back}>Leave game</button>
        )}
        {l.note && <p role="status">{l.note}</p>}
      </div>
    </div>
  );
}
