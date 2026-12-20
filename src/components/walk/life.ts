import * as T from "three";
import type { campus } from "./campus";

export const tables = [
  [18.8, -3.2],
  [27.2, -8.6],
  [27.4, 2.5],
];
export const menu = ["Masala tea", "Coffee", "Veg momo"];
export const plots = [-21.5, -20.4, -19.3];
export type Panel =
  | "bag"
  | "table"
  | "talk"
  | "chess"
  | "ludo"
  | "garden"
  | null;
export type Bed = { crop: string; watered: number; ready: number };
export const recipes = [
  { item: "Compost", cost: { Tomato: 1 }, hint: "Grow crops twice as fast" },
  {
    item: "Salad",
    cost: { Tomato: 1, Carrot: 1 },
    hint: "Pack two vegetables into one meal",
  },
  { item: "Seed mix", cost: { Carrot: 1 }, hint: "Makes four seeds" },
] as const;
export const neighbors: Record<
  string,
  [string, string, string, string, string, string]
> = {
  farm: [
    "Maya",
    "I look after these terraces. See the bare patch by the path?",
    "How do I grow food?",
    "Choose a bed, plant a seed and water it. Pick the crop when it ripens.",
    "What do you make?",
    "I turn tomatoes into compost for the next planting. Try it in your bag.",
  ],
  teach: [
    "Kiran",
    "We’re using the garden for a science lesson.",
    "What are you measuring?",
    "Growth times. Try two beds, one with compost and one without.",
    "Where is the register?",
    "The school desk has a practice attendance sheet.",
  ],
  staff: [
    "Asha",
    "Welcome! I help keep this desk running.",
    "What can I try?",
    "The computer is a working demo. Any changes stay in this visit.",
    "Where should I go next?",
    "The café regulars love a game. Look for a table with two guests.",
  ],
  play: [
    "Nima",
    "Fancy a rally?",
    "How do I play?",
    "Serve, follow the ball and return it as it reaches you. A well-timed hit is harder to catch.",
    "Who wins?",
    "First to five. My favourite part is the last point.",
  ],
  walk: [
    "Hari",
    "I walk this path every morning.",
    "Any good views?",
    "Try the bridge beyond the pitch. Turn around to see the whole school.",
    "Where can I get lunch?",
    "At the café east of school. Find a table with two guests.",
  ],
  student: [
    "Samir",
    "We’re taking a break between lessons.",
    "What are you learning?",
    "Our class records the harvest at the cabin.",
    "What about after class?",
    "Nima is setting up the volleyball net outside.",
  ],
  guest: [
    "Tara",
    "There’s a free chair here. Stay for a game?",
    "What do you play?",
    "I like chess. My friend prefers a quick round of Ludo.",
    "What do you recommend?",
    "The steamed momo. They’ll bring your order right to this table.",
  ],
  chat: [
    "Dev",
    "We just came in from the fields.",
    "What did you pick?",
    "Carrots and tomatoes. We made a salad on the way here.",
    "Who plays here?",
    "Tara and her friends at the tables. Take the empty chair.",
  ],
};
export function newLife() {
  return {
    panel: null as Panel,
    locked: false,
    seat: -1,
    guest: "guest",
    bed: 0,
    beds: plots.map(() => ({ crop: "", watered: 0, ready: 0 })),
    bag: { Seeds: 6, Tomato: 0, Carrot: 0, Compost: 0, Salad: 0 } as Record<
      string,
      number
    >,
    meal: "",
    due: 0,
    served: false,
    now: 0,
    playing: false,
    score: [0, 0],
    prompt: "",
    note: "",
  };
}
export type Life = ReturnType<typeof newLife>;
export function garden(l: Life, what: string) {
  const bed = l.beds[l.bed],
    b = l.bag;
  if (!bed.crop && ["Tomato", "Carrot"].includes(what) && b.Seeds > 0) {
    bed.crop = what;
    b.Seeds--;
    l.note = "Planted. Water this bed to start growing.";
  }
  if (bed.crop && !bed.ready && what === "Water") {
    bed.watered = l.now;
    bed.ready = l.now + 18;
    l.note = "Watered. You can explore while your crop grows.";
  }
  if (what === "Feed" && b.Compost > 0 && bed.ready > l.now) {
    b.Compost--;
    bed.ready = (bed.ready + l.now) / 2;
    l.note = "Compost added.";
  }
  if (what === "Harvest" && bed.ready && l.now >= bed.ready) {
    b[bed.crop] += 2;
    b.Seeds += 2;
    l.note = "Picked 2 " + bed.crop.toLowerCase() + " · recovered 2 seeds";
    bed.crop = "";
    bed.ready = bed.watered = 0;
  }
  const recipe = recipes.find((r) => r.item === what);
  if (recipe && Object.entries(recipe.cost).every(([k, n]) => b[k] >= n)) {
    for (const [k, n] of Object.entries(recipe.cost)) b[k] -= n;
    if (what === "Seed mix") b.Seeds += 4;
    else b[what]++;
    l.note = "Crafted " + what.toLowerCase();
  }
}

export function activity(
  scene: T.Scene,
  world: ReturnType<typeof campus>,
  publish: (l: Life) => void,
) {
  const l = newLife();
  function refresh() {
    publish({
      ...l,
      bag: { ...l.bag },
      beds: l.beds.map((b) => ({ ...b })),
      score: [...l.score],
    });
  }
  function shape(
    parent: T.Object3D,
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    round = false,
  ) {
    const obj = new T.Mesh(
      round ? new T.SphereGeometry(0.5, 12, 8) : new T.BoxGeometry(),
      new T.MeshLambertMaterial({ color }),
    );
    obj.scale.set(w, h, d);
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  const plants = plots.map((x) => {
    const soil = shape(scene, 0x623f2a, x, 0.19, 9, 1, 0.08, 1.12);
    const leaves = new T.Group();
    leaves.position.set(x, 0.22, 9);
    scene.add(leaves);
    shape(leaves, 0x40672f, 0, 0.34, 0, 0.06, 0.7, 0.06);
    const fruit = [];
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const leaf = shape(
        leaves,
        0x74ad36,
        0.14 * Math.cos(a),
        0.33 + i * 0.1,
        0.14 * Math.sin(a),
        0.36,
        0.085,
        0.18,
      );
      leaf.rotation.set(0, -a, 0.45);
      fruit.push(
        shape(
          leaves,
          0xef4b21,
          0.18 * Math.cos(a),
          0.24 + i * 0.09,
          0.18 * Math.sin(a),
          0.18,
          0.18,
          0.18,
          true,
        ),
      );
    }
    return { soil, leaves, fruit };
  });
  const tray = new T.Group(),
    waiter = new T.Group();
  scene.add(tray, waiter);
  shape(tray, 0xfdf1d5, 0, 0, 0, 0.43, 0.04, 0.43, true);
  const cup = shape(tray, 0xe7af56, 0, 0.11, 0, 0.16, 0.21, 0.16);
  const filling = shape(tray, 0x552e17, 0, 0.219, 0, 0.14, 0.01, 0.14);
  const dumplings = Array.from({ length: 5 }, (_, i) =>
    shape(
      tray,
      0xffce82,
      0.12 * Math.cos(i * 1.257),
      0.063,
      0.12 * Math.sin(i * 1.257),
      0.14,
      0.1,
      0.14,
      true,
    ),
  );
  shape(waiter, 0x387873, 0, 1, 0, 0.48, 0.66, 0.28);
  shape(waiter, 0xbd8053, 0, 1.56, 0, 0.35, 0.4, 0.35);
  shape(waiter, 0x35231b, 0, 1.78, 0, 0.38, 0.12, 0.37);
  const legs = [-1, 1].map((s) => {
    shape(waiter, 0x322820, 0.18, 1.59, s * 0.08, 0.02, 0.04, 0.035);
    shape(waiter, 0xbd8053, 0.19, 1.12, s * 0.25, 0.48, 0.12, 0.11);
    return shape(waiter, 0x273640, 0, 0.38, s * 0.13, 0.18, 0.76, 0.17);
  });
  const ball = shape(scene, 0xffc542, 4, 1.4, 12.5, 0.44, 0.44, 0.44, true);
  shape(ball, 0xfffcde, 0, 0, 0, 1.025, 0.22, 1.025, true);
  let phase = "serve",
    flight = 0,
    from = 12.5,
    to = 12.5,
    bot = 12.5,
    botTarget = bot;
  function point(team: number) {
    l.score[team]++;
    phase = l.score[team] >= 5 ? "end" : "serve";
    l.prompt =
      phase === "end"
        ? team
          ? "Nima wins · Rematch"
          : "You win · Rematch"
        : team
          ? "Nima scores · Serve"
          : "Your point · Serve";
    refresh();
  }
  function hit(z: number) {
    if (phase === "end") {
      l.score = [0, 0];
      phase = "serve";
    }
    if (phase === "out") return;
    if (
      phase === "in" &&
      (flight < 0.74 || Math.abs(z - ball.position.z) > 1.28)
    )
      return;
    const precise = phase === "in" && Math.abs(flight - 0.91) < 0.09;
    from = phase === "in" ? ball.position.z : z;
    to = precise
      ? bot > 12.5
        ? 9.9
        : 15.1
      : 12.5 + (Math.random() - 0.5) * 3.8;
    botTarget = to;
    flight = 0;
    phase = "out";
    l.prompt = precise ? "Power shot!" : "Watch Nima";
    refresh();
  }
  function begin() {
    l.playing = true;
    phase = "serve";
    bot = 12.5;
    l.score = [0, 0];
    l.prompt = "Serve";
    refresh();
  }
  function update(dt: number, z: number) {
    const second = Math.floor(l.now);
    l.now += dt;
    if (
      (second !== Math.floor(l.now) &&
        (l.panel === "garden" || (l.meal && !l.served))) ||
      l.beds.some((b) => b.ready > l.now - dt && b.ready <= l.now)
    )
      refresh();
    plants.forEach(({ leaves, soil, fruit }, i) => {
      const b = l.beds[i];
      leaves.visible = !!b.crop;
      soil.material.color.setHex(b.ready ? 0x472819 : 0x78502e);
      if (!b.crop) return;
      const growth = b.ready
        ? Math.min(1, (l.now - b.watered) / (b.ready - b.watered))
        : 0;
      leaves.scale.setScalar(0.2 + 0.8 * growth);
      for (const f of fruit) {
        f.visible = growth >= 0.7;
        f.material.color.setHex(
          growth < 1 ? 0x88af33 : b.crop === "Tomato" ? 0xee4821 : 0xff8822,
        );
        f.scale.y = b.crop === "Tomato" ? 0.18 : 0.33;
      }
    });
    if (l.meal && l.now >= l.due && !l.served) {
      l.served = true;
      refresh();
    }
    tray.visible = !!l.meal && l.due - l.now < 2.6;
    waiter.visible = tray.visible && l.now - l.due < 2.6;
    if (tray.visible && l.seat !== -1) {
      const [x, tz] = tables[l.seat],
        delta = l.now - l.due;
      waiter.position.set(x + 1.28 + Math.abs(delta) * 0.55, 0, tz);
      waiter.rotation.y = Math.PI;
      legs.forEach(
        (leg, i) => (leg.rotation.z = 0.35 * Math.sin(l.now * 9 + i * Math.PI)),
      );
      const approach = Math.min(1, Math.max(0, -delta * 2));
      tray.position.set(
        x - 0.53 + Math.max(0, -delta) * 0.55 + 1.42 * approach,
        0.9 + 0.31 * approach,
        tz,
      );
      cup.visible = filling.visible = l.meal !== "Veg momo";
      dumplings.forEach((m) => (m.visible = !cup.visible));
    }
    if (!l.playing) {
      ball.position.set(4, 0.27, 12.5);
      return;
    }
    if (phase === "serve" || phase === "end") {
      ball.position.set(3.6, 1.34, z);
      return;
    }
    flight += dt / 1.72;
    const p = Math.min(1, flight);
    ball.position.set(
      (phase === "in" ? 1 : -1) * (p * 8 - 4),
      1.38 + 8 * p * (1 - p),
      from + (to - from) * p,
    );
    ball.rotation.z += dt * 5;
    if (phase === "out") {
      bot += T.MathUtils.clamp(botTarget - bot, -1.04 * dt, 1.04 * dt);
      if (flight >= 1) {
        if (Math.abs(bot - to) > 1.15) {
          point(0);
          return;
        }
        from = to;
        to = 12.5 + (Math.random() - 0.5) * 4.6;
        flight = 0;
        phase = "in";
        l.prompt = "Move into line";
        refresh();
      }
    } else {
      if (flight >= 1.06) {
        point(1);
        return;
      }
      const gap = z - to;
      const text =
        Math.abs(gap) > 1.1
          ? gap > 0
            ? "Right →"
            : "← Left"
          : flight < 0.74
            ? "Get ready"
            : "Return now!";
      if (l.prompt !== text) {
        l.prompt = text;
        refresh();
      }
    }
  }
  function nearby(x: number, z: number) {
    let best = 2.12,
      guest = "";
    for (const { root, role } of world.residents) {
      const p = root.position,
        d = Math.hypot(p.x - x, p.z - z);
      if (d < best && z < 0 === p.z < 0) {
        best = d;
        guest = role === "sit" ? (p.x > 12 ? "guest" : "student") : role;
      }
    }
    return guest;
  }
  return {
    l,
    refresh,
    update,
    begin,
    hit,
    nearby,
    pose: () => [bot, Math.max(0, 1 - Math.abs(ball.position.x + 4))],
  };
}
