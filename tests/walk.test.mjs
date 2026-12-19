import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as T from "three";
import ts from "typescript";

// Exercise the actual scene and controller without requiring a GPU in CI.
test("valley doors, walls, desks, classrooms and paths", () => {
  let frame, cam, hud, system;
  class Surface extends EventTarget {
    clientWidth = 1280;
    clientHeight = 800;
    getContext() {
      return { fillRect() {}, fillText() {} };
    }
    remove() {}
    appendChild() {}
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
  const api = load("engine").start(
    new Surface(),
    1,
    false,
    (h) => (hud = h),
    (i) => (system = i),
    () => {
      throw Error("failed");
    },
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
    assert.match(hud.action, /Open/);
    api.use();
    advance(14);
    assert.equal(hud.action, "Walk inside");
    api.use();
    advance(78);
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
  api.dispose();
});
