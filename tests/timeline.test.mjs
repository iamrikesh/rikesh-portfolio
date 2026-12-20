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
    (s) => load(s.startsWith("../") ? s.slice(3) : "content/" + s.slice(2)),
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
  for (let i = 1; i < stops.length - 1; i++) {
    const data = cloud(i);
    assert.ok(data.length > 4000);
    assert.equal(data.length % 4, 0);
    assert.ok(data.every(Number.isFinite));
    assert.ok(data.some((v, k) => k % 4 === 3 && v === 1));
  }
});

test("the opening portrait renders without a browser, photo download or decoder", () => {
  const points = cloud(0);
  assert.ok(points.length > 40000);
  assert.ok(points.every(Number.isFinite));
  assert.deepEqual(cloud(8), points);
});
