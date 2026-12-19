import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as T from "three";
import ts from "typescript";
const deps = { three: T };
function load(file) {
  const exports = {};
  const src = ts.transpileModule(
    fs.readFileSync("src/components/valley/" + file + ".ts", "utf8"),
    {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
      },
    },
  ).outputText;
  new Function("require", "exports", src)((s) => deps[s], exports);
  return exports;
}
const world = (deps["./world"] = load("world"));
const { pickSurface } = load("viewer");
test("projected surfaces match their destinations after rotation, zoom and CSS offset", () => {
  const scene = new T.Scene();
  world.buildWorld(scene);
  scene.updateMatrixWorld(true);
  const rect = { left: 71, top: 200, width: 1080, height: 480 };
  const cam = new T.PerspectiveCamera(34, rect.width / rect.height, 0.1, 160);
  function pick(x, y, z) {
    const point = new T.Vector3(x, y, z).project(cam);
    assert.ok(Math.abs(point.x) < 1 && Math.abs(point.y) < 1);
    return pickSurface(
      scene,
      cam,
      rect,
      rect.left + ((point.x + 1) * rect.width) / 2,
      rect.top + ((1 - point.y) * rect.height) / 2,
    );
  }
  for (const angle of [-0.25, 0, 0.25]) {
    cam.position.set(26 * Math.sin(angle), 9.5, 26 * Math.cos(angle));
    cam.lookAt(0, 3.55, 0);
    cam.updateMatrixWorld();
    for (const [x, y, z, i] of [
      [-3, 1.84, -2, 1],
      [3, 0.69, -2, 1],
      [0, 0.55, -1.26, 1],
      [-10.8, 3.25, -0.45, 0],
      [10, 0.55, 0.5, 2],
      [0, 0.145, 1.37, 6],
      [4.7, 0.61, 6.955, 7],
      [-13, 1.5, 1.4, 3],
    ]) {
      assert.equal(pick(x, y, z), i, "at " + [x, y, z, angle]);
    }
  }
  cam.position.set(1, 3, 7);
  cam.lookAt(0, 1.5, -2);
  cam.updateMatrixWorld();
  assert.equal(pick(0, 0.55, -1.26), 1);
  const blocker = new T.Mesh(new T.BoxGeometry(1, 1, 1));
  blocker.position.copy(cam.position).lerp(new T.Vector3(0, 0.55, -1.26), 0.5);
  scene.add(blocker);
  scene.updateMatrixWorld(true);
  assert.equal(pick(0, 0.55, -1.26), -1);
  assert.equal(pickSurface(new T.Scene(), cam, rect, 300, 300), -1);
});
