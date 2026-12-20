import Matter from "matter-js";
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";

function load(path) {
  const exports = {};
  const src = ts.transpileModule(
    fs.readFileSync("src/" + path + ".ts", "utf8"),
    {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.CommonJS,
      },
    },
  ).outputText;
  new Function("require", "exports", src)(
    (s) =>
      s === "matter-js"
        ? Matter
        : load(s.startsWith("../") ? s.slice(3) : "content/" + s.slice(2)),
    exports,
  );
  return exports;
}
const { stops } = load("content/timeline");
const { cloud } = load("components/cloud");
test("the chapter links are unique and all earlier projects remain reachable", () => {
  assert.equal(new Set(stops.map((s) => s.id)).size, 9);
  const cases = stops.flatMap((s) => s.cases);
  for (const project of load("content/projects").projects)
    assert.ok(cases.some((c) => c.name === project.title));
  for (const c of cases) assert.ok(c.name && c.detail && c.text);
});
test("each career scene generates finite point positions and an accent", () => {
  for (let i = 1; i < stops.length; i++) {
    const data = cloud(i);
    assert.ok(data.length > 4000);
    assert.equal(data.length % 4, 0);
    assert.ok(data.every(Number.isFinite));
    assert.ok(data.some((v, k) => k % 4 === 3 && v === 1));
  }
});
test("all orbit labels have details and contact actions", () => {
  const { topics } = load("content/topics");
  for (const stop of stops)
    for (const name of stop.chips) {
      assert.ok(topics[name]?.body, name);
      if (stop.id === "contact")
        assert.ok(topics[name].url && topics[name].action);
    }
});

test("the opening portrait renders without a browser, photo download or decoder", () => {
  const { bust } = load("components/bust");
  const points = bust();
  assert.ok(points.length > 40000);
  assert.ok(points.every(Number.isFinite));
  assert.ok(points.length % 6 === 0);
  for (const angle of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    let count = 0;
    for (let j = 0; j < points.length; j += 6)
      if (
        points[j + 5] * Math.cos(angle) - points[j + 4] * Math.sin(angle) >
        0.1
      )
        count++;
    assert.ok(count > 9000);
  }
});

test("dropped letters fall, bounce, collide and clear on a new title", () => {
  const physics = load("components/letterPhysics").createLetterPhysics();
  physics.prepare(700, 500);
  const position = () => physics.place("K", 150, 400, 50, 76);
  position();
  physics.place("R", 350, 444, 60, 76);
  physics.grab("K", 0);
  physics.move(350, 80, 100);
  physics.drop(1000);
  let bounced = false,
    prev = 80;
  for (let j = 0; j < 190; j++) {
    physics.step(1 / 60);
    const pos = position();
    if (j === 6) assert.ok(pos.y > 80);
    if (pos.y < prev - 0.2) bounced = true;
    prev = pos.y;
  }
  assert.ok(bounced);
  assert.ok(prev < 400 && prev > 330);
  physics.reset();
  physics.prepare(700, 500);
  assert.equal(position(), undefined);
});
