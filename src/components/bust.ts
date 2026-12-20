import { density, rings } from "../content/density";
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
    const k = rings.findIndex((r) => r[0] > y),
      a = rings[k - 1],
      b = rings[k];
    const [, w, rear, face] = a.map(
      (v, i) => v + ((b[i] - v) * (y - a[0])) / (b[0] - a[0]),
    );
    const d = (face - rear) / 2;
    for (let i = 0; i < 512; i++) {
      const tone =
        ((atlas.charCodeAt((j * 512 + i) >> 1) >> ((i & 1) * 4)) & 15) / 15;
      if (rand() > (y < 179 ? 0.78 : 0.45) + 0.52 * tone) continue;
      const angle = ((i + rand() * 0.68 - 0.34) * Math.PI) / 256,
        c = Math.cos(angle),
        s = Math.sin(angle);
      const x = w * s;
      let z = rear + d * (1 + c);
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
        s * d +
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
