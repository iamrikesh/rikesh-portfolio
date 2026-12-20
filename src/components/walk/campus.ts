import * as T from "three";

export const centers = [-23, 0, 23];
export const sites = ["Farm cabin", "Valley school", "Hillside café"];
export const systems = ["Harvest log", "YEDU", "YAFE"];
const timber = 0x76412b,
  oak = 0xc48750,
  cream = 0xffe9c3,
  ink = 0x21333b,
  green = 0x216757,
  red = 0xb6472f;
export function campus(scene: T.Scene, dusk: boolean) {
  let seed = 888;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const box = new T.BoxGeometry(),
    cyl = new T.CylinderGeometry(1, 1, 1, 12),
    cone = new T.ConeGeometry(1, 1, 9),
    leaf = new T.IcosahedronGeometry(1, 0);
  const matte = new T.MeshLambertMaterial({ flatShading: true });
  const lit = new T.MeshBasicMaterial();
  const bulb = new T.SphereGeometry(1, 10, 8);
  const batches = new Map<T.BufferGeometry, { m: T.Matrix4; c: T.Color }[]>();
  const dummy = new T.Object3D();
  const obstacles: number[][] = [];
  function block(x: number, z: number, w: number, d: number) {
    obstacles.push([
      x - w / 2 - 0.29,
      x + w / 2 + 0.29,
      z - d / 2 - 0.29,
      z + d / 2 + 0.29,
    ]);
  }
  function put(
    g: T.BufferGeometry,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    dummy.position.set(x, y, z);
    dummy.scale.set(w, h, d);
    dummy.rotation.set(rx, ry, rz);
    dummy.updateMatrix();
    if (!batches.has(g)) batches.set(g, []);
    batches.get(g)!.push({ m: dummy.matrix.clone(), c: new T.Color(c) });
  }
  function solid(
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    put(box, c, x, y, z, w, h, d);
    block(x, z, w, d);
  }
  const textures: T.Texture[] = [];
  function panel(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    lines: string[],
    bg = "#153d35",
    fg = "#fff6dc",
    yaw = 0,
  ) {
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = Math.round((768 * h) / w);
    const ctx = canvas.getContext("2d")!;
    const H = canvas.height;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 768, H);
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    const row = H / (lines.length + 0.5);
    lines.forEach((line, i) => {
      ctx.fillStyle = fg;
      ctx.font =
        "bold " + Math.min(row * (i === 0 ? 0.76 : 0.56), 115) + "px Arial";
      ctx.fillText(line, 384, (i + 0.75) * row, 710);
    });
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 4;
    textures.push(tex);
    const p = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: tex }),
    );
    p.position.set(x, y, z);
    p.rotation.y = yaw;
    scene.add(p);
    return p;
  }
  function lamp(x: number, z: number, y = 3.04) {
    put(cyl, ink, x, y + 0.45, z, 0.018, 0.95, 0.018);
    put(cone, 0xbd7635, x, y, z, 0.35, 0.35, 0.35);
    put(bulb, 0xffe9ac, x, y - 0.19, z, 0.135, 0.135, 0.135);
  }
  function plant(x: number, z: number) {
    put(cyl, red, x, 0.24, z, 0.27, 0.5, 0.27);
    for (let i = 0; i < 7; i++)
      put(
        leaf,
        i % 2 ? green : 0x679736,
        x + rand() * 0.45 - 0.22,
        0.8 + rand() * 0.35,
        z + rand() * 0.4 - 0.2,
        0.16,
        0.48,
        0.17,
        0,
        0,
        rand() - 0.5,
      );
  }
  function table(x: number, z: number, w: number, d: number, h = 0.8) {
    solid(oak, x, h, z, w, 0.11, d);
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        put(
          box,
          timber,
          x + a * (w / 2 - 0.1),
          h / 2,
          z + b * (d / 2 - 0.1),
          0.09,
          h,
          0.09,
        );
  }
  function screen(x: number, z: number, system: string, y = 0.87, yaw = 0) {
    put(box, ink, x, y + 0.155, z, 0.11, 0.31, 0.055);
    put(box, ink, x, y + 0.04, z, 0.48, 0.06, 0.3);
    put(box, ink, x, y + 0.51, z, 1.05, 0.63, 0.075, 0, yaw);
    const menu =
      system === "YAFE"
        ? [
            "YAFE",
            "Table 04    /    New order",
            "Tea      ·      Momo      ·      Coffee",
          ]
        : system === "YEDU"
          ? [
              "YEDU",
              "Class 7   /   Attendance",
              "Present       Absent       Save",
            ]
          : ["Harvest log", "Plot 01    /    Tomatoes", "Record harvest"];
    panel(
      x + Math.sin(yaw) * 0.041,
      y + 0.51,
      z + Math.cos(yaw) * 0.041,
      0.99,
      0.57,
      menu,
      system === "YEDU" ? "#4243ae" : "#14564c",
      "#ffffff",
      yaw,
    );
    put(
      box,
      0x303944,
      x + Math.sin(yaw) * 0.55,
      yaw === 0 ? y + 0.026 : 1.08,
      z + Math.cos(yaw) * 0.55,
      0.65,
      0.043,
      0.2,
      0,
      yaw,
    );
  }
  // The village sits between the hills and the river.
  put(box, 0x89a454, 0, -0.14, 1, 154, 0.26, 142);
  for (let i = 0; i < 88; i++) {
    const angle = i * 2.4,
      r = 60 + rand() * 25,
      h = 11 + rand() * 28;
    const x = Math.sin(angle) * r,
      z = Math.cos(angle) * r;
    put(
      cone,
      i % 2 ? 0x53756c : 0x738aa1,
      x,
      h / 2 - 2,
      z,
      16,
      h,
      17,
      0,
      angle,
    );
    if (h > 26)
      put(
        cone,
        0xfaf6ea,
        x,
        h * 0.875 - 1.92,
        z,
        4.16,
        h * 0.25,
        4.4,
        0,
        angle,
      );
  }
  function tree(x: number, z: number, h: number) {
    put(cyl, timber, x, h * 0.28, z, 0.16, h * 0.56, 0.16);
    for (let j = 0; j < 3; j++)
      put(
        cone,
        [0x215842, 0x35694d, 0x548051][j],
        x,
        h * (0.5 + j * 0.18),
        z,
        h * (0.23 - j * 0.043),
        h * 0.56,
        h * (0.23 - j * 0.043),
      );
    if (Math.abs(x) < 37 && Math.abs(z) < 27) block(x, z, 0.44, 0.44);
  }
  for (let i = 0; i < 230; i++) {
    const x = rand() * 108 - 54,
      z = rand() * 90 - 45;
    if (Math.abs(x) > 36 || z < -17 || z > 25) tree(x, z, 3 + rand() * 6);
  }
  for (const x of [-34, -13, 13, 34])
    for (const z of [-10, -4, 1, 13, 16]) tree(x, z, 4 + rand() * 2);
  put(box, 0xe1c293, 0, 0, 6, 72, 0.032, 3.2);
  put(box, 0x288a97, 0, 0.017, 20, 96, 0.045, 4);
  for (let i = 0; i < 25; i++)
    put(box, i % 2 ? oak : timber, 0, 0.06, 17.65 + i * 0.19, 3, 0.14, 0.18);
  for (const s of [-1, 1]) {
    block(20 * s, 20, 37, 4);
    for (let i = 0; i < 5; i++)
      put(box, timber, 1.45 * s, 0.6, 17.8 + i * 1.1, 0.11, 1.1, 0.12);
    put(box, timber, 1.45 * s, 1.14, 20, 0.14, 0.14, 4.65);
  }
  for (let i = 0; i < 120; i++)
    put(
      box,
      0x81c9bc,
      rand() * 72 - 36,
      0.047,
      18 + rand() * 4,
      rand() * 1.5,
      0.009,
      0.04,
    );
  for (let i = 0; i < 5; i++) {
    const z = 9 + i * 1.75;
    for (const s of [-1, 1]) {
      put(box, 0x885437, -23 + s * 5, 0.087, z, 8, 0.18, 1.23);
      for (let j = 0; j < 24; j++) {
        const x = -23 + s * (1.4 + j * 0.31);
        if (s === 1 && i === 0 && j < 11) continue;
        put(
          leaf,
          i % 2 ? 0x4c882f : 0x789e33,
          x,
          0.34,
          z,
          0.26,
          0.3 + rand() * 0.22,
          0.36,
        );
        put(leaf, 0xe25928, x, 0.58, z + 0.18, 0.093, 0.093, 0.09);
      }
    }
  }
  // Marked pitch with two goals.
  put(box, 0x569854, 0, 0.012, 12.8, 18, 0.04, 9);
  for (const s of [-1, 1]) {
    put(box, cream, 0, 0.04, 12.8 + s * 4, 17, 0.02, 0.07);
    put(box, cream, 8.5 * s, 0.04, 12.8, 0.065, 0.02, 8);
    for (const j of [-1, 1])
      put(box, cream, 8.5 * s, 1, 12.8 + j * 1.6, 0.09, 2, 0.095);
    put(box, cream, 8.5 * s, 2, 12.8, 0.09, 0.1, 3.3);
  }
  put(box, cream, 0, 0.04, 12.8, 0.07, 0.02, 8);
  // A low practice net divides the existing pitch.
  for (const side of [-1, 1])
    put(box, ink, 0, 1.12, 12.8 + side * 3.8, 0.08, 2.24, 0.08);
  put(box, cream, 0, 2.15, 12.8, 0.055, 0.08, 7.6);
  for (let i = 0; i < 6; i++)
    put(box, ink, 0, 1.28 + i * 0.15, 12.8, 0.018, 0.018, 7.6);
  for (let i = -19; i <= 19; i++)
    put(box, ink, 0, 1.71, 12.8 + i * 0.2, 0.018, 0.85, 0.018);
  block(0, 12.8, 0.04, 7.6);
  // The west end of each café table is a guest seat.
  for (const [tx, tz] of [
    [18.8, -3.2],
    [27.2, -8.6],
    [27.4, 2.5],
  ]) {
    put(box, timber, tx - 1.22, 0.46, tz, 0.54, 0.12, 0.54);
    put(box, oak, tx - 1.44, 0.78, tz, 0.09, 0.65, 0.54);
    for (const dir of [-1, 1])
      put(box, timber, tx - 1.22, 0.23, tz + dir * 0.19, 0.46, 0.46, 0.06);
  }
  const doors: T.Group[] = [];
  const hands = [0.32, 0.51].map((h) => {
    const hand = new T.Mesh(
      new T.BoxGeometry(0.052, h, 0.04).translate(0, h / 2, 0),
      new T.MeshBasicMaterial({ color: ink }),
    );
    hand.position.set(0, 4.98, 0.19);
    scene.add(hand);
    return hand;
  });
  centers.forEach((x, i) => {
    const half = i === 1 ? 10 : 7,
      wall = [0xcf925b, 0xffdda0, 0xe28b59][i],
      roof = i === 1 ? red : ink;
    put(box, 0xe3c193, x, 0.012, 2.2, 3, 0.03, 4.7);
    for (let j = 0; j < 24; j++)
      put(
        box,
        j % 2 ? 0xd6a773 : 0xd8ad81,
        x,
        0.018,
        -0.25 - j * 0.5,
        half * 2,
        0.064,
        0.493,
      );
    solid(wall, x, 2, -12, half * 2, 4, 0.22);
    for (const side of [-1, 1]) {
      solid(wall, x + side * half, 2, -6, 0.21, 4, 12);
      const w = half - 1.07,
        xx = x + (side * (half + 1.07)) / 2;
      solid(wall, xx, 0.5, 0, w, 1, 0.22);
      put(box, wall, xx, 3.33, 0, w, 1.36, 0.22);
      for (let k = 0; k <= 4; k++)
        put(
          box,
          timber,
          x + side * (1.07 + (k * w) / 4),
          1.82,
          0,
          0.14,
          1.75,
          0.24,
        );
      for (let k = 0; k <= 1; k++)
        put(box, timber, xx, 1 + k * 1.64, 0, w, 0.1, 0.33);
      put(box, timber, x + side * 1.06, 1.45, 0.04, 0.17, 2.9, 0.36);
      put(
        box,
        roof,
        x,
        4.62,
        -6 + side * 3.15,
        half * 2 + 1,
        0.21,
        6.9,
        side * 0.204,
      );
      plant(x + side * 1.9, 0.7);
      for (const z of [-2.6, -9]) lamp(x + side * 3.8, z);
    }
    put(box, cream, x, 3.94, -6, half * 2, 0.16, 12);
    for (const s of [-1, 1]) {
      put(box, timber, x + s * (half - 0.15), 0.17, -6, 0.12, 0.3, 11.9);
      for (let k = 0; k < 5; k++)
        put(
          box,
          timber,
          x + s * (half - 0.11),
          2,
          -1.5 - k * 2.3,
          0.16,
          3.91,
          0.11,
        );
    }
    for (let j = 0; j < 6; j++)
      put(box, timber, x, 3.8, -0.45 - j * 2.13, half * 2, 0.18, 0.15);
    for (const side of [-1, 1])
      for (let j = 0; j < 4; j++) {
        const xx = x + side * (1.07 + ((j + 0.5) * (half - 1.07)) / 4);
        put(box, timber, xx, 1.8, 0, 0.04, 1.65, 0.09);
        put(box, timber, xx, 2.24, 0, (half - 1.07) / 4, 0.06, 0.09);
      }
    put(box, timber, x, 3.99, 0.52, half * 2 + 1, 0.16, 0.17);
    for (let j = 0; j < 8; j++) {
      const xx = x - half + 0.65 + j * ((half * 2 - 1.3) / 7);
      put(box, timber, xx, 3.95, 0.35, 0.15, 0.15, 0.75);
    }
    put(box, wall, x, 3.36, 0, 2.15, 1.35, 0.22);
    if (i === 1) {
      put(box, wall, 0, 4.84, -1.3, 3.6, 2.3, 2.66);
      put(cone, ink, 0, 6.58, -1.3, 2.55, 1.49, 2.55, 0, Math.PI / 4);
      put(cyl, cream, 0, 4.98, 0.09, 0.71, 0.12, 0.71, Math.PI / 2);
      for (let j = 0; j < 12; j++)
        put(
          box,
          ink,
          0.59 * Math.sin((j * Math.PI) / 6),
          4.98 + 0.59 * Math.cos((j * Math.PI) / 6),
          0.165,
          0.05,
          0.05,
          0.03,
        );
    }
    put(box, timber, x, 2.69, 0.12, 2.29, 0.17, 0.32);
    put(box, timber, x, 3.33, 0.19, 5.4, 1.02, 0.18);
    panel(
      x,
      3.33,
      0.292,
      5.2,
      0.89,
      [sites[i].toUpperCase()],
      i === 1 ? "#333c61" : "#244439",
    );
    panel(x, 3.33, -0.12, 2, 0.59, ["EXIT"], "#334c36", "#fff", Math.PI);
    const door = new T.Group();
    door.position.set(x - 1, 0.05, 0.12);
    scene.add(door);
    doors.push(door);
    function slab(
      color: number,
      xx: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
    ) {
      const m = new T.Mesh(box, new T.MeshLambertMaterial({ color }));
      m.position.set(xx, y, z);
      m.scale.set(w, h, d);
      door.add(m);
    }
    slab(timber, 1, 1.29, 0, 2, 2.58, 0.13);
    for (const side of [-1, 1]) {
      for (let n = 0; n < 3; n++)
        slab(0x995939, 1, 0.47 + n * 0.81, side * 0.07, 1.7, 0.63, 0.052);
      slab(0xffbc51, 1.75, 1.2, side * 0.14, 0.26, 0.064, 0.13);
    }
    lamp(x, -5.8);
    const glow = new T.PointLight(0xffcc88, dusk ? 31 : 17, 12, 1.65);
    glow.position.set(x, 3.3, -6.8);
    scene.add(glow);
    // Staff computer and visitor-facing display.
    table(x, -7.7, 4.4, 1.4, 1);
    screen(x + 0.61, -7.74, systems[i], 1.06);
    screen(x - 1.42, -7.85, systems[i], 0.98, Math.PI - 0.8);
    panel(
      x,
      2.87,
      -11.87,
      4.8,
      1.05,
      [["FARM OFFICE", "YEDU   /   FRONT DESK", "YAFE   /   ORDERS"][i]],
      i === 1 ? "#3e419c" : "#204d41",
    );
    plant(x + 2.7, -10.8);
    plant(x - 2.7, -10.8);
  });

  // Two classrooms open onto the school reception hall.
  for (const s of [-1, 1]) {
    solid(cream, 3.55 * s, 1.96, -1.13, 0.18, 3.92, 2.26);
    solid(cream, 3.55 * s, 1.96, -8.55, 0.18, 3.92, 6.9);
    put(box, cream, 3.55 * s, 3.38, -3.68, 0.18, 1.06, 2.9);
    panel(
      3.44 * s,
      2.98,
      -3.69,
      2.7,
      0.6,
      [s < 0 ? "CLASS 7A" : "CLASS 7B"],
      "#3c4369",
      "#fff",
      (-s * Math.PI) / 2,
    );
    panel(
      6.7 * s,
      2.2,
      -11.86,
      5.3,
      1.98,
      s < 0
        ? [
            "CLASS 7A    /    SCIENCE",
            "Water cycle",
            "Evaporation    →    Clouds    →    Rain",
          ]
        : [
            "CLASS 7B   /   MATHS",
            "Area of a triangle",
            "A   =   ½   ×   base   ×   height",
          ],
    );
    for (const z of [-5.5, -7.6])
      for (const dx of [5.35, 8.22]) {
        table(dx * s, z, 1.74, 0.8);
        if (s > 0) screen(dx * s, z, "YEDU", 0.86);
        else put(box, cream, dx * s, 0.87, z, 0.51, 0.04, 0.34);
        put(box, 0x424d79, dx * s + 0.04, 0.9, z, 0.4, 0.025, 0.27);
      }
    panel(
      6.7 * s,
      3.18,
      -0.13,
      3.65,
      0.52,
      ["←  EXIT  →"],
      "#324761",
      "#fff",
      Math.PI,
    );
    for (let j = 0; j < 3; j++) {
      panel(
        9.87 * s,
        2.17,
        -3 - j * 3,
        1.8,
        1.55,
        [
          ["LEARN", "EXPLORE", "CREATE"][j],
          ["Ask questions", "Try ideas", "Share work"][j],
        ],
        ["#9c451d", "#176d65", "#364c76"][j],
        "#fff",
        (-s * Math.PI) / 2,
      );
    }
    for (const j of [1, 2, 3])
      panel(
        3.44 * s,
        1.85,
        -5.2 - j * 1.65,
        1.16,
        1.48,
        ["YEDU", ["", "Classes", "Records", "Results"][j]],
        "#3b4b6d",
        "#fff",
        (-s * Math.PI) / 2,
      );
  }
  panel(
    0,
    2.88,
    -6.2,
    4.6,
    0.47,
    ["←   7A            RECEPTION           7B   →"],
    "#314570",
  );
  put(box, ink, 0, 3.47, -6.22, 0.033, 1.05, 0.03);
  // Outdoor tables and the café reading corner.
  for (const [x, z] of [
    [18.8, -3.2],
    [27.2, -3.2],
    [18.8, -8.6],
    [27.2, -8.6],
    [18.6, 2.5],
    [27.4, 2.5],
  ]) {
    table(x, z, 1.65, 1.05);
    for (const s of [-1, 1]) {
      put(cyl, cream, x + 0.12 * s, 0.99, z + 0.29 * s, 0.105, 0.21, 0.105);
      put(cyl, 0x563724, x + 0.12 * s, 1.098, z + 0.29 * s, 0.095, 0.01, 0.095);
    }
    if (z > 0) {
      put(cyl, ink, x, 1.38, z, 0.042, 2.76, 0.042);
      put(cone, red, x, 2.84, z, 1.62, 0.61, 1.62);
    }
  }
  for (let i = 0; i < 14; i++)
    put(box, i % 2 ? cream : red, 23 - 6.5 + i, 3.9, 0.83, 1, 0.08, 1.85, 0.18);
  panel(
    28,
    2.1,
    -11.84,
    3.3,
    2.65,
    ["TODAY", "Masala tea    80", "Coffee    150", "Veg momo    180"],
    "#263935",
  );
  for (let j = 0; j < 3; j++) {
    put(box, oak, 18, 1.1 + j * 0.63, -11.68, 3, 0.1, 0.6);
    for (let k = 0; k < 7; k++)
      put(
        cyl,
        k % 2 ? cream : red,
        16.9 + k * 0.37,
        1.31 + j * 0.63,
        -11.68,
        0.13,
        0.33,
        0.13,
      );
  }
  // Cabin shelves, tools, produce crates and planting notes.
  for (const side of [-1, 1]) {
    panel(
      -23 + side * 4.8,
      2.15,
      -11.84,
      3.55,
      1.83,
      side === 1
        ? ["HARVEST", "Sort · Weigh · Record"]
        : ["TOMATOES", "Plot 01   /   South field"],
    );
    for (let j = 0; j < 4; j++) {
      const x = -23 + side * 5.5,
        z = -9 + j * 2.18;
      solid(timber, x, 0.41, z, 1.96, 0.78, 1.44);
      for (let k = 0; k < 3; k++)
        put(box, oak, x, 0.16 + k * 0.26, z + 0.72, 2, 0.16, 0.048);
      for (let k = 0; k < 18; k++)
        put(
          leaf,
          j % 2 ? 0xd8381f : 0x77ac32,
          x + rand() * 1.6 - 0.8,
          0.87 + rand() * 0.12,
          z + rand() * 1.15 - 0.6,
          0.16,
          0.16,
          0.16,
        );
    }
  }
  // Shared mannequin geometry. Limb rotations pivot at the shoulder and hip.
  let rally = false,
    opponentZ = 12.5,
    reach = 0;
  const poses: ((t: number) => void)[] = [];
  const actors = new T.Group();
  const limbs = new Map<
    T.BufferGeometry,
    { node: T.Object3D; color: T.Color }[]
  >();
  const residents: { root: T.Group; role: string }[] = [];
  function person(
    x: number,
    z: number,
    yaw: number,
    color: number,
    role: "sit" | "farm" | "staff" | "chat" | "teach" | "walk" | "play",
    size = 1,
  ) {
    const root = new T.Group();
    root.position.set(x, 0.055, z);
    root.rotation.y = yaw;
    root.scale.setScalar(size);
    actors.add(root);
    residents.push({ root, role });
    const skin = [0xb9673f, 0xd39161, 0xa35a37, 0xe4a473][
      Math.floor(rand() * 4)
    ];
    const phase = rand() * 6;
    function part(
      parent: T.Object3D,
      g: T.BufferGeometry,
      c: number,
      px: number,
      y: number,
      pz: number,
      w: number,
      h: number,
      d: number,
    ) {
      if (!limbs.has(g)) limbs.set(g, []);
      const m = new T.Object3D();
      limbs.get(g)!.push({ node: m, color: new T.Color(c) });
      m.position.set(px, y, pz);
      m.scale.set(w, h, d);
      parent.add(m);
      return m;
    }
    const seated = role === "sit";
    const mobile = role === "walk" || role === "play";
    if (!mobile) put(cyl, 0x5b503f, x, 0.057, z, 0.32, 0.004, 0.245);
    const hip = seated ? 0.53 : 0.88;
    const upper = new T.Group();
    upper.position.y = hip;
    root.add(upper);
    part(upper, box, color, 0, 0.32, 0, 0.45, 0.62, 0.265);
    part(upper, cyl, skin, 0, 0.655, 0, 0.086, 0.14, 0.086);
    const head = new T.Group();
    head.position.set(0, 0.84, 0);
    upper.add(head);
    part(head, leaf, skin, 0, 0, 0, 0.198, 0.23, 0.19);
    part(head, leaf, 0x271f20, 0, 0.114, -0.033, 0.219, 0.17, 0.199);
    part(head, box, skin, 0, -0.018, 0.168, 0.05, 0.059, 0.053);
    if (role === "farm") {
      part(head, cyl, 0xf0bd62, 0, 0.15, 0, 0.37, 0.05, 0.37);
      part(head, cone, 0xf0bd62, 0, 0.265, 0, 0.31, 0.24, 0.31);
    }
    if (seated) {
      part(root, box, timber, 0, 0.433, 0, 0.51, 0.09, 0.51);
      part(root, box, timber, 0, 0.68, -0.22, 0.51, 0.58, 0.07);
      part(root, cyl, ink, 0, 0.22, 0, 0.104, 0.44, 0.104);
    }
    const arms: T.Group[] = [],
      legs: T.Group[] = [];
    for (const side of [-1, 1]) {
      part(head, box, ink, side * 0.067, 0.02, 0.17, 0.029, 0.036, 0.019);
      const arm = new T.Group();
      arm.position.set(side * 0.276, 0.54, 0);
      upper.add(arm);
      arms.push(arm);
      part(arm, box, color, 0, -0.16, 0, 0.139, 0.36, 0.145);
      const fore = new T.Group();
      fore.position.y = -0.33;
      arm.add(fore);
      fore.rotation.x = role === "staff" || seated ? -1.32 : -0.45;
      part(fore, box, skin, 0, -0.158, 0, 0.112, 0.32, 0.118);
      part(fore, leaf, skin, 0, -0.34, 0, 0.082, 0.094, 0.083);
      const leg = new T.Group();
      leg.position.y = hip;
      root.add(leg);
      legs.push(leg);
      part(
        leg,
        box,
        ink,
        side * 0.127,
        0 - (seated ? 0 : 0.2),
        seated ? 0.19 : 0,
        0.185,
        seated ? 0.18 : 0.44,
        seated ? 0.49 : 0.21,
      );
      part(
        leg,
        box,
        ink,
        side * 0.127,
        0.263 - hip,
        seated ? 0.36 : 0,
        0.164,
        0.41,
        0.166,
      );
      part(
        leg,
        box,
        0x3a2a26,
        side * 0.127,
        0.068 - hip,
        seated ? 0.413 : 0.055,
        0.185,
        0.132,
        0.285,
      );
    }
    const staticBody = role !== "farm";
    if (!mobile) block(x, z, 0.51, 0.51);
    poses.push((t) => {
      const wave = Math.sin(t * 1.6 + phase);
      if (role === "play") {
        root.position.z = x < 0 && rally ? opponentZ : z;
        root.position.y = x > 0 && rally ? -8 : 0.055;
      }
      if (role === "walk") {
        const step = (t * 1.34 + phase * 5) % 68;
        root.position.x = x + 17 - Math.abs(step - 34);
        root.rotation.y = step < 34 ? Math.PI / 2 : -Math.PI / 2;
        root.position.y = 0.055 + Math.abs(Math.sin(t * 5)) * 0.044;
      }
      legs.forEach((leg, i) => {
        if (role === "walk")
          leg.rotation.x = (i ? 1 : -1) * 0.54 * Math.cos(t * 5);
      });
      upper.rotation.x = staticBody
        ? (role === "staff" ? 0.16 : 0.035) + wave * 0.022
        : 1.01 + wave * 0.28;
      head.rotation.y = 0.25 * Math.sin(t * 0.89 + phase);
      head.rotation.x = role === "staff" ? 0.31 + wave * 0.08 : 0.055 * wave;
      arms.forEach((arm, j) => {
        arm.rotation.x =
          role === "walk"
            ? (j ? -1 : 1) * 0.42 * Math.cos(t * 5)
            : role === "farm"
              ? -0.94 - wave * 0.2
              : role === "staff" || seated
                ? -0.31 + 0.094 * Math.sin(t * 7 + j * 3 + phase)
                : j === 0
                  ? -0.53 - 0.48 * wave
                  : -0.16;
        if (role === "play") arm.rotation.x = -1.15 - (rally ? reach : 0);
        arm.rotation.z =
          (j ? 1 : -1) *
          (role === "teach" && j === 1 ? 0.93 + 0.32 * wave : 0.045);
      });
    });
  }
  person(0, 7.21, 0, 0xbf542b, "walk");
  person(-4.6, 12.5, Math.PI / 2, 0xc42d20, "play", 0.88);
  person(4.6, 12.5, -Math.PI / 2, 0x3252b3, "play", 0.88);
  centers.forEach((x, i) =>
    person(x - 0.43, -8.78, -0.75, [green, 0x435bc7, red][i], "staff"),
  );
  for (const s of [-1, 1]) {
    for (const z of [-4.61, -6.71])
      for (const x of [5.35, 8.22])
        person(s * x, z, Math.PI, 0x597db0, "sit", 0.91);
    person(6.6 * s, -10.32, 0, 0x975797, "teach");
  }
  for (const [x, z] of [
    [18.8, -3.2],
    [27.2, -8.6],
    [27.4, 2.5],
  ]) {
    person(x, z + 0.98, Math.PI, 0x418789, "sit");
    person(x, z - 0.98, 0, 0xce8229, "sit");
  }
  person(25.6, -4.55, -1.1, 0xb94141, "chat");
  person(24.5, -4.03, 2, 0x3e806a, "chat");
  person(-27.3, 9.8, Math.PI, red, "farm");
  person(-19.3, 13.3, Math.PI, green, "farm");
  person(-25.6, 14.9, Math.PI, 0x406f9e, "farm");
  for (const [shape, items] of batches) {
    const mesh = new T.InstancedMesh(
      shape,
      shape === bulb ? lit : matte,
      items.length,
    );
    items.forEach(({ m, c }, i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, c);
    });
    mesh.castShadow = shape !== bulb;
    mesh.receiveShadow = true;
    scene.add(mesh);
  }
  // Batch articulated limbs by geometry to keep the crowd to three draw calls.
  const crowd = Array.from(limbs, ([geometry, parts]) => {
    const mesh = new T.InstancedMesh(geometry, matte, parts.length);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled = false;
    parts.forEach(({ color }, i) => mesh.setColorAt(i, color));
    scene.add(mesh);
    return { mesh, parts };
  });
  let previous = -1;
  return {
    doors,
    residents,
    obstacles,
    textures,
    animate(t: number, playing = false, target = 12.5, hit = 0) {
      const changed = rally !== playing;
      rally = playing;
      opponentZ = target;
      reach = hit;
      const minute = Math.floor(Date.now() / 60000) + 345;
      hands[0].rotation.z = (-(minute % 720) * Math.PI) / 360;
      hands[1].rotation.z = (-(minute % 60) * Math.PI) / 30;
      if (t === previous && !rally && !changed) return;

      previous = t;
      poses.forEach((p) => p(t));
      actors.updateMatrixWorld();
      for (const { mesh, parts } of crowd) {
        parts.forEach(({ node }, i) => mesh.setMatrixAt(i, node.matrixWorld));
        mesh.instanceMatrix.needsUpdate = true;
      }
    },
  };
}
