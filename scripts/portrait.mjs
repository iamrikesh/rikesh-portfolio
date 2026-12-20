// Run with the four private source views in capture order: front, back, right-facing, left-facing.
import sharp from "sharp";
import { writeFileSync } from "node:fs";
const files = process.argv.slice(2);
if (files.length !== 4)
  throw Error("Supply front, back, right-facing and left-facing PNGs");
const views = await Promise.all(
  files.map((f) => sharp(f).resize(512, 512).ensureAlpha().raw().toBuffer()),
);
// Cross sections measured in a 256-unit frame: height, half-width, nape, face plane.
const rings = [
  [8, 3, 116, 132],
  [14, 17, 96, 156],
  [21, 36, 74, 176],
  [32, 55, 62, 196],
  [47, 65, 52, 199],
  [57, 69, 50, 188],
  [74, 71, 40, 191],
  [85, 66, 42, 194],
  [97, 58, 47, 190],
  [108, 52, 53, 190],
  [120, 49, 61, 192],
  [130, 47, 70, 194],
  [140, 44, 78, 200],
  [151, 40, 83, 196],
  [163, 38, 78, 196],
  [169, 39, 76, 190],
  [175, 43, 74, 166],
  [183, 51, 71, 158],
  [191, 65, 66, 158],
  [202, 89, 59, 163],
  [215, 119, 49, 169],
  [225, 128, 44, 173],
  [255, 135, 30, 185],
];
const g = (x, y) => Math.exp(-x * x - y * y);
function shade(i, x, y) {
  const b = views[i],
    n =
      4 *
      (Math.floor(y * 2) * 512 + Math.min(511, Math.max(0, Math.floor(x * 2))));
  if (!b[n + 3] || b[n + 3] < 70) return -1;
  const l = (b[n] * 0.32 + b[n + 1] * 0.54 + b[n + 2] * 0.14) / 255;
  const edge =
    (4 * b[n] -
      b[n - 12] -
      b[n + 12] -
      (b[n + 6144] ?? b[n]) -
      (b[n - 6144] ?? b[n])) /
    1020;
  return Math.min(1, Math.max(0.04, (l - 0.12) * 1.18 + edge * 0.45));
}
const rows = 360,
  cols = 512,
  atlas = Buffer.alloc((rows * cols) / 2),
  preview = Buffer.alloc(256 * 256);
let seed = 8;
for (let y = 0; y < 256; y++)
  for (let x = 0; x < 256; x++) {
    seed = (seed * 16807) % 2147483647;
    if (seed / 2147483647 < shade(0, x, y)) preview[y * 256 + x] = 255;
  }
for (let j = 0; j < rows; j++) {
  const y = 8 + (j * 247) / rows;
  const k = rings.findIndex((r) => r[0] > y),
    a = rings[k - 1],
    b = rings[k];
  const [, w, rear, face] = a.map(
    (v, i) => v + ((b[i] - v) * (y - a[0])) / (b[0] - a[0]),
  );
  for (let i = 0; i < cols; i++) {
    const angle = (i * 2 * Math.PI) / cols,
      c = Math.cos(angle),
      s = Math.sin(angle),
      x = w * s;
    const z =
      (face + rear) / 2 +
      (c * (face - rear)) / 2 +
      (c > 0
        ? 16 * g(x / 12, (y - 119) / 12) + 6 * g(x / 8, (y - 108) / 17)
        : 0);
    const sy =
      y < 103
        ? 5 + (y - 8) * 0.966
        : y < 182
          ? 97 + (y - 103) * 0.94
          : 171 + ((y - 182) * 84) / 73;
    const front = shade(c > 0 ? 0 : 1, c > 0 ? 137 + x : 126 - x, y);
    const side = shade(s < 0 ? 2 : 3, s < 0 ? z : 260 - z, sy);
    const blend = Math.min(
      1,
      Math.max(0, (Math.abs(s) - (y > 60 && y < 173 ? 0.69 : 0.42)) / 0.37),
    );
    const value =
      side < 0
        ? Math.max(0.13, front)
        : front < 0
          ? side
          : front + (side - front) * blend * blend * (3 - 2 * blend);
    atlas[(j * cols + i) >> 1] |= Math.round(value * 15) << ((i & 1) * 4);
  }
}
const png = await sharp(preview, {
  raw: { width: 256, height: 256, channels: 1 },
})
  .png({ palette: true, colours: 2 })
  .toBuffer();
writeFileSync(
  "src/content/density.ts",
  "// Generated from four aligned views by scripts/portrait.mjs\nexport const rings=" +
    JSON.stringify(rings) +
    ";\nexport const density=" +
    JSON.stringify(atlas.toString("base64")) +
    ";\n",
);
writeFileSync(
  "src/app/preview.css",
  ".exhibit:not(.painted)::before{background-image:url(data:image/png;base64," +
    png.toString("base64") +
    ")}\n",
);
