import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as T from "three";
import ts from "typescript";

// Exercise the actual scene and controller without requiring a GPU in CI.
test("valley doors, walls, desks, classrooms and paths", () => {
  let frame, cam, hud, system, canvas;
  class Surface extends EventTarget {
    clientWidth = 1280;
    clientHeight = 800;
    getContext() {
      return { fillRect() {}, fillText() {} };
    }
    remove() {}
    appendChild(node) {
      canvas = node;
    }
    setPointerCapture() {}
  }
  global.document = Object.assign(new Surface(), {
    createElement: () => new Surface(),
  });
  global.window = new Surface();
  global.matchMedia = () => ({ matches: false });
  global.devicePixelRatio = 1;
  global.HTMLSelectElement = Surface;
  global.ResizeObserver = class {
    observe() {}
    disconnect() {}
  };
  global.requestAnimationFrame = (cb) => ((frame = cb), 1);
  global.cancelAnimationFrame = () => {};
  class FakeRenderer {
    domElement = new Surface();
    shadowMap = {};
    setSize() {}
    setPixelRatio() {}
    dispose() {}
    render(scene, camera) {
      cam = camera;
      camera.updateMatrixWorld();
      scene.updateMatrixWorld();
    }
  }
  const deps = { three: { ...T, WebGLRenderer: FakeRenderer } };
  function load(file) {
    const mod = { exports: {} };
    const src = ts.transpileModule(
      fs.readFileSync("src/components/walk/" + file + ".ts", "utf8"),
      {
        compilerOptions: {
          target: ts.ScriptTarget.ES2022,
          module: ts.ModuleKind.CommonJS,
        },
      },
    ).outputText;
    new Function("require", "exports", src)((s) => deps[s], mod.exports);
    return mod.exports;
  }
  deps["./campus"] = load("campus");
  deps["./life"] = load("life");
  deps["three/examples/jsm/loaders/GLTFLoader.js"] = {
    GLTFLoader: class {
      setDRACOLoader() {
        return this;
      }
      load(path, cb) {
        assert.equal(path, "/models/avatar.glb");
        cb({ scene: new T.Mesh(new T.BoxGeometry()), animations: [] });
      }
    },
  };
  deps["three/examples/jsm/loaders/DRACOLoader.js"] = {
    DRACOLoader: class {
      setDecoderPath() {
        return this;
      }
      dispose() {}
    },
  };
  deps["./sky"]=load("sky");
  deps["./meadow"]=load("meadow");
  deps["./guide"] = load("guide");
  const { guideStep } = load("journey");
  let life;
  const api = load("engine").start(
    new Surface(),
    1,
    false,
    (h) => (hud = h),
    (i) => (system = i),
    () => {
      throw Error("failed");
    },
    (state) => (life = state),
  );
  let now = performance.now();
  function advance(count = 1) {
    for (let j = 0; j < count; j++) frame((now += 50));
  }
  function walk(x, z, n) {
    api.stick(x, z);
    advance(n);
    api.stick(0, 0);
    advance();
  }

  advance();
  for (let i = 0; i < 3; i++) {
    api.go(i);
    advance();
    assert.equal(hud.place, i);
    assert.equal(hud.stage, "door");
    assert.equal(guideStep(hud, [], [i]).button, hud.action);
    assert.match(hud.action, /Open/);
    api.use();
    advance(14);
    assert.equal(guideStep(hud, [], [i]).button, "Follow me inside");
    assert.equal(hud.action, "Walk inside");
    api.use();
    advance(1);
    assert.equal(hud.stage, "moving");
    advance(77);
    assert.equal(hud.stage, "desk");
    assert.equal(guideStep(hud, [i], [i]).target, [6, 4, 7][i]);
    assert.match(hud.action, /Use/);
    api.use();
    assert.equal(system, i);
    api.resume();
    walk(0, -1, 30);
    assert.ok(cam.position.z > -7);
    walk(0, 1, 80);
    assert.ok(cam.position.z > 2);
    console.log(i, "door, desk, demo, collision, exit OK");
  }
  api.go(1);
  advance();
  walk(0, -1, 58);
  assert.ok(cam.position.z < -3);
  walk(-1, 0, 38);
  assert.match(hud.area, /7A/);
  walk(1, 0, 76);
  assert.match(hud.area, /7B/);
  assert.match(hud.action, /YEDU/);
  api.use();
  assert.equal(system, 1);
  api.resume();
  api.go(3);
  advance();
  walk(0, -1, 20);
  assert.equal(hud.action, "Record harvest");
  api.use();
  assert.equal(system, 0);
  api.resume();
  api.go(7);
  advance();
  walk(0, -1, 45);
  assert.ok(cam.position.z < 17);
  console.log("Bridge and harvest OK");
  api.go(2);
  advance();
  walk(-1, 0, 252);
  assert.ok(cam.position.x < -22);
  console.log("Café to farm on foot OK");
  for (let i = 0; i < 3; i++) {
    api.go(i);
    advance();
    walk(0, -1, 64);
    assert.match(hud.action, /Use/);
    api.go(i);
    advance();
    walk(1, 0, 21);
    walk(0, -1, 60);
    assert.ok(
      cam.position.z > 0,
      "solid façade stops movement outside the doorway",
    );
  }
  for (let first = 0; first < 8; first++) {
    const visited = [],
      completed = [];
    let stop = first;
    for (let step = 0; step < 40 && stop !== -2; step++) {
      if (stop >= 0) api.go(stop % 10, stop >= 10);
      advance(80);
      if (!visited.includes(hud.place)) visited.push(hud.place);
      const tip = guideStep(hud, completed, visited);
      assert.ok(tip.text && tip.button);
      stop = tip.target;
      if (stop === -1) {
        system = null;
        api.use();
        if (system !== null) {
          completed.push(system);
          api.resume();
        }
      }
    }
    assert.equal(stop, -2, "finished from " + first);
    assert.deepEqual([...new Set(completed)].sort(), [0, 1, 2]);
    assert.ok([3, 4, 5, 6, 7].every((i) => visited.includes(i)));
  }
  api.go(0);
  advance(20);
  api.go(1);
  advance(20);
  assert.equal(hud.stage, "door");
  function tap(x, y, z) {
    const point = new T.Vector3(x, y, z).project(cam);
    for (const type of ["pointerdown", "pointerup"]) {
      canvas.dispatchEvent(
        Object.assign(new Event(type), {
          pointerId: 1,
          clientX: 50,
          clientY: 50,
          offsetX: (point.x + 1) * 640,
          offsetY: (1 - point.y) * 400,
        }),
      );
    }
    advance(12);
  }
  tap(-2, 1.7, 0);
  assert.equal(hud.stage, "enter", "school window opens the entrance");
  tap(0, 1.4, 0);
  assert.equal(hud.stage, "moving", "tap the open doorway to follow");
  advance(80);
  assert.equal(hud.stage, "desk");
  api.guide(false);
  api.go(3);
  advance();
  assert.equal(hud.action, "Tend garden");
  api.use();
  api.command("Tomato");
  advance(380);
  api.command("Harvest");
  assert.equal(life.bag.Tomato, 0, "dry plants cannot be harvested");
  api.command("Water");
  advance(370);
  api.command("Harvest");
  assert.equal(life.bag.Tomato, 2);
  api.command("Compost");
  assert.equal(life.bag.Tomato, 1);
  assert.equal(life.bag.Compost, 1);
  api.panel(null);
  api.go(8);
  advance();
  api.use();
  advance();
  assert.equal(life.panel, "table");
  assert.ok(cam.position.y < 1.4);
  api.command("Veg momo");
  assert.equal(life.served, false);
  advance(170);
  assert.equal(life.served, true);
  api.command("Pack");
  assert.equal(life.bag["Veg momo"], 1);
  api.command("Stand");
  api.go(6);
  advance();
  assert.equal(hud.action, "Play volleyball");
  api.use();
  advance();
  assert.ok(life.playing);
  api.use();
  advance(80);
  assert.equal(life.score[1], 1, "a missed return gives Nima a point");
  api.command("Stand");
  assert.equal(life.playing, false);
  api.dispose();
});
