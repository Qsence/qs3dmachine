#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const articles = path.join(ROOT, "articles");
const archive = path.join(articles, "_archive-food");
fs.mkdirSync(archive, { recursive: true });

const keep = new Set(["index.json", "industrial-3d-printing-overview.html"]);
let moved = 0;
for (const name of fs.readdirSync(articles)) {
  if (!name.endsWith(".html")) continue;
  if (keep.has(name)) continue;
  fs.renameSync(path.join(articles, name), path.join(archive, name));
  moved++;
}
console.log("Archived food articles:", moved);
