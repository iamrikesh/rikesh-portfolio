import { density, rings } from "../content/density";

// Ease the jaw into the collar without introducing corners at each ring.
function section(y: number, k: number, axis: number) {
  const a = rings[k - 1],
    b = rings[k];
  const span = b[0] - a[0],
    t = (y - a[0]) / span;
  const slope = (i: number) =>
    (rings[i][axis] - rings[i - 1][axis]) / (rings[i][0] - rings[i - 1][0]);
  const m = slope(k);
  const tangent = (n: number) => (m * n > 0 ? (2 * m * n) / (m + n) : 0);
  const linear = a[axis] + (b[axis] - a[axis]) * t;
  if (a[0] < 130 || b[0] > 202) return linear;
  return (
    linear +
    span *
      t *
      (1 - t) *
      ((1 - t) * (tangent(slope(k - 1)) - m) - t * (tangent(slope(k + 1)) - m))
  );
}

// Each ring is textured around its entire circumference. The side cameras
// resolve the ears, hair and collar where the front camera is foreshortened.
export function bust() {
  const atlas = atob(density),
    points = new Float32Array(360 * 512 * 6);
  const g = (x: number, y: number) => Math.exp(-x * x - y * y);
  let offset = 0,
    seed = 717;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let j = 0; j < 360; j++) {
    const y = 8 + (j * 247) / 360;
    const k = rings.findIndex((r) => r[0] > y);
    const w = section(y, k, 1),
      rear = section(y, k, 2),
      face = section(y, k, 3);
    const d = (face - rear) / 2;
    // Keep the chin projection at the front. The sides of the neck recede
    // gradually instead of following the abrupt change under the chin.
    const t = Math.max(0, Math.min(1, (y - 140) / 43));
    const inset = (face - 200 + 42 * t * t * (3 - 2 * t)) * 0.5;
    const neck = y > 140 && y < 183 ? inset : 0;
    for (let i = 0; i < 512; i++) {
      const tone =
        ((atlas.charCodeAt((j * 512 + i) >> 1) >> ((i & 1) * 4)) & 15) / 15;
      if (rand() > (y < 179 ? 0.78 : 0.45) + 0.52 * tone) continue;
      const angle = ((i + rand() * 0.68 - 0.34) * Math.PI) / 256,
        c = Math.cos(angle),
        s = Math.sin(angle);
      const x = w * s;
      let z = rear + d * (1 + c) - neck * s * s;
      if (c > 0 && y < 182) {
        z +=
          16 * g(x / 12, (y - 119) / 12) +
          6 * g(x / 8, (y - 108) / 17) -
          6 * g((Math.abs(x) - 19) / 10, (y - 102) / 6) +
          4 * g((Math.abs(x) - 20) / 16, (y - 91) / 6) +
          5 * g((Math.abs(x) - 25) / 15, (y - 120) / 12) +
          3 * g(x / 18, (y - 145) / 7);
      }
      const nx =
        s * (d + 2 * neck * c) +
        (c > 0
          ? c *
            w *
            x *
            (0.22 * g(x / 12, (y - 119) / 12) + 0.17 * g(x / 8, (y - 108) / 17))
          : 0);
      const len = Math.hypot(nx, c * w);
      points[offset++] = x / 132;
      points[offset++] = (y + rand() * 0.5 - 132) / 132;
      points[offset++] = (z - 124) / 132;
      points[offset++] = 38 + 217 * tone;
      points[offset++] = nx / len;
      points[offset++] = (c * w) / len;
    }
  }
  return points.slice(0, offset);
}
