import { Bodies, Body, Composite, Engine, Sleeping } from "matter-js";

export function createLetterPhysics() {
  const engine = Engine.create({ enableSleeping: true, positionIterations: 8 });
  const bodies = new Map<string, Body>();
  const released = new Set<string>();
  let width = 0,
    floor = 0,
    remaining = 0;
  let held:
    | { key: string; body: Body; vx: number; vy: number; time: number }
    | undefined;
  function reset() {
    Composite.clear(engine.world, false);
    Engine.clear(engine);
    bodies.clear();
    released.clear();
    held = undefined;
    remaining = 0;
    width = floor = 0;
  }
  function prepare(w: number, y: number) {
    if (width === w && floor === y) return;
    reset();
    width = w;
    floor = y;
    const fixed = { isStatic: true, friction: 0.72, restitution: 0.36 };
    Composite.add(engine.world, [
      Bodies.rectangle(w / 2, y + 60, w + 240, 120, fixed),
      Bodies.rectangle(-60, y / 2, 120, y + 240, fixed),
      Bodies.rectangle(w + 60, y / 2, 120, y + 240, fixed),
      Bodies.rectangle(w / 2, -60, w + 240, 120, fixed),
    ]);
  }
  function place(key: string, x: number, y: number, w: number, h: number) {
    let body = bodies.get(key);
    if (!body) {
      body = Bodies.rectangle(x, y, w, h, {
        restitution: 0.48,
        friction: 0.52,
        frictionAir: 0.014,
        chamfer: { radius: Math.min(4, w * 0.13) },
      });
      Body.setStatic(body, true);
      Composite.add(engine.world, body);
      bodies.set(key, body);
    }
    if (!released.has(key)) {
      Body.setPosition(body, { x, y });
      return;
    }
    return { x: body.position.x, y: body.position.y, angle: body.angle };
  }
  function grab(key: string, time: number) {
    const body = bodies.get(key);
    if (!body) return;
    released.add(key);
    Sleeping.set(body, false);
    Body.setStatic(body, true);
    held = { key, body, time, vx: 0, vy: 0 };
  }
  function move(x: number, y: number, time: number) {
    if (!held) return;
    const { body } = held;
    const dx = (body.bounds.max.x - body.bounds.min.x) / 2,
      dy = (body.bounds.max.y - body.bounds.min.y) / 2;
    x = Math.max(dx, Math.min(width - dx, x));
    y = Math.max(dy, Math.min(floor - dy, y));
    const speed = 16.67 / Math.max(8, time - held.time);
    held.vx = 0.4 * held.vx + 0.6 * (x - body.position.x) * speed;
    held.vy = 0.4 * held.vy + 0.6 * (y - body.position.y) * speed;
    held.time = time;
    Body.setPosition(body, { x, y });
    Body.setAngle(body, Math.max(-0.42, Math.min(0.42, held.vx * 0.024)));
  }
  function drop(time: number) {
    if (!held) return;
    const { body, vx, vy } = held;
    Body.setStatic(body, false);
    const k = Math.exp(-Math.max(0, time - held.time) / 85);
    const limit = (v: number) => Math.max(-14, Math.min(14, v * k));
    Body.setVelocity(body, { x: limit(vx), y: limit(vy) });
    Body.setAngularVelocity(body, limit(vx) * 0.009);
    held = undefined;
  }
  function step(dt: number) {
    if (!released.size) return;
    remaining += Math.min(dt, 0.05);
    while (remaining >= 1 / 120) {
      Engine.update(engine, 1000 / 120);
      remaining -= 1 / 120;
    }
  }
  function moving() {
    for (const key of released) {
      const body = bodies.get(key);
      if (body && !body.isStatic && !body.isSleeping) return true;
    }
    return false;
  }
  return { place, prepare, grab, move, drop, step, reset, moving };
}
