import * as T from "three";

export const stops = [
  { x: -10, y: 2.3, z: 0, pin: 5.1 },
  { x: 0, y: 2.12, z: 0, pin: 5.5 },
  { x: 10, y: 1.75, z: 0.6, pin: 4.4 },
];

export function buildWorld(scene: T.Scene) {
  let seed = 402;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const box = new T.BoxGeometry();
  const round = new T.CylinderGeometry(1, 1, 1, 24);
  const pine = new T.ConeGeometry(1, 1, 8);
  const ball = new T.IcosahedronGeometry(1, 0);
  const matte = new T.MeshStandardMaterial({
    flatShading: true,
    roughness: 0.92,
  });
  const light = new T.MeshBasicMaterial({ color: 0xffdca1 });
  // Each rendered instance keeps the destination of the surface it represents.
  let destination = -1;
  const batches = new Map<
    T.BufferGeometry,
    { matrix: T.Matrix4; color: T.Color; destination: number }[]
  >();
  const dummy = new T.Object3D();
  const glass = new T.BoxGeometry();
  function put(
    shape: T.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    ry = 0,
    rx = 0,
    rz = 0,
  ) {
    dummy.position.set(x, y, z);
    dummy.rotation.set(rx, ry, rz, "YXZ");
    dummy.scale.set(w, h, d);
    dummy.updateMatrix();
    if (!batches.has(shape)) batches.set(shape, []);
    batches
      .get(shape)!
      .push({
        matrix: dummy.matrix.clone(),
        color: new T.Color(color),
        destination,
      });
  }
  const wood = "#663826",
    tile = "#b64828",
    cream = "#ffe1ac",
    slate = "#303e49",
    river = "#258891";
  function tree(x: number, z: number, y: number, h: number) {
    put(round, wood, x, y + h * 0.25, z, h * 0.045, h * 0.5, h * 0.045);
    const tint = rand() > 0.5 ? "#1e5844" : "#316a47";
    for (let i = 0; i < 3; i++)
      put(
        pine,
        i === 2 ? "#46805b" : tint,
        x,
        y + h * (0.46 + 0.17 * i),
        z,
        h * (0.22 - i * 0.04),
        h * 0.48,
        h * (0.22 - i * 0.04),
        rand(),
      );
  }
  function house(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    roof = tile,
    wall = cream,
  ) {
    put(box, wall, x, y + h / 2, z, w, h, d);
    for (const side of [-1, 1]) {
      put(
        box,
        roof,
        x,
        y + h + 0.13 * d,
        z + side * d * 0.27,
        w + 0.42,
        0.12,
        d * 0.67,
        0,
        side * 0.46,
      );
      put(
        box,
        wood,
        x,
        y + h - 0.04,
        z + side * (d * 0.5 + 0.06),
        w + 0.28,
        0.14,
        0.17,
      );
    }
    put(box, roof, x, y + h + d * 0.26, z, w + 0.48, 0.12, 0.16);
    const count = Math.max(3, Math.round(w / 0.68));
    for (let i = 0; i < count; i++) {
      const xx = x + w * ((i + 0.5) / count - 0.5);
      for (let j = 0; j < (h > 2 ? 2 : 1); j++) {
        const yy = y + 0.69 + j * 1.15;
        put(box, wood, xx, yy, z + d / 2, 0.43, 0.74, 0.07);
        put(glass, "#ffffff", xx, yy, z + d / 2 + 0.04, 0.32, 0.6, 0.04);
        put(box, wood, xx, yy, z + d / 2 + 0.07, 0.035, 0.62, 0.02);
      }
    }
    put(box, wood, x, y + 0.55, z + d / 2 + 0.09, 0.52, 1.1, 0.12);
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++)
        put(
          glass,
          "#ffffff",
          x + s * w * 0.502,
          y + 0.72,
          z + (i - 1) * d * 0.27,
          0.05,
          0.55,
          0.35,
        );
  }
  // Jagged ridgelines with snow determined by elevation and face orientation.
  for (let layer = 0; layer < 3; layer++) {
    const vertices: number[] = [],
      colors: number[] = [];
    const height = (i: number, j: number) => {
      const x = i * 1.25;
      const ridge =
        Math.sin(x * 0.17 + layer * 2) * 1.6 +
        Math.cos(x * 0.39 + layer) * 0.92 +
        Math.sin(x * 1.14) * 0.46 +
        Math.cos(x * 2.8) * 0.49;
      const slope = j / 11;
      return new T.Vector3(
        x + Math.sin(j * 0.82 + i) * 0.5,
        (9.6 - layer * 2.6 + ridge * (1 - layer * 0.23)) * (1 - slope) -
          slope * 1.2 +
          Math.sin(i * 4 + j) * 0.33,
        -45 + layer * 14 + j * 1.5 + Math.cos(i * 0.66) * 1.35,
      );
    };
    for (let i = -85; i < 85; i++)
      for (let j = 0; j < 11; j++) {
        const a = height(i, j),
          b = height(i + 1, j),
          c = height(i, j + 1),
          d = height(i + 1, j + 1);
        for (const tri of [
          [a, c, b],
          [c, d, b],
        ]) {
          const tint = new T.Color(
            tri[0].y > 7.6 + rand() * 0.9
              ? "#fffbf4"
              : ["#77859c", "#677b85", "#496d61"][layer],
          );
          tint.multiplyScalar(0.9 + 0.18 * rand());
          for (const p of tri) {
            vertices.push(...p.toArray());
            colors.push(...tint.toArray());
          }
        }
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    scene.add(
      new T.Mesh(
        geo,
        new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
      ),
    );
  }
  put(box, "#7f9850", 0, -0.68, -12, 100, 1.36, 34);
  put(box, "#746241", 0, -0.83, 4.93, 100, 1.57, 0.24);
  put(box, river, 0, -0.62, 7, 100, 0.68, 4.8);
  put(box, "#779644", 0, -0.6, 17, 100, 1, 16);
  put(box, "#ddbd83", 0, 0.025, 4, 90, 0.05, 1.15);
  for (let i = 0; i < 180; i++) {
    const x = rand() * 66 - 33,
      z = -6 - rand() * 9;
    tree(x, z, 0, 1.1 + rand() * 3.4);
  }
  for (let i = 0; i < 23; i++)
    house(
      -26 + i * 2.45,
      0,
      -6 - rand() * 3,
      2,
      1.3 + rand() * 0.5,
      1.45,
      i % 3 ? slate : tile,
    );
  for (let i = 0; i < 130; i++) {
    const x = rand() * 54 - 27,
      z = rand() * 8 - 4.9;
    if (Math.abs(x) > 14.8 || Math.abs(Math.abs(x) - 5.5) < 0.9)
      tree(x, z, 0, 1 + rand() * 2.5);
    put(
      ball,
      "#848379",
      x,
      -0.14,
      rand() > 0.5 ? 5.12 : 8.85,
      0.18 + rand() * 0.35,
      0.12 + rand() * 0.32,
      0.35,
      rand(),
    );
  }
  destination = 3;
  // Hillside rice terraces and the farmhouse.
  for (let i = 0; i < 7; i++) {
    const r = 6.3 - i * 0.62;
    put(round, "#95703d", -11, 0.19 + i * 0.38, -1.65, r, 0.38, r * 0.87);
    put(
      round,
      ["#a2b443", "#d2b649", "#7f9f37"][i % 3],
      -11,
      0.36 + i * 0.38,
      -1.65,
      r,
      0.11,
      r * 0.87,
    );
    for (let k = 0; k < 68; k++) {
      const t = 0.08 + k * 0.044;
      if (Math.abs(-11 + (r - 0.22) * Math.cos(t) + 10.6) < 0.56) continue;
      put(
        box,
        "#d9c656",
        -11 + (r - 0.22) * Math.cos(t),
        0.49 + i * 0.38,
        -1.65 + (r - 0.22) * 0.87 * Math.sin(t),
        0.055,
        0.17 + rand() * 0.1,
        0.06,
        t,
      );
    }
  }
  destination = 0;
  house(-10.8, 2.7, -1.6, 3, 1.42, 2, slate);
  for (let i = 0; i < 14; i++)
    put(
      box,
      "#ddc697",
      -10.6,
      2.63 - i * 0.19,
      0.21 + i * 0.27,
      0.9,
      0.22,
      0.302,
    );
  destination = -1;
  tree(-12.6, -1, 2.6, 2.5);
  tree(-9, -2, 2.65, 2.1);
  destination = 1;
  // School, clock tower and elliptical running lanes.
  house(0, 0, -3.25, 8, 2.58, 2.4, tile, "#f4cd8e");
  house(0, 0, -2.7, 1.94, 3.55, 2.58, slate);
  put(round, cream, 0, 2.97, -1.27, 0.42, 0.12, 0.42, 0, Math.PI / 2);
  const hands = [0.21, 0.33].map((length) => {
    const hand = new T.Mesh(
      new T.BoxGeometry(0.038, length, 0.042).translate(0, length / 2, 0),
      new T.MeshBasicMaterial({ color: "#172533" }),
    );
    hand.position.set(0, 2.97, -1.19);
    hand.userData.destination = 1;
    scene.add(hand);
    return hand;
  });
  let lastMinute = -1;
  for (let i = 0; i < 12; i++) {
    const t = (i * Math.PI) / 6;
    put(
      box,
      wood,
      Math.sin(t) * 0.36,
      2.97 + Math.cos(t) * 0.36,
      -1.2,
      0.022,
      0.057,
      0.03,
      0,
      0,
      -t,
    );
  }
  put(round, slate, 0, 4.63, -2.7, 0.035, 1.45, 0.035);
  const flag = new T.Shape();
  flag.moveTo(0, 0);
  flag.lineTo(0.82, 0);
  flag.lineTo(0.31, 0.39);
  flag.lineTo(0.75, 0.39);
  flag.lineTo(0, 0.85);
  const banner = new T.Mesh(
    new T.ShapeGeometry(flag),
    new T.MeshBasicMaterial({ color: "#dc2441", side: T.DoubleSide }),
  );
  banner.position.set(0, 4.48, -2.7);
  banner.userData.destination = 1;
  scene.add(banner);
  destination = 6;
  for (let i = 0; i < 8; i++)
    put(
      round,
      i === 7 ? "#76a54d" : i % 2 ? "#fff0cd" : "#c35f3c",
      0,
      0.035 + 0.009 * i,
      1.37,
      4.56 - Math.ceil(i / 2) * 0.23 + (i % 2) * 0.035,
      0.065,
      1.88 - Math.ceil(i / 2) * 0.19 + (i % 2) * 0.035,
    );
  for (const s of [-1, 1]) {
    put(box, cream, 0, 0.136, 1.37 + s * 0.91, 5.4, 0.018, 0.04);
    put(box, cream, s * 2.7, 0.136, 1.37, 0.04, 0.018, 1.85);
    for (const k of [-1, 1])
      put(box, cream, s * 2.7, 0.36, 1.37 + k * 0.43, 0.045, 0.48, 0.045);
    put(box, cream, s * 2.7, 0.6, 1.37, 0.045, 0.045, 0.91);
  }
  put(box, cream, 0, 0.136, 1.37, 0.04, 0.018, 1.85);
  destination = 2;
  // Café terrace, striped awning and outdoor tables.
  house(10, 0, -1.15, 5, 2.65, 3, slate, "#cb7742");
  for (let i = 0; i < 16; i++)
    put(
      box,
      i % 2 ? cream : tile,
      7.6 + i * 0.32,
      1.74,
      0.89,
      0.323,
      0.1,
      1.32,
      0,
      0.29,
    );
  put(box, wood, 10, 0.08, 1.99, 6, 0.16, 2.99);
  put(box, wood, 11.45, 3.05, -1.23, 0.48, 1.75, 0.48);
  for (const x of [8, 10, 12]) {
    put(round, wood, x, 0.63, 2.18, 0.48, 0.12, 0.48);
    put(round, slate, x, 0.98, 2.18, 0.04, 1.72, 0.04);
    put(
      pine,
      x === 10 ? "#ef9b36" : "#b5472c",
      x,
      1.98,
      2.18,
      0.92,
      0.49,
      0.92,
    );
    for (const s of [-1, 1])
      put(round, cream, x + s * 0.63, 0.36, 2.18, 0.19, 0.41, 0.19);
  }
  destination = 7;
  // Timber footbridge spanning the stream.
  for (let i = 0; i < 23; i++) {
    const z = 4.48 + i * 0.225,
      y = 0.1 + 0.43 * Math.sin((i / 22) * Math.PI);
    put(box, "#a9673b", 4.7, y, z, 1.88, 0.18, 0.211);
    for (const s of [-1, 1]) {
      if (i % 3 === 0)
        put(box, wood, 4.7 + s * 0.86, y + 0.22, z, 0.082, 1.22, 0.09);
      put(box, wood, 4.7 + s * 0.86, y + 0.81, z, 0.11, 0.1, 0.26);
    }
  }
  destination = -1;
  for (let i = 0; i < 60; i++) {
    const x = rand() * 52 - 26;
    if (Math.abs(x - 4.7) > 2)
      tree(x, 9.6 + rand() * 3, -0.1, 1 + rand() * 2.2);
  }
  // Lanterns flank the bridge. A festoon of bulbs hangs above the café deck.
  const lamps: T.PointLight[] = [];
  function lamp(x: number, y: number, z: number) {
    const bulb = new T.PointLight(0xffac52, 0, 6, 1.6);
    bulb.position.set(x, y, z);
    scene.add(bulb);
    lamps.push(bulb);
  }
  lamp(10, 2.68, 3.27);
  lamp(4.7, 2.35, 6.8);
  lamp(0, 3.05, 0.08);
  lamp(-10.5, 4.3, 0.9);
  destination = 7;
  for (const z of [4.62, 9.15])
    for (const x of [3.84, 5.56]) {
      put(round, wood, x, 1, z, 0.065, 2.25, 0.065);
      put(glass, "#ffffda", x, 2.1, z, 0.23, 0.38, 0.23);
      put(pine, slate, x, 2.4, z, 0.26, 0.24, 0.26);
    }
  destination = 2;
  for (const x of [7.13, 12.87])
    put(round, wood, x, 1.56, 3.2, 0.047, 3, 0.047);
  for (let i = 0; i <= 20; i++) {
    const x = 7.13 + i * 0.287,
      y = 3 - 0.4 * Math.sin((i * Math.PI) / 20);
    put(
      box,
      wood,
      x,
      y,
      3.2,
      0.31,
      0.025,
      0.025,
      0,
      0,
      -0.21 * Math.cos((i * Math.PI) / 20),
    );
    if (i % 2 === 0)
      put(glass, "#fffddf", x, y - 0.088, 3.2, 0.098, 0.15, 0.098);
  }
  destination = -1;
  // The schoolyard is linked to the riverside path.
  for (let i = 0; i < 11; i++)
    put(box, "#d2b681", -4.66, 0.06, 3.7 - i * 0.36, 0.68, 0.05, 0.31);
  for (let i = 0; i < 70; i++) {
    const x = rand() * 30 - 15,
      z = 3.52 + rand() * 0.25;
    if (Math.abs(x) < 5 || Math.abs(x + 10.6) < 0.8 || Math.abs(x - 10) < 3)
      continue;
    put(ball, "#547d37", x, 0.11, z, 0.29, 0.22, 0.23);
    put(ball, i % 2 ? "#fab839" : "#f57d44", x, 0.3, z, 0.086, 0.091, 0.086);
  }
  for (const [shape, items] of batches) {
    const mesh = new T.InstancedMesh(
      shape,
      shape === glass ? light : matte,
      items.length,
    );
    mesh.userData.destinations = items.map((item) => item.destination);
    items.forEach(({ matrix, color }, i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, color);
    });
    mesh.castShadow = shape !== glass;
    mesh.receiveShadow = true;
    scene.add(mesh);
  }
  const glints = new T.InstancedMesh(
    box,
    new T.MeshBasicMaterial({
      color: "#bdf4e6",
      transparent: true,
      opacity: 0.52,
    }),
    95,
  );
  const offsets = Array.from({ length: 95 }, () => [
    rand() * 44 - 22,
    5.3 + rand() * 3.45,
    rand() * 6,
  ]);
  scene.add(glints);
  const smoke = new T.InstancedMesh(
    ball,
    new T.MeshBasicMaterial({
      color: "#fff5df",
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
    }),
    6,
  );
  smoke.userData.destination = 2;
  scene.add(smoke);
  const wings = new T.InstancedMesh(
    box,
    new T.MeshBasicMaterial({ color: "#463e37" }),
    14,
  );
  wings.frustumCulled = false;
  scene.add(wings);
  return {
    light,
    animate(t: number, dusk: number) {
      for (const lamp of lamps) lamp.intensity = 8 * dusk;
      const minutes = Math.floor(Date.now() / 60000) + 345;
      if (lastMinute !== minutes) {
        lastMinute = minutes;
        hands[0].rotation.z = (-(minutes % 720) * Math.PI) / 360;
        hands[1].rotation.z = (-(minutes % 60) * Math.PI) / 30;
      }
      offsets.forEach(([x, z, o], i) => {
        dummy.position.set(x + Math.sin(t * 0.61 + o) * 0.75, -0.267, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(0.32 + 0.29 * Math.sin(t * 1.3 + o), 0.012, 0.032);
        dummy.updateMatrix();
        glints.setMatrixAt(i, dummy.matrix);
      });
      for (let i = 0; i < 6; i++) {
        const f = (t * 0.28 + i / 6) % 1;
        dummy.position.set(11.45 + f * f * 0.84, 3.95 + f * 1.72, -1.23);
        dummy.scale.setScalar(0.065 + 0.15 * Math.sin(f * Math.PI));
        dummy.updateMatrix();
        smoke.setMatrixAt(i, dummy.matrix);
      }
      for (let i = 0; i < 14; i++) {
        const n = Math.floor(i / 2),
          side = i % 2 ? 1 : -1,
          flap = 0.55 * Math.sin(t * 5 + n);
        dummy.position.set(
          ((t * 1.8 + 16 + n * 1.32) % 62) - 31,
          6.05 +
            Math.sin(n * 33) * 0.58 +
            0.3 * Math.sin(t + n) +
            0.14 * Math.sin(flap),
          -10 - n * 0.8 + side * 0.15,
        );
        dummy.rotation.set(flap * -side, 0, 0);
        dummy.scale.set(0.09, 0.043, 0.34);
        dummy.updateMatrix();
        wings.setMatrixAt(i, dummy.matrix);
      }
      for (const m of [wings, smoke, glints])
        m.instanceMatrix.needsUpdate = true;
      banner.rotation.y = 0.28 * Math.sin(t * 3);
    },
  };
}
