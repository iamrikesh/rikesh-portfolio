import { bust } from "./bust";
import { lettering } from "./letters";
import { cloud } from "./cloud";
import { stops } from "@/content/timeline";

export function stage(
  canvas: HTMLCanvasElement,
  read: () => number,
  progress: (height: number) => number,
) {
  const ctx = canvas.getContext("2d")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const host = canvas.parentElement!;
  const letters = lettering(host.querySelector(".letters")!, request);
  let travel = 0;
  const glow = document.createElement("canvas");
  glow.width = glow.height = 64;
  const halo = glow.getContext("2d")!;
  const gradient = halo.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "#fff");
  gradient.addColorStop(0.28, "#fff9");
  gradient.addColorStop(1, "#fff0");
  halo.fillStyle = gradient;
  halo.fillRect(0, 0, 64, 64);
  const soft = document.createElement("canvas");
  soft.width = soft.height = 72;
  const blur = soft.getContext("2d")!;
  const departing = document.createElement("canvas");
  const previous = departing.getContext("2d")!;
  const cache = new Map<number, Float32Array>();
  let w = 0,
    h = 0,
    dpr = 1,
    mobile = false,
    scale = 0,
    cx = 0,
    cy = 0,
    r = 0;
  let frame = 0,
    last = 0,
    age = 0,
    active = -1,
    started = 0,
    direction = 1,
    px = 0,
    py = 0,
    mx = 0,
    my = 0,
    dead = false;
  const dots = document.createElement("canvas"),
    dc = dots.getContext("2d")!;
  let layer: ImageData, buffer: Uint32Array;
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    dpr = Math.min(1.65, devicePixelRatio, 2100 / Math.max(w, h));
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    mobile = w <= 800 && h >= w * 0.85;
    cx = w * 0.5;
    cy = h * (mobile ? 0.264 : 0.41);
    scale = mobile
      ? Math.min(0.46 * w, 0.185 * h)
      : Math.min(0.251 * h, 0.165 * w);
    r = mobile
      ? Math.max(w * 0.76, scale * 1.75)
      : Math.min(w * 0.36, h * 0.65);
    const size = Math.max(1, Math.ceil(scale * 3 * dpr));
    dots.width = dots.height = size;
    layer = dc.createImageData(size, size);
    buffer = new Uint32Array(layer.data.buffer);
    request();
  }
  let spin = 0,
    targetSpin = 0,
    turning: { id: number; start: number; angle: number } | null = null;
  const events = new AbortController();
  const options = { signal: events.signal };
  function inPortrait(e: MouseEvent) {
    return (
      (active === 0 || active === 8) &&
      Math.abs(e.clientX - cx) < scale * 1.18 &&
      Math.abs(e.clientY - cy) < scale * 1.08
    );
  }
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (!inPortrait(e) || e.button !== 0 || !e.isPrimary) return;
      turning = { id: e.pointerId, start: e.clientX, angle: targetSpin };
      canvas.setPointerCapture(e.pointerId);
    },
    options,
  );
  canvas.addEventListener(
    "lostpointercapture",
    () => {
      turning = null;
      canvas.style.cursor = "grab";
    },
    options,
  );
  canvas.addEventListener(
    "dblclick",
    (e) => {
      if (inPortrait(e)) {
        targetSpin = 0;
        request();
      }
    },
    options,
  );
  function pointer(e: PointerEvent) {
    if (turning && turning.id === e.pointerId)
      targetSpin =
        turning.angle + ((e.clientX - turning.start) * Math.PI) / (scale * 1.5);
    canvas.style.cursor = turning
      ? "grabbing"
      : inPortrait(e)
        ? "grab"
        : "default";
    mx = Math.tanh((e.clientX - cx) / Math.max(1, scale * 1.7)) * 0.6;
    my = Math.tanh((e.clientY - cy) / Math.max(1, scale * 1.7)) * 0.6;
    request();
  }
  function request() {
    if (!frame && !dead && !document.hidden)
      frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    if (!w || !h || document.hidden) return;
    const still = reduced.matches;
    const i = read();
    const dt = Math.min(50, now - last) * 0.001;
    age += still ? 0 : dt;
    last = now;
    const ease = 1 - Math.exp(-dt * 13);
    travel = still
      ? 0
      : travel +
        (Math.max(-0.5, Math.min(0.5, progress(h) - i)) - travel) * ease;
    if (i !== active) {
      if (!still && active !== -1) {
        departing.width = dots.width;
        departing.height = dots.height;
        previous.drawImage(dots, 0, 0);
      }
      direction = i < active ? -1 : 1;
      started = now;
      travel = 0;
      age = 0;
      spin = targetSpin = 0;
      turning = null;
      mx = my = px = py = 0;
      active = i;
    }
    const t = still ? 1 : Math.min(1, (now - started) / 1100),
      out = (1 - t) ** 3;
    const shift = travel * 1.35;
    const light = i % 2 === 1,
      ink = light ? "#101010" : "#f4f4ef";
    const item = stops[i],
      portrait = i === 0 || i === 8;
    spin = still
      ? targetSpin
      : spin + (targetSpin - spin) * (1 - Math.exp(-dt * 19));
    px = still ? 0 : px + (mx - px) * ease;
    py = still ? 0 : py + (my - py) * ease;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1;
    ctx.strokeStyle = ink;
    ctx.globalAlpha = 0.15;
    const gx = cx + px * w * 0.048,
      gy = h * 0.42 + py * h * 0.05;
    const rw = w * (mobile ? 0.273 : 0.222),
      rh = h * (mobile ? 0.36 : 0.214);
    ctx.beginPath();
    for (let j = 0; j <= 8; j++) {
      const k = j / 4 - 1;
      ctx.moveTo(gx + rw * k, gy - rh);
      ctx.lineTo(gx + rw * k, gy + rh);
      for (const side of [-1, 1]) {
        ctx.moveTo(gx + rw * k, gy + side * rh);
        ctx.lineTo(gx + rw * k * 4, gy + side * rh * 4);
      }
    }
    for (let j = 0; j <= 5; j++) {
      const k = j / 2.5 - 1;
      ctx.moveTo(gx - rw, gy + rh * k);
      ctx.lineTo(gx + rw, gy + rh * k);
      for (const side of [-1, 1]) {
        ctx.moveTo(gx + side * rw, gy + rh * k);
        ctx.lineTo(gx + side * rw * 4, gy + rh * k * 4);
      }
    }
    for (let j = 0; j < 10; j++) {
      const f = 1 / (1 - j * 0.086);
      ctx.rect(gx - rw * f, gy - rh * f, rw * f * 2, rh * f * 2);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
    const fade = ctx.createRadialGradient(
      cx,
      gy,
      0,
      cx,
      gy,
      Math.max(w * 0.56, h * 0.59),
    );
    fade.addColorStop(0, light ? "#f4f4ef00" : "#0c0c0c00");
    fade.addColorStop(1, light ? "#f4f4ef" : "#0c0c0c");
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, w, h);
    const radius = r * (1 + 0.11 * Math.sin(t * Math.PI)),
      base = h * (mobile ? 0.475 : 0.682),
      ry = mobile ? h * 0.043 : radius * 0.19;
    function oval(y: number, sz: number, color: string) {
      ctx.beginPath();
      ctx.ellipse(cx, y, radius * sz, ry * sz, 0, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = light ? "#999994" : "#494949";
      ctx.lineWidth = 0.75;
      ctx.stroke();
    }
    const thick = h * (mobile ? 0.03 : 0.052);
    oval(base + thick, 1, light ? "#c6c6c2" : "#272727");
    ctx.fillRect(cx - radius, base, radius * 2, thick);
    const top = light ? "#e8e8e4" : "#171717";
    oval(base, 1, top);
    for (const s of [0.65, 0.46, 0.24]) {
      ctx.setLineDash([1, 3]);
      oval(base, s, top);
    }
    ctx.setLineDash([]);
    const key = portrait ? 0 : i;
    if (!cache.has(key)) cache.set(key, portrait ? bust() : cloud(key));
    const data = cache.get(key);
    if (data) {
      const yaw =
        (portrait ? spin : 0) +
        px * (portrait ? 0.71 : 1.23) -
        shift +
        Math.sin(age * 0.76) * 0.105 +
        direction * out * 1.85 +
        (portrait ? 0 : Math.sin(age * 0.48) * 0.32 - 0.18);
      const tilt =
        (portrait ? 0 : 0.16) +
        py * (portrait ? 0.48 : 0.92) +
        0.035 * Math.sin(age);
      const c = Math.cos(yaw),
        s = Math.sin(yaw),
        u = Math.cos(tilt),
        v = Math.sin(tilt);
      const size = dots.width,
        mid = size / 2,
        unit = scale * dpr * (portrait ? 1 : 0.82);
      buffer.fill(0);
      const area = (unit * unit) / 34000;
      const color = light ? 0xee101010 : 0xeef5f5f1;
      const stride = portrait ? 6 : 4;
      // A narrow highlight wraps around the portrait without moving its points.
      const crest =
        portrait && !still && age > 1 ? 1.2 - 0.24 * ((age - 1) % 10) : 2;
      const spread = portrait ? area * 0.78 : area;
      for (let j = 0; j < data.length; j += stride) {
        const facing = portrait ? data[j + 5] * c - data[j + 4] * s : 1;
        if (facing <= 0) continue;
        const density = portrait
          ? Math.min(1, area * 2.6) * (0.16 + 0.68 * facing)
          : area;
        // Hash the ring index so thinning never leaves repeating rows.
        const hash = portrait ? Math.imul(j ^ (j >>> 8), 0x45d9f3b) : 0;
        const sample = portrait
          ? (Math.imul(hash ^ (hash >>> 16), 0x45d9f3b) >>> 0) / 4294967296
          : (j % 101) / 101;
        if (sample > density) continue;
        const x = data[j], y = data[j + 1], z = data[j + 2];
        let relief = 0;
        if (portrait) {
          const d = (y - crest - 0.055 * z + 0.015 * x) / 0.105;
          if (Math.abs(d) < 1) {
            const falloff = 1 - d * d;
            // A brighter leading slope suggests a tiny ridge in the light.
            relief = falloff ** 3 * (0.33 - 0.24 * d) * (0.65 + 0.35 * facing);
          }
        }
        const depth = c * z - s * x,
          project =
            unit / (1 - (depth * u - y * v) * (portrait ? 0.055 : 0.14));
        const phase =
          t >= 0.88 ? 0 : Math.max(0, 1 - t * 1.65 + (j % 113) * 0.004);
        const drift = phase * phase;
        const scatter = Math.abs(travel) * 0.45 + drift * 0.6;
        const a = Math.floor(
          mid +
            project *
              (x * c + z * s + x * scatter + drift * ((j % 67) / 22 - 1.5)),
        );
        const b = Math.floor(
          mid +
            project *
              (y * u + depth * v + y * scatter + drift * ((j % 59) / 20 - 1.5)),
        );
        if (a < 1 || a >= size - 1 || b < 1 || b >= size - 1) continue;
        const p = b * size + a,
          col = portrait
            ? (Math.min(
                255,
                data[j + 3] *
                  (0.77 + relief +
                    0.24 * facing -
                    0.18 * (data[j + 4] * c + data[j + 5] * s)),
              ) <<
                24) |
              0xf5f5f1
            : data[j + 3]
              ? 0xff0076ff
              : color;
        buffer[p] = col;
        const footprint = portrait ? (hash & 65535) / 65536 : (j % 97) / 97;
        if (spread > 1 && footprint < (spread - 1) / 2) {
          buffer[p + 1] = col;
          buffer[p + size] = col;
          if (spread > 3) buffer[p + size + 1] = col;
        }
      }
      dc.putImageData(layer, 0, 0);
      const drawX = cx - mid / dpr + px * scale * 0.12;
      const drawY =
        cy -
        mid / dpr +
        Math.sin(age * 1.38) * scale * 0.024 +
        py * scale * 0.08;
      if (t < 0.34 && departing.width) {
        ctx.save();
        ctx.globalAlpha = (1 - t / 0.34) ** 2 * 0.78;
        const stretch = 1 - t * 1.75;
        ctx.translate(cx - direction * t * scale, cy);
        ctx.scale(stretch, 1);
        ctx.drawImage(
          departing,
          -mid / dpr,
          -mid / dpr,
          size / dpr,
          size / dpr,
        );
        ctx.restore();
      }
      if (portrait) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha =
          0.045 + 0.23 * Math.sin(t * Math.PI) ** 2;

        blur.clearRect(0, 0, 72, 72);
        blur.drawImage(dots, 0, 0, 72, 72);
        ctx.drawImage(soft, drawX, drawY, size / dpr, size / dpr);
        const bloom = scale * 1.65;
        ctx.drawImage(glow, cx - bloom, cy - bloom, bloom * 2, bloom * 2);
        ctx.restore();
      }
      ctx.globalAlpha = (1 - 0.58 * out) * (1 - Math.abs(travel) * 0.82);
      ctx.drawImage(dots, drawX, drawY, size / dpr, size / dpr);
      ctx.globalAlpha = 1;
    }
    if (!host.classList.contains("painted")) host.classList.add("painted");
    letters.draw(
      item.title,
      w,
      h,
      mobile,
      r,
      radius,
      base,
      ry,
      direction * out * 1.55 + px * 0.15 - shift,
      dt,
    );
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    const count = portrait && Math.abs(spin) > 0.05 ? 0 : item.chips.length;
    if (count) {
      ctx.globalAlpha = 1 - out;
      for (let j = 0; j < count; j++) {
        const a = age * 0.43 + (j * Math.PI * 2) / count;
        const x =
          cx +
          (mobile ? w * 0.36 : Math.min(w * 0.17, h * 0.326)) * Math.cos(a);
        const y =
          cy +
          scale * (0.32 * Math.sin(a) + 0.14 * Math.cos(age + j * 3) - 0.14);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(age + j) * 0.13);
        const size = (mobile ? 9 : 12) * (1 + 0.13 * Math.sin(a)) * (1 - out);
        ctx.scale(size / 12, size / 12);
        ctx.font = "600 12px monospace";
        const width = ctx.measureText(item.chips[j]).width + 24;
        ctx.fillStyle = ink;
        ctx.fillRect(-width / 2, -12, width, 24);
        for (let k = -width / 2 + 6; k < width / 2 - 2; k += 10)
          ctx.fillRect(k, -17, 3, 34);
        ctx.fillStyle = light ? "white" : "#101010";
        ctx.fillText("• " + item.chips[j], 0, 4);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
    if (!still || letters.moving()) request();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  document.fonts.ready.then(request);
  window.addEventListener("pointermove", pointer);
  document.addEventListener("visibilitychange", request);
  reduced.addEventListener("change", request);
  resize();
  return {
    request,
    dispose() {
      dead = true;
      events.abort();
      letters.dispose();
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", pointer);
      document.removeEventListener("visibilitychange", request);
      reduced.removeEventListener("change", request);
    },
  };
}
