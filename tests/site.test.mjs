import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (p) => readFileSync(join(root, p), "utf8");

test("service worker precaches only files that exist, and all JS modules", () => {
  const sw = read("sw.js");
  const list = [...sw.matchAll(/^\s+"([^"]+)",?$/gm)].map((m) => m[1]);
  assert.ok(list.length >= 8);
  for (const f of list) {
    const p = f === "./" ? "index.html" : f;
    assert.ok(existsSync(join(root, p)), `missing precache file ${f}`);
  }
  for (const js of ["js/app.js", "js/labs.js", "js/physics.js", "js/plot.js", "js/progress.js"]) {
    assert.ok(list.includes(js), `${js} not in precache`);
  }
});

test("index.html links resolve", () => {
  const html = read("index.html");
  for (const m of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
    if (/^https?:/.test(m[1])) continue;
    assert.ok(existsSync(join(root, m[1])), `broken link ${m[1]}`);
  }
});

test("manifest is valid", () => {
  const m = JSON.parse(read("manifest.webmanifest"));
  assert.equal(m.name, "Kartys Circuit Lab");
  assert.equal(m.display, "standalone");
  for (const i of m.icons) assert.ok(existsSync(join(root, i.src)));
});

test("credit line and licence are present", () => {
  assert.match(read("README.md"), /Made by Sagar Ramula: Software Engineering, UI\/UX and System Architecture/);
  assert.match(read("LICENSE"), /Copyright \(c\) 2026 Sagar Ramula \/ CalistaKartys EdTech Private Limited/);
  assert.match(read("index.html"), /Made by Sagar Ramula: Software Engineering, UI\/UX and System Architecture/);
});

test("no third-party tracker or CDN is referenced", () => {
  for (const f of ["index.html", "js/app.js", "sw.js", "css/style.css"]) {
    assert.doesNotMatch(read(f), /https?:\/\/(?!www\.w3\.org)/, `${f} references an external URL`);
  }
});
