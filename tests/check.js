import fs from "node:fs";
import { parse } from "parse5";
import { routes } from "../src/data/routes.js";
import { estimate } from "../src/features/calculations.js";
import { care } from "../src/data/catalog.js";
import assert from "node:assert/strict";
const baseline = "../migration-backups/original-production";
const read = (f) => fs.readFileSync(f, "utf8");
assert.equal(Object.keys(routes).length, 30);
function audit(html) {
  const values = { text: "", links: [], images: [], meta: [], ids: [], h1: 0 },
    ids = new Set();
  function visit(node) {
    const a = Object.fromEntries(
      (node.attrs || []).map(({ name, value }) => [name, value]),
    );
    if (a.id) {
      assert(!ids.has(a.id), a.id);
      ids.add(a.id);
    }
    if (
      ["script", "style"].includes(node.tagName) ||
      ["catalog", "booking"].includes(a.id) ||
      ["planner", "showcase", "casebar"].includes(a.class)
    )
      return;
    if (node.nodeName === "#text") values.text += node.value;
    if (node.tagName === "h1") values.h1++;
    if (node.tagName === "a") values.links.push(a.href);
    if (node.tagName === "img") values.images.push([a.src, a.alt]);
    if (node.tagName === "meta") values.meta.push(a);
    if (a.id && !["root", "booking-lettering"].includes(a.id))
      values.ids.push(a.id);
    if (a.id === "teamCount") return;
    for (const child of node.childNodes || []) visit(child);
  }
  visit(parse(html));
  values.text = values.text.replace(/\s+/g, "");
  return values;
}
const files = fs
  .readdirSync("dist", { recursive: true })
  .filter((f) => f.endsWith(".html"));
assert.equal(files.length, 30);
for (const path of Object.keys(routes)) {
  const file = path + "index.html",
    html = read("dist" + file);
  const after = audit(html);
  const social = {};
  after.meta = after.meta.filter((tag) => {
    const key = tag.property || tag.name || "";
    if (!/^(og|twitter):/.test(key)) return true;
    social[key] = tag.content;
    return false;
  });
  const origin = "https://luma-dental-clinic-lemon.vercel.app";
  assert.equal(social["og:url"], origin + path);
  assert.equal(social["og:title"], routes[path].title);
  assert.equal(social["og:description"], routes[path].description);
  assert.equal(social["og:image"], origin + "/assets/ice-molar.png");
  assert.equal(social["twitter:image"], social["og:image"]);
  assert(fs.existsSync("dist/assets/ice-molar.png"));
  assert(html.includes("<title>" + routes[path].title + "</title>"), path);
  assert(
    after.meta.some(
      (a) => a.name === "description" && a.content === routes[path].description,
    ),
    path,
  );
  assert(html.includes("studioFooter") && html.includes("wordmark"), path);
  if (path === "/") {
    for (let g = 0; g < 6; g++) assert(after.ids.includes("care-" + g));
    for (const s of care)
      assert(after.links.includes("/treatments/" + s.slug + "/"));
    for (const id of [
      "planner",
      "about",
      "moment-0",
      "moment-1",
      "moment-2",
      "reviews",
      "smiles",
    ])
      assert(after.ids.includes(id), id);
  }
  assert.equal(after.h1, 1);
  for (const href of after.links) {
    if (href === undefined) continue; // Filled when the treatment dialog opens.
    const u = new URL(href, "https://luma.local" + path);
    if (u.host === "luma.local") assert(routes[u.pathname], href);
  }
  for (const [src, alt] of after.images) {
    assert(fs.existsSync("dist" + src), src);
    assert.notEqual(alt, undefined);
  }

  if (fs.existsSync(baseline)) {
    const before = audit(read(baseline + file));
    // The old migration snapshot locks the previous visual order. Keep
    // exact comparison available, and validate preserved content independently.
    assert.deepEqual(after.meta, before.meta);
    for (const href of before.links) {
      if (!href?.startsWith("/")) continue;
      assert(
        after.links.some((h) => h?.split(/[?#]/)[0] === href.split(/[?#]/)[0]),
        path + " " + href,
      );
    }
    for (const [src] of before.images)
      assert(
        after.images.some(([url]) => src === url),
        src,
      );
    for (const id of before.ids)
      assert(after.ids.includes(id), path + " #" + id);
    if (!process.argv.includes("--migration")) continue;
    for (const k of Object.keys(after)) {
      const a = JSON.stringify(before[k]),
        b = JSON.stringify(after[k]);
      if (a !== b) {
        let i = 0;
        while (a[i] === b[i]) i++;
        console.error(path, k, a.slice(i, i + 62), "vs", b.slice(i, i + 62));
        process.exitCode = 1;
      }
    }
  }
}
for (const s of care)
  for (const n of [0, 1, 2, 32])
    for (const extra of [true, false]) {
      const count = s.unit === "Tooth" ? n : 1;
      const expected = [s.lo, s.hi]
        .map((price) =>
          (1000 * price * count + (extra ? 2500 : 0)).toLocaleString("en-US"),
        )
        .join(" – ");
      assert.equal(
        estimate(s, n, extra).total,
        count ? expected : "Select a tooth",
      );
    }
console.log("Checked 30 pages and 128 pricing combinations");
