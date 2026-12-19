// World units run from -1 to 1. The fourth coordinate selects the accent material.
export function cloud(index: number, photo: HTMLImageElement) {
  const points: number[] = [];
  let seed = 9283;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const point = (x: number, y: number, z: number, a = 0) => {
    points.push(x, y, z, a);
  };
  const tau = 2 * Math.PI;
  function ball(x: number, y: number, z: number, r: number, a = 0, sy = 1) {
    for (let i = 0; i < r * r * 36000 + 120; i++) {
      const u = rand() * tau,
        v = rand() * 2 - 1,
        w = Math.sqrt(1 - v * v);
      if (rand() < 0.44 + 0.31 * v + 0.25 * Math.abs(v))
        point(
          x + r * w * Math.cos(u),
          y + r * v * sy,
          z + r * w * Math.sin(u),
          a,
        );
    }
  }
  function line(
    x: number,
    y: number,
    z: number,
    X: number,
    Y: number,
    Z: number,
    r = 0.005,
    a = 0,
  ) {
    const n = Math.hypot(X - x, Y - y, Z - z) * r * 43000;
    for (let i = 0; i < n; i++) {
      const f = rand();
      point(
        x + (X - x) * f + (rand() - 0.5) * r * 2,
        y + (Y - y) * f + (rand() - 0.5) * r * 2,
        z + (Z - z) * f + (rand() - 0.5) * r * 2,
        a,
      );
    }
  }
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    a = 0,
  ) {
    const size = [w, h, d];
    for (let j = 0; j < 3; j++)
      for (const sign of [-1, 1]) {
        const n =
          size[(j + 1) % 3] * size[(j + 2) % 3] * (j === 2 ? 2900 : 5200);
        for (let i = 0; i < n; i++) {
          const p = [rand() - 0.5, rand() - 0.5, rand() - 0.5];
          p[j] = sign * 0.5;
          point(x + w * p[0], y + h * p[1], z + d * p[2], a);
        }
      }
    for (const s of [-1, 1])
      for (const k of [-1, 1]) {
        line(
          x - w / 2,
          y + (h * s) / 2,
          z + (d * k) / 2,
          x + w / 2,
          y + (h * s) / 2,
          z + (d * k) / 2,
          0.004,
          a,
        );
        line(
          x + (w * s) / 2,
          y - h / 2,
          z + (d * k) / 2,
          x + (w * s) / 2,
          y + h / 2,
          z + (d * k) / 2,
          0.004,
          a,
        );
        line(
          x + (w * s) / 2,
          y + (h * k) / 2,
          z - d / 2,
          x + (w * s) / 2,
          y + (h * k) / 2,
          z + d / 2,
          0.004,
          a,
        );
      }
  }
  if (index === 0 || index === 8) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 960;
    const ctx = canvas.getContext("2d")!;

    const mask = new Path2D(
      "M48 959 L96 708 Q98 695 118 692 L321 600 L361 541 L338 480 Q246 483 255 407 Q218 375 250 308 Q242 271 287 245 Q300 196 360 180 Q409 140 479 154 Q540 127 592 170 Q690 194 657 261 L624 302 L636 349 L625 390 Q659 447 635 464 L634 503 L620 537 Q627 592 571 594 L782 668 Q840 681 842 695 L907 960 Z",
    );
    ctx.clip(mask);
    ctx.drawImage(photo, 0, 0, 960, 960);
    const data = ctx.getImageData(0, 0, 960, 960).data;
    for (let i = 0; i < 235000; i++) {
      const u = rand() * 960,
        v = 135 + rand() * 825;
      if (!data[4 * (Math.floor(v) * 960 + Math.floor(u)) + 3]) continue;
      const n = 4 * (Math.floor(v) * 960 + Math.floor(u)),
        l = (data[n] * 0.3 + data[n + 1] * 0.59 + data[n + 2] * 0.11) / 255;
      // Boost local contrast around the eyes, jaw and lapels before sampling.
      const neighbor =
        (data[n - 64] +
          data[n + 64] +
          (data[n - 61440] ?? data[n]) +
          (data[n + 61440] ?? data[n])) /
        1020;
      const tone = Math.max(
        0,
        Math.min(
          1,
          (l - 0.29) * 1.9 + 0.28 + (data[n] / 255 - neighbor) * 0.85,
        ),
      );
      if (rand() > 0.038 + tone * 0.84) continue;
      const x = (u - 480) / 425,
        y = (v - 553) / 425;
      const face = Math.sqrt(
        Math.max(0, 1 - ((u - 455) / 222) ** 2 - ((v - 382) / 271) ** 2),
      );
      const nose = Math.exp(-(((u - 604) / 43) ** 2 + ((v - 440) / 54) ** 2));
      const shoulder = Math.sqrt(Math.max(0, 1 - x * x));
      point(
        x,
        y,
        0.36 * face +
          0.16 * nose +
          0.23 * shoulder * Math.min(1, Math.max(0, (v - 490) / 168)) +
          0.06 * l +
          rand() * 0.023,
        -Math.round(105 + 150 * tone),
      );
    }
  } else if (index === 1) {
    for (let i = 0; i < 18; i++)
      ball(
        0.14 * Math.cos(i * 2.4),
        0.15 * Math.sin(i * 2.4),
        rand() * 0.3 - 0.15,
        0.115,
        i % 5 === 0 ? 1 : 0,
      );
    for (let j = 0; j < 3; j++) {
      const b = (j * Math.PI) / 3 + 0.25;
      for (let i = 0; i < 3700; i++) {
        const t = rand() * tau,
          r = 0.96 * Math.cos(t),
          s = 0.31 * Math.sin(t);
        point(
          r * Math.cos(b) - s * Math.sin(b) + rand() * 0.012,
          s * Math.cos(b) + r * Math.sin(b) + rand() * 0.012,
          0.43 * Math.sin(t),
        );
      }
      ball(0.94 * Math.cos(b), 0.94 * Math.sin(b), 0, 0.068, 1);
    }
  } else if (index === 2 || index === 3) {
    box(0, -0.13, 0, 1.59, 1.05, 0.09);
    for (const x of [-0.73, 0.73]) box(x, -0.13, 0.06, 0.032, 0.96, 0.036);
    for (const y of [-0.59, 0.33]) box(0, y, 0.06, 1.48, 0.025, 0.04);
    if (index === 2) {
      box(0, 0.42, 0.51, 1.6, 0.075, 1);
      for (let j = 0; j < 5; j++)
        for (let i = 0; i < 13; i++)
          box(
            -0.66 + i * 0.11,
            0.36,
            0.16 + j * 0.11,
            0.085,
            0.025,
            0.083,
            i === 9 && j === 2 ? 1 : 0,
          );
      box(0, 0.37, 0.803, 0.52, 0.025, 0.245);
    } else {
      box(0, 0.62, -0.04, 0.24, 0.45, 0.15);
      box(0, 0.85, 0, 0.85, 0.07, 0.43);
      for (let j = 0; j < 7; j++)
        line(
          -0.54 + (j % 3) * 0.09,
          -0.43 + j * 0.1,
          0.07,
          0.06 + rand() * 0.53,
          -0.43 + j * 0.1,
          0.07,
          0.018,
          j % 3 === 0 ? 1 : 0,
        );
    }
    if (index === 2) {
      for (const side of [-1, 1])
        for (const s of [-1, 1])
          line(
            side * 0.51,
            -0.13,
            0.11,
            side * 0.24,
            -0.13 + s * 0.21,
            0.11,
            0.027,
          );
      line(-0.11, 0.16, 0.11, 0.11, -0.42, 0.11, 0.032, 1);
    }
  } else if (index === 4) {
    for (let i = 0; i < 16000; i++) {
      const t = rand() * tau,
        h = rand() * 0.49,
        r = 0.32 + h * 0.26;
      point(r * Math.cos(t), 0.94 - h, r * Math.sin(t));
    }
    for (let j = 0; j < 9; j++) {
      const t = j * 2.4,
        h = 0.28 - j * 0.135,
        r = 0.66 - j * 0.044;
      line(0, 0.54, 0, 0, h, 0, 0.012);
      for (let i = 0; i < 2350; i++) {
        const q = rand(),
          w = Math.sin(q * Math.PI) * (rand() - 0.5) * 0.37;
        point(
          q * r * Math.cos(t) + w * Math.sin(t),
          h - 0.25 * Math.sin(q * 2.6) + Math.abs(w) * 0.47,
          q * r * Math.sin(t) - w * Math.cos(t),
        );
      }
      if (j % 2 === 0)
        ball(0.42 * Math.cos(t), h - 0.014, 0.42 * Math.sin(t), 0.137, 1);
    }
  } else if (index === 5) {
    for (let i = -2; i <= 2; i++)
      for (let j = -1; j <= 1; j++) {
        const x = i * 0.377,
          z = j * 0.47,
          h =
            0.26 + rand() * (1.65 - Math.abs(i) * 0.41) - (j === 1 ? 0.25 : 0);
        box(x, 0.69 - h / 2, z, 0.28, h, 0.33);
        for (let k = 1; k < h * 9; k++)
          for (let m = -1; m <= 1; m++)
            box(
              x + m * 0.08,
              0.7 - k * 0.11,
              z + 0.175,
              0.045,
              0.045,
              0.01,
              rand() > 0.85 ? 1 : 0,
            );
      }
    for (let i = -2; i <= 2; i++)
      line(
        i * 0.377 - 0.185,
        0.68,
        -0.8,
        i * 0.377 - 0.185,
        0.68,
        0.8,
        0.009,
        1,
      );
  } else if (index === 6) {
    for (let j = 0; j < 3; j++) {
      box(-0.12, 0.73 - j * 0.21, 0, 1.35, 0.17, 0.91);
      box(-0.12, 0.64 - j * 0.21, 0, 1.39, 0.023, 0.94, j === 2 ? 1 : 0);
    }
    for (let i = 0; i < 19000; i++) {
      const t = rand() * tau,
        h = rand() * 0.64,
        r = 0.31 + h * 0.162;
      point(-0.12 + r * Math.cos(t), 0.2 - h, r * Math.sin(t));
      if (i % 3 === 0)
        point(-0.12 + 0.42 * Math.cos(t), -0.44, 0.42 * Math.sin(t), 1);
    }
    for (let i = 0; i < 3000; i++) {
      const t = rand() * tau;
      point(
        0.32 + 0.22 * Math.cos(t),
        -0.12 + 0.21 * Math.sin(t),
        rand() * 0.066,
      );
    }
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 700; i++) {
        const t = rand();
        point(
          -0.34 + j * 0.21 + 0.052 * Math.sin(t * 7) + rand() * 0.02,
          -0.48 - t * 0.45,
          0,
          1,
        );
      }
  } else {
    box(0, 0, 0, 0.96, 1.79, 0.13);
    box(0, -0.78, 0.08, 0.24, 0.043, 0.02);
    for (let j = 0; j < 5; j++)
      line(
        -0.32,
        0.15 + j * 0.108,
        0.08,
        0.3 - (j % 2) * 0.18,
        0.15 + j * 0.108,
        0.08,
        0.014,
      );
    for (const x of [-0.104, 0.104]) box(x, -0.31, 0.087, 0.114, 0.44, 0.03, 1);
    line(-0.11, 0.8, 0.07, 0.11, 0.8, 0.07, 0.013);
  }
  return new Float32Array(points);
}
