// Run after next build, or pass the public site origin to verify a deployment.
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const origin = "https://www.rikeshpuri.com.np";
const live = process.argv[2];
async function read(path) {
  if (live) {
    const response = await fetch(new URL(path, live), { redirect: "error" });
    assert.equal(response.status, 200, path);
    assert.doesNotMatch(response.headers.get("x-robots-tag") ?? "", /noindex/i);
    return response.text();
  }
  const file = path.includes(".")
    ? path + ".body"
    : (path === "/" ? "/index" : path) + ".html";
  return readFile(".next/server/app" + file, "utf8");
}
const robots = await read("/robots.txt");
assert.ok(robots.includes("Sitemap: " + origin + "/sitemap.xml"));
assert.doesNotMatch(robots, /Disallow:\s*\//i);
const sitemap = await read("/sitemap.xml");
const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => {
  const u = new URL(url);
  assert.equal(u.origin, origin);
  assert.equal(u.href, u.origin + u.pathname);
  return u.pathname;
});
assert.deepEqual(paths.sort(), ["/", "/about", "/projects", "/walk"]);
const titles = new Set(),
  descriptions = new Set();
for (const path of paths) {
  const html = await read(path);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/g);
  assert.equal(canonical?.length, 1);
  assert.equal(new URL(canonical[0].split('"')[3]).href, origin + path);
  assert.doesNotMatch(html, /<meta name="robots"[^>]+noindex/i);
  const graph = JSON.parse(
    html.match(/<script type="application\/ld\+json">(.+?)<\/script>/s)[1],
  )["@graph"];
  const page = graph.find((n) => n["@id"] === origin + path + "#page");
  assert.equal(page.url, origin + path);
  assert.ok(
    html.includes(
      '<meta name="description" content="' + page.description + '"',
    ),
  );
  assert.ok(
    html.includes(
      '<meta property="og:image" content="' + origin + '/cover.jpg"',
    ),
  );
  assert.ok(
    html.includes('<meta name="twitter:card" content="summary_large_image"'),
  );
  const title = html
    .match(/<title>([^<]+)<\/title>/)[1]
    .replaceAll("&amp;", "&");
  assert.equal(title, page.name);
  titles.add(title);
  descriptions.add(page.description);
  const visible = html.replace(
    /<script\b[^>]*>.*?<\/script>|<noscript>.*?<\/noscript>/gs,
    "",
  );
  assert.match(visible, /<h1\b/);
  if (path === "/")
    for (const href of paths.slice(1))
      assert.ok(visible.includes('href="' + href + '"'));
  if (path === "/about") {
    assert.equal(page["@type"], "ProfilePage");
    assert.equal(
      graph.find((n) => n["@id"] === page.mainEntity["@id"]).name,
      "Rikesh Puri",
    );
    assert.match(visible, /Nepal Engineering Council/);
  }
  if (path === "/projects")
    for (const item of page.mainEntity.itemListElement)
      assert.ok(visible.includes(item.name), item.name);
  console.log("OK", path, title);
}
assert.equal(titles.size, paths.length);
assert.equal(descriptions.size, paths.length);
