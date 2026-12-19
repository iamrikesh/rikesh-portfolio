import * as T from "three";
import { campus, centers, sites, systems } from "./campus";

import { createGuide } from "./guide";
export type Hud = {
  area: string;
  action: string;
  place: number;
  stage:
    | "approach"
    | "moving"
    | "leaving"
    | "door"
    | "enter"
    | "lobby"
    | "desk"
    | "visit";
};
export function start(
  host: HTMLDivElement,
  initial: number,
  dusk: boolean,
  notify: (data: Hud) => void,
  open: (i: number) => void,
  fail: () => void,
) {
  const renderer = new T.WebGLRenderer({ antialias: true });
  const canvas = renderer.domElement;
  host.appendChild(canvas);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(67, 1, 0.035, 180);
  const sky = dusk ? 0x7c81ae : 0xa8d5ed;
  scene.background = new T.Color(sky);
  scene.fog = new T.Fog(sky, 28, 105);
  const sun = new T.DirectionalLight(
    dusk ? 0xffbf99 : 0xffead0,
    dusk ? 0.92 : 2.22,
  );
  sun.position.set(-30, 42, 26);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -47,
    right: 47,
    top: 42,
    bottom: -42,
    near: 0.5,
    far: 125,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.028;
  scene.add(
    sun,
    new T.HemisphereLight(
      dusk ? 0xc6d0ff : 0xfff6ed,
      0xffdcc7,
      dusk ? 1.04 : 1.73,
    ),
  );
  const world = campus(scene, dusk);
  const guide = createGuide(scene);
  let enabled = true,
    current: Hud;
  const keys = new Set<string>(),
    doorOpen = [false, false, false],
    motion = matchMedia("(prefers-reduced-motion: reduce)");
  let x = 0,
    z = 7,
    yaw = 0,
    pitch = 0,
    stickX = 0,
    stickY = 0,
    paused = false,
    frame = 0,
    last = 0,
    time = 0;
  let prev = "",
    action = () => {},
    goal: number | null = null,
    travel = 0;
  const clamp = T.MathUtils.clamp;
  function reset() {
    keys.clear();
    stickX = stickY = 0;
    goal = null;
    drag = null;
  }
  function go(index: number, inside = false) {
    reset();
    yaw = 0;
    pitch = -0.04;
    if (index === 3) {
      x = -23;
      z = 8.1;
      yaw = Math.PI;
      pitch = -0.24;
    } else if (index === 4 || index === 5) {
      x = index === 4 ? -6.85 : 6.85;
      z = -2;
      pitch = -0.1;
    } else if (index === 6) {
      x = 0;
      z = 16.5;
      pitch = -0.17;
    } else if (index === 7) {
      x = 0;
      z = 23;
      pitch = -0.13;
    } else {
      x = centers[index];
      z = inside ? -5.38 : 7;
      pitch = inside ? -0.12 : 0.07;
    }
  }
  function collision(px: number, pz: number) {
    if (Math.abs(px) > 35.4 || pz < -15.7 || pz > 24.4) return true;
    if (
      world.obstacles.some(
        ([l, r, a, b]) => px > l && px < r && pz > a && pz < b,
      )
    )
      return true;
    for (let i = 0; i < 3; i++) {
      const dx = px - centers[i];
      if (
        Math.abs(dx) < 1.04 &&
        Math.abs(pz) < 0.38 &&
        world.doors[i].rotation.y > -0.98
      )
        return true;
      if (doorOpen[i] && dx < -0.65 && dx > -1.27 && pz > 0 && pz < 2.25)
        return true;
    }
    return false;
  }
  function door(i: number) {
    doorOpen[i] = true;
  }
  function demo(i: number) {
    reset();
    paused = true;
    open(i);
  }
  function updateHud() {
    const i = x < -11.5 ? 0 : x > 11.5 ? 2 : 1;
    const dx = x - centers[i],
      inside = z < 0 && z > -12 && Math.abs(dx) < (i === 1 ? 10 : 7);
    const classroom = inside && i === 1 && Math.abs(dx) > 3.5;
    const area = classroom
      ? x < 0
        ? "Class 7A · Science"
        : "Class 7B · Maths"
      : inside
        ? sites[i]
        : z > 17
          ? "River crossing"
          : z > 8 && i === 0
            ? "Tomato plots"
            : z > 8 && i === 1
              ? "School pitch"
              : "Valley path";
    let label = "";
    action = () => {};
    if (classroom && x > 0) {
      label = "Use YEDU demo";
      action = () => demo(1);
    } else if (Math.abs(dx) < 2.65 && Math.abs(z) < 8 && z >= -2.45) {
      if (!doorOpen[i]) {
        label = "Open " + ["cabin", "school", "café"][i] + " door";
        action = () => door(i);
      } else if (z >= 0) {
        label = "Walk inside";
        action = () => {
          goal = -4.95;
          yaw = 0;
          pitch = -0.055;
        };
      } else {
        label = "Walk outside";
        action = () => {
          goal = 4.6;
          yaw = Math.PI;
          pitch = 0;
        };
      }
    } else if (inside && !classroom && Math.abs(dx) < 3.4 && z < -2.45) {
      label = "Use " + systems[i] + " demo";
      action = () => demo(i);
    } else if (i === 0 && z > 8 && z <= 17) {
      label = "Record harvest";
      action = () => demo(0);
    }
    if (goal !== null) {
      label = "Stop walking";
      action = () => {
        goal = null;
      };
    }
    const place = classroom
      ? x < 0
        ? 4
        : 5
      : inside
        ? i
        : z > 17
          ? 7
          : z > 8 && i === 0
            ? 3
            : z > 8 && i === 1
              ? 6
              : i;
    const stage: Hud["stage"] =
      goal !== null
        ? goal > 0
          ? "leaving"
          : "moving"
        : place > 2
          ? "visit"
          : inside
            ? label.startsWith("Use")
              ? "desk"
              : "lobby"
            : label
              ? doorOpen[i]
                ? "enter"
                : "door"
              : "approach";
    const key = [area, label, stage, place].join("|");
    if (prev !== key) {
      prev = key;
      current = { area, action: label, stage, place };
      notify(current);
    }
  }
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.fov = w < h ? 78 : 67;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.35, 1600 / w));
    renderer.setSize(w, h);
  }
  const measure = new ResizeObserver(resize);
  measure.observe(host);
  const code = (key: string) => Number(keys.has(key));
  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    if (paused || document.hidden || now - last < 16) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!motion.matches) time += dt;
    const dz =
      code("KeyW") +
      code("ArrowUp") -
      code("KeyS") -
      code("ArrowDown") -
      stickY;
    const dx = code("KeyD") - code("KeyA") + stickX;
    const turn = code("ArrowLeft") - code("ArrowRight");
    yaw += turn * dt * 1.95;
    pitch = clamp(pitch + (code("KeyR") - code("KeyF")) * dt, -1.24, 1.24);
    if (dx || dz || turn) goal = null;
    const speed =
      (dt * (keys.has("ShiftLeft") ? 6.3 : 3.65)) /
      Math.max(1, Math.hypot(dx, dz));
    let vx = (dx * Math.cos(yaw) - dz * Math.sin(yaw)) * speed;
    let vz = (-dz * Math.cos(yaw) - dx * Math.sin(yaw)) * speed;
    if (goal !== null) {
      const center = x < -11.5 ? -23 : x > 11.5 ? 23 : 0;
      vx = clamp(center - x, -speed, speed);
      vz = Math.abs(center - x) > 0.2 ? 0 : clamp(goal - z, -speed, speed);
      if (Math.abs(goal - z) < 0.1) goal = null;
      if (
        (vx !== 0 && collision(x + vx, z)) ||
        (vz !== 0 && collision(x, z + vz) && Math.abs(z) > 0.5)
      ) {
        goal = null;
        vx = 0;
        vz = 0;
      }
    }
    for (let i = 0; i < 3; i++) {
      if (Math.abs(x - centers[i]) > 10 || Math.abs(z) > 11)
        doorOpen[i] = false;
      if (
        Math.abs(x - centers[i]) < 1.1 &&
        Math.abs(z) < 1.65 &&
        Math.abs(vz) > 0.001
      )
        door(i);
      const hinge = world.doors[i];
      hinge.rotation.y = doorOpen[i]
        ? Math.max(
            -Math.PI / 2,
            hinge.rotation.y - (motion.matches ? 2 : dt * 3.8),
          )
        : Math.min(0, hinge.rotation.y + (motion.matches ? 2 : dt * 3.8));
    }
    if (!collision(x + vx, z)) x += vx;
    if (!collision(x, z + vz)) z += vz;
    travel += Math.hypot(vx, vz);
    camera.position.set(
      x,
      1.62 + (motion.matches ? 0 : 0.024 * Math.sin(travel * 3.8)),
      z,
    );
    camera.rotation.set(pitch, yaw, 0, "YXZ");
    world.animate(time);
    updateHud();
    try {
      guide.update(current, x, z, dt, time, enabled, motion.matches);
      renderer.render(scene, camera);
    } catch {
      paused = true;
      fail();
    }
  }
  const abort = new AbortController(),
    config = { signal: abort.signal };
  window.addEventListener(
    "keydown",
    (e) => {
      if (
        e.target instanceof HTMLSelectElement ||
        paused ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey
      )
        return;
      if (e.code === "KeyE" && !e.repeat) {
        action();
        return;
      }
      if (!/^(Key[WASDRF]|Arrow(Up|Down|Left|Right)|ShiftLeft)$/.test(e.code))
        return;
      e.preventDefault();
      keys.add(e.code);
    },
    config,
  );
  window.addEventListener("keyup", (e) => keys.delete(e.code), config);
  window.addEventListener("blur", reset, config);
  document.addEventListener("visibilitychange", reset, config);
  let drag: { id: number; x: number; y: number; moved: number } | null = null;
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      if (paused || drag) return;
      canvas.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 };
    },
    config,
  );
  canvas.addEventListener(
    "pointermove",
    (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      drag.moved += Math.hypot(dx, dy);
      yaw -= dx * 0.005;
      pitch = clamp(pitch - dy * 0.004, -1.24, 1.24);
      drag.x = e.clientX;
      drag.y = e.clientY;
    },
    config,
  );
  canvas.addEventListener(
    "pointerup",
    (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      if (drag.moved < 7) {
        const ray = new T.Raycaster();
        ray.setFromCamera(
          new T.Vector2(
            (e.offsetX / host.clientWidth) * 2 - 1,
            1 - (e.offsetY / host.clientHeight) * 2,
          ),
          camera,
        );
        // The front windows are open spaces between timber posts at z=0.
        const facade =
          z > 0
            ? ray.ray.intersectPlane(
                new T.Plane(new T.Vector3(0, 0, 1), 0),
                new T.Vector3(),
              )
            : null;
        if (facade && facade.y >= 1 && facade.y <= 2.65) {
          const building = centers.findIndex(
            (cx, i) =>
              Math.abs(facade.x - cx) > 1.07 &&
              Math.abs(facade.x - cx) < (i === 1 ? 10 : 7),
          );
          if (building >= 0) {
            ray.far = facade.distanceTo(camera.position) - 0.25;
            const blocked = ray
              .intersectObjects(scene.children, true)
              .some((hit) => hit.object.visible && hit.object.parent?.visible);
            ray.far = Infinity;
            if (!blocked) {
              go(building);
              door(building);
              drag = null;
              return;
            }
          }
        }
        for (let i = 0; i < 3; i++) {
          const center = centers[i];
          if (
            i === 1 &&
            x > 3.6 &&
            x < 10 &&
            z < 0 &&
            z > -12 &&
            [5.35, 8.22].some((xx) =>
              [-5.5, -7.6].some((zz) =>
                ray.ray.intersectsBox(
                  new T.Box3(
                    new T.Vector3(xx - 0.58, 0.8, zz - 0.1),
                    new T.Vector3(xx + 0.58, 1.79, zz + 0.1),
                  ),
                ),
              ),
            )
          ) {
            demo(1);
            break;
          }
          if (
            ray.intersectObject(world.doors[i], true).length > 0 ||
            (Math.abs(x - center) < 4 &&
              Math.abs(z) < 9 &&
              ray.ray.intersectsBox(
                new T.Box3(
                  new T.Vector3(center - 1.1, 0, -0.2),
                  new T.Vector3(center + 1.1, 2.8, 0.25),
                ),
              ))
          ) {
            if (Math.abs(x - center) >= 4 || Math.abs(z) >= 9) go(i);
            if (doorOpen[i]) {
              goal = z > 0 ? -4.95 : 4.6;
              yaw = z > 0 ? 0 : Math.PI;
              pitch = 0;
            } else door(i);
            break;
          }
          if (
            Math.abs(x - center) < 3.4 &&
            z < -0.2 &&
            z > -11.8 &&
            ray.ray.intersectsBox(
              new T.Box3(
                new T.Vector3(center - 2.25, 0.1, -8.5),
                new T.Vector3(center + 2.25, 2.1, -7),
              ),
            )
          ) {
            demo(i);
            break;
          }
        }
      }
      drag = null;
    },
    config,
  );
  canvas.addEventListener(
    "lostpointercapture",
    () => {
      drag = null;
    },
    config,
  );
  canvas.addEventListener("webglcontextlost", fail, config);
  resize();
  go(initial);
  tick(performance.now());
  return {
    go,
    guide(value: boolean) {
      enabled = value;
    },
    turn() {
      yaw += Math.PI;
      pitch = 0;
      goal = null;
    },
    use() {
      action();
    },
    stick(a: number, b: number) {
      stickX = a;
      stickY = b;
    },
    resume() {
      paused = false;
      reset();
    },
    dispose() {
      cancelAnimationFrame(frame);
      measure.disconnect();
      abort.abort();
      guide.dispose();
      scene.traverse((o) => {
        if (o instanceof T.InstancedMesh) o.dispose();
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      world.textures.forEach((t) => t.dispose());
      sun.shadow.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
