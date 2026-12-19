import * as T from "three";
import { buildWorld, stops } from "./world";

export type Options = {
  selected: number | null;
  dusk: boolean;
  paused: boolean;
  turn: number;
};
// Use the frontmost rendered triangle, including the individual window or roof
// within an InstancedMesh. Unrelated foreground objects block clicks behind them.
export function pickSurface(
  scene: T.Scene,
  camera: T.Camera,
  rect: Pick<DOMRect, "left" | "top" | "width" | "height">,
  x: number,
  y: number,
) {
  if (!rect.width || !rect.height) return -1;
  const ray = new T.Raycaster();
  ray.setFromCamera(
    new T.Vector2(
      (2 * (x - rect.left)) / rect.width - 1,
      1 - (2 * (y - rect.top)) / rect.height,
    ),
    camera,
  );
  const hit = ray.intersectObjects(scene.children, false)[0];
  if (!hit) return -1;
  const data = hit.object.userData;
  return Number(
    data.destinations?.[hit.instanceId ?? -1] ?? data.destination ?? -1,
  );
}

export function mount(
  host: HTMLDivElement,
  pins: HTMLButtonElement[],
  initial: Options,
  fail: () => void,
  choose: (i: number) => void,
) {
  const renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.touchAction = "pan-y pinch-zoom";
  host.appendChild(canvas);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(34, 1, 0.1, 160);
  const fog = new T.FogExp2("#ffdfbe", 0.016);
  scene.fog = fog;
  const sky = new T.HemisphereLight("#fff3e4", "#bba48c", 1.65);
  const sun = new T.DirectionalLight("#ffe0ac", 2.65);
  sun.position.set(-18, 21, 9);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -21,
    right: 21,
    top: 16,
    bottom: -16,
    near: 0.5,
    far: 70,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1536, 1536);
  sun.shadow.normalBias = 0.025;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  scene.add(sky, sun);
  const world = buildWorld(scene);
  const warm = new T.Color("#ffdfbe"),
    cool = new T.Color("#56658a");
  const day = new T.Color("#fff3e4"),
    night = new T.Color("#889dcc");
  const windowDay = new T.Color("#344b51"),
    windowNight = new T.Color("#ffbe56");
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  let opts = initial,
    angle = initial.turn,
    dragAngle = 0,
    pointer = 0;
  let light = Number(initial.dusk),
    time = 0,
    frame = 0,
    last = 0,
    visible = false,
    dirty = true;
  let width = 0,
    height = 0;
  const target = new T.Vector3(0, 3.55, 0),
    goal = new T.Vector3(),
    eye = new T.Vector3(),
    point = new T.Vector3();
  let distance = 26;
  function request() {
    if (visible && !frame && !document.hidden)
      frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    if (!visible || document.hidden || !width) return;
    const dt = Math.min((now - last) / 1000, 0.063);
    const running = !opts.paused && !media.matches;
    if (running && !dirty && dt < 0.03) {
      request();
      return;
    }
    last = now;
    const factor = running ? 1 - Math.exp(-dt * 5.8) : 1;
    const stop = opts.selected === null ? null : stops[opts.selected];
    const aspect = width / height;
    const span = stop ? (opts.selected === 1 ? 14 : 13) : 35;
    const d = Math.max(
      stop ? (opts.selected === 1 ? 15 : 13) : 26,
      span / (aspect * 0.612),
    );
    const pitch = stop ? 0.265 : 0.229;
    goal.set(stop?.x ?? 0, stop?.y ?? 3.55, stop?.z ?? 0);
    const a = T.MathUtils.clamp(opts.turn + dragAngle + pointer, -0.5, 0.5);
    target.lerp(goal, factor);
    distance += (d - distance) * factor;
    angle += (a - angle) * factor;
    light += (Number(opts.dusk) - light) * factor;
    eye.set(
      Math.sin(angle) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(angle) * Math.cos(pitch),
    );
    camera.position.copy(target).addScaledVector(eye, distance);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    fog.color.copy(warm).lerp(cool, light);
    fog.density = Math.min(0.42 / distance, 0.023);
    sky.color.copy(day).lerp(night, light);
    sky.intensity = 1.68 - light * 0.96;
    sun.intensity = 2.65 - light * 2.44;
    world.light.color.copy(windowDay).lerp(windowNight, light);
    stops.forEach((s, i) => {
      point.set(s.x, s.pin, s.z).project(camera);
      const pin = pins[i];
      pin.style.left = (point.x + 1) * 50 + "%";
      pin.style.top = (1 - point.y) * 50 + "%";
      pin.hidden =
        opts.selected !== null ||
        Math.abs(point.x) > 0.97 ||
        Math.abs(point.y) > 0.94;
    });
    if (running) time += dt;
    world.animate(time, light);
    try {
      renderer.render(scene, camera);
    } catch {
      fail();
      return;
    }
    dirty = false;
    if (running) request();
  }
  function resize() {
    width = host.clientWidth;
    height = host.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, width < 650 ? 1.55 : 1.35),
    );
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    dirty = true;
    request();
  }
  const size = new ResizeObserver(resize);
  size.observe(host);
  const visibility = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    request();
  });
  visibility.observe(host);
  let start: number | null = null,
    origin = 0,
    startY = 0;
  let moved = false;
  function pick(e: PointerEvent) {
    return pickSurface(
      scene,
      camera,
      canvas.getBoundingClientRect(),
      e.clientX,
      e.clientY,
    );
  }
  function up(e: PointerEvent) {
    if (moved || !e.isPrimary) return;
    if (start === null || Math.hypot(e.clientX - start, e.clientY - startY) > 6)
      return;
    const hit = pick(e);
    if (hit >= 0) choose(hit);
  }
  function down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return;
    moved = false;
    start = e.clientX;
    startY = e.clientY;
    origin = T.MathUtils.clamp(opts.turn + dragAngle, -0.5, 0.5) - opts.turn;
    canvas.setPointerCapture(e.pointerId);
  }
  function move(e: PointerEvent) {
    if (start !== null && Math.hypot(e.clientX - start, e.clientY - startY) > 6)
      moved = true;
    canvas.style.cursor =
      start !== null ? "grabbing" : pick(e) >= 0 ? "pointer" : "grab";
    if (start !== null)
      dragAngle = T.MathUtils.clamp(
        origin + ((start - e.clientX) / width) * 1.25,
        -0.5 - opts.turn,
        0.5 - opts.turn,
      );
    else if (e.pointerType === "mouse" && !media.matches && !opts.paused)
      pointer = (e.offsetX / width - 0.5) * 0.087;
    dirty = true;
    request();
  }
  function end() {
    start = null;
    canvas.style.cursor = "grab";
    pointer = 0;
    request();
  }
  const controller = new AbortController(),
    config = { signal: controller.signal };
  canvas.addEventListener("pointerdown", down, config);
  canvas.addEventListener("pointerup", up, config);
  canvas.addEventListener("pointermove", move, config);
  canvas.addEventListener("lostpointercapture", end, config);
  canvas.addEventListener("pointerleave", end, config);
  canvas.addEventListener("webglcontextlost", fail, config);
  document.addEventListener("visibilitychange", request, config);
  media.addEventListener("change", request, config);
  resize();
  return {
    update(next: Options) {
      const reset =
        next.selected === null &&
        next.turn === 0 &&
        opts.dusk === next.dusk &&
        opts.paused === next.paused;
      if (opts.selected !== next.selected || reset) {
        dragAngle = 0;
        pointer = 0;
      } else if (opts.turn !== next.turn)
        dragAngle =
          T.MathUtils.clamp(opts.turn + dragAngle, -0.5, 0.5) - opts.turn;
      opts = next;
      dirty = true;
      request();
    },
    dispose() {
      controller.abort();
      cancelAnimationFrame(frame);
      visibility.disconnect();
      size.disconnect();
      scene.traverse((o) => {
        if (o instanceof T.InstancedMesh) o.dispose();
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      sun.shadow.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
