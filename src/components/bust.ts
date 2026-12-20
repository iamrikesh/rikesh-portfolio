import { density } from "../content/density";

// Cross sections measured on the 960px hero photo. Each row gives height,
// left/right silhouette, depth radius and offset toward the camera.
// The unseen nape and jacket use estimated elliptical sections.
const sections = [
  [146, 443, 495, 28, -12],
  [161, 397, 561, 85, -14],
  [181, 351, 602, 139, -9],
  [204, 316, 645, 178, -6],
  [236, 294, 655, 201, 0],
  [260, 270, 622, 197, 0],
  [312, 244, 627, 199, -7],
  [351, 246, 634, 201, -9],
  [387, 251, 625, 193, -8],
  [427, 262, 626, 183, -7],
  [459, 291, 625, 168, 0],
  [478, 335, 624, 154, 12],
  [517, 352, 619, 145, 21],
  [552, 356, 614, 136, 30],
  [581, 335, 594, 128, 24],
  [600, 317, 593, 126, 12],
  [629, 247, 666, 130, 0],
  [658, 183, 755, 144, 0],
  [695, 104, 836, 160, 0],
  [760, 88, 851, 173, 0],
  [960, 49, 904, 186, 0],
];
const gauss = (a: number, b: number) => Math.exp(-a * a - b * b);
export function bust() {
  const packed = atob(density);
  function sample(x: number, y: number) {
    const cell = (y >> 2) * 240 + (x >> 2);
    return (packed.charCodeAt(cell >> 1) >> ((cell & 1) * 4)) & 15;
  }
  let seed = 9283;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const array = new Float32Array((960 - 146) * 285 * 6);
  let offset = 0;
  for (let row = 1; row < sections.length; row++) {
    const [y0, l0, r0, d0, z0] = sections[row - 1],
      [y1, l1, r1, d1, z1] = sections[row];
    const count = (y1 - y0) * 285;
    for (let j = 0; j < count; j++) {
      const f = random(),
        v = y0 + (y1 - y0) * f,
        left = l0 + (l1 - l0) * f,
        right = r0 + (r1 - r0) * f;
      const radius = (right - left) * 0.5,
        depth = d0 + (d1 - d0) * f;
      const a = random() * Math.PI * 2,
        nx = Math.sin(a),
        nz = Math.cos(a);
      let x = left + radius * (1 + nx),
        z = z0 + (z1 - z0) * f + depth * nz;
      const front = nz > 0;
      let tone = 0;
      if (front) {
        // Model the brow, recessed eyes, cheekbone, bridge, tip and chin separately.
        if (v < 610) {
          const nose = gauss((x - 584) / 32, (v - 439) / 26);
          x += 26 * nose;
          z +=
            48 * nose +
            24 * gauss((x - 583) / 26, (v - 404) / 56) -
            19 * gauss((x - 534) / 35, (v - 381) / 17) -
            11 * gauss((x - 610) / 20, (v - 375) / 14) +
            13 * gauss((x - 533) / 58, (v - 345) / 18) +
            18 * gauss((x - 501) / 64, (v - 437) / 42) +
            16 * gauss((x - 585) / 51, (v - 557) / 36) +
            9 * gauss((x - 572) / 48, (v - 494) / 15) +
            25 * gauss((x - 351) / 36, (v - 426) / 50);
        }
        const level = sample(x, v);
        if (!level) continue;
        tone = (level - 1) / 14;
      } else if (v < 580) {
        // Wrap the right temple around the far side, then taper curls into the nape.
        const hairline =
          485 -
          188 * Math.max(0, nx) ** 6 +
          12 * Math.sin(a * 11) +
          6 * Math.sin(a * 23);
        const wave =
          Math.sin(x * 0.085 + Math.sin(v * 0.085) * 2) *
          Math.sin(v * 0.124 + a * 9);
        const ear = gauss((nx - 0.71) / 0.118, (v - 427) / 46);
        if (v < hairline && ear < 0.21) {
          tone =
            0.065 + 0.095 * (wave + 1) * 0.5 + 0.14 * Math.max(0, wave) ** 3;
          z -= 6 * wave;
        } else {
          tone =
            0.26 +
            0.32 * Math.max(0, nx) +
            0.13 * ear +
            0.06 * Math.sin(v * 0.048);
          if (ear > 0.25) {
            const source = sample(352 + (nx - 0.71) * 205, v);
            if (source) tone = (source - 1) / 14;
          }
          z -= ear * 23;
        }
        if (v > 460) {
          const inset = Math.min(1, (v - 460) / 64);
          z += 28 * inset;
        }
      } else {
        const collar = v < 618 + 22 * Math.cos(a * 2);
        const seam =
          Math.abs(nx) < 0.009 || Math.abs(Math.abs(nx) - 0.78) < 0.009;
        tone = collar
          ? 0.82
          : seam
            ? 0.12
            : 0.36 +
              0.11 * Math.cos(5 * a) +
              0.045 * Math.sin(v * 0.035 + a * 6);
      }
      if (random() > 0.046 + 0.76 * tone) continue;
      const normal = Math.hypot(nx * depth, nz * radius);
      array[offset++] = (x - 480) / 425;
      array[offset++] = (v - 553) / 425;
      array[offset++] = z / 425;
      array[offset++] = Math.min(255, 105 + 150 * tone);
      array[offset++] = (nx * depth) / normal;
      array[offset++] = (nz * radius) / normal;
    }
  }
  return array.slice(0, offset);
}
