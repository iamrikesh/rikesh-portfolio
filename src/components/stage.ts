import { cloud } from "./cloud";
import { stops } from "@/content/timeline";

export function stage(canvas: HTMLCanvasElement, read: () => number) {
  const ctx = canvas.getContext("2d")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const image = new Image();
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
    dpr = Math.min(2, devicePixelRatio, 2400 / Math.max(w, h));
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
  function pointer(e: PointerEvent) {
    mx = e.clientX / w - 0.5;
    my = e.clientY / h - 0.5;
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
    if (!still && i === active && now - last < 30) {
      request();
      return;
    }
    age += still ? 0 : Math.min(48, now - last) * 0.001;
    last = now;
    if (i !== active) {
      direction = i < active ? -1 : 1;
      started = now;
      active = i;
    }
    const t = still ? 1 : Math.min(1, (now - started) / 1100),
      out = (1 - t) ** 3;
    const light = i % 2 === 1,
      ink = light ? "#101010" : "#f4f4ef";
    const item = stops[i],
      portrait = i === 0 || i === 8;
    px = still ? 0 : px + (mx - px) * 0.09;
    py = still ? 0 : py + (my - py) * 0.09;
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
    if (!cache.has(key) && (!portrait || image.naturalWidth))
      cache.set(key, cloud(key, image));
    const data = cache.get(key);
    if (data) {
      const yaw =
        px * 0.36 +
        Math.sin(age * 0.76) * 0.105 +
        direction * out * 1.85 +
        (portrait ? 0 : Math.sin(age * 0.48) * 0.32 - 0.18);
      const tilt = (portrait ? 0 : 0.16) + py * 0.25 + 0.035 * Math.sin(age);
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
      for (let j = 0; j < data.length; j += 4) {
        const x = data[j],
          y = data[j + 1],
          z = data[j + 2] - (portrait ? 0.21 : 0);
        const depth = c * z - s * x,
          project = unit / (1 - (depth * u - y * v) * 0.14);
        const scatter = out * (j % 13) * 0.084;
        const a = Math.floor(mid + project * (x * c + z * s + x * scatter));
        const b = Math.floor(mid + project * (y * u + depth * v + y * scatter));
        if (a < 1 || a >= size - 1 || b < 1 || b >= size - 1) continue;
        const p = b * size + a,
          col = portrait
            ? (-data[j + 3] << 24) | 0xf5f5f1
            : data[j + 3]
              ? 0xff0076ff
              : color;
        if (area < 1 && (j % 101) / 101 > area) continue;
        buffer[p] = col;
        if (area > 1 && (j % 97) / 97 < (area - 1) / 2) {
          buffer[p + 1] = col;
          buffer[p + size] = col;
          if (area > 3) buffer[p + size + 1] = col;
        }
      }
      dc.putImageData(layer, 0, 0);
      ctx.globalAlpha = 1 - out;
      ctx.drawImage(
        dots,
        cx - mid / dpr,
        cy - mid / dpr + Math.sin(age * 1.38) * scale * 0.024,
        size / dpr,
        size / dpr,
      );
      ctx.globalAlpha = 1;
    }
    const title = item.title;
    ctx.font = "800 110px 'Barlow Condensed',Impact,sans-serif";
    const widths = [...title].map((ch) => ctx.measureText(ch).width + 10);
    const total = widths.reduce((a, b) => a + b, 0),
      maxWidth = mobile ? Math.min(w * 0.84, h * 0.68) : r * 1.48;
    const arc = mobile ? 0.57 : 0.81,
      sz = Math.min(
        (mobile ? h * 0.076 : h * 0.162) / 110,
        (maxWidth * 1.17) / total,
      );
    const arcRadius = Math.min(radius * 0.91, maxWidth / (2 * Math.sin(arc)));
    const span = Math.min(arc, (total * sz) / (2 * arcRadius));
    let cursor = 0;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    for (let j = 0; j < title.length; j++) {
      const a =
        ((cursor + widths[j] / 2) / total - 0.5) * span * 2 +
        direction * out * 1.65 +
        px * 0.15;
      cursor += widths[j];
      if (Math.abs(a) > 1.57) continue;
      ctx.save();
      ctx.translate(
        cx + arcRadius * Math.sin(a),
        base + ry * (mobile ? 0.9 : 0.81) * Math.cos(a),
      );
      ctx.transform(
        Math.cos(a) * sz,
        (-Math.sin(a) * sz * ry) / radius,
        0,
        sz,
        0,
        0,
      );
      for (let d = 16; d >= 0; d--) {
        ctx.fillStyle = d ? (light ? "#535350" : "#969692") : ink;
        ctx.fillText(title[j], -Math.tan(a) * d, -d * 0.34);
      }
      ctx.restore();
    }
    const count = item.chips.length;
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
    if (!still) request();
  }
  image.onload = request;
  image.src = "/rikesh.webp";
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
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", pointer);
      document.removeEventListener("visibilitychange", request);
      reduced.removeEventListener("change", request);
    },
  };
}
