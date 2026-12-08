#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const uiDir = path.join(ROOT, "data/ui");
const en = JSON.parse(fs.readFileSync(path.join(uiDir, "en.json"), "utf8"));
const patch = {
  categories: en.categories,
  slaughteringChildren: {},
  siteTagline: en.siteTagline,
  headerCta: en.headerCta,
  home: en.home,
  filamentSite: en.filamentSite,
  siteTagline: en.siteTagline,
  headerCta: en.headerCta
};

for (const file of fs.readdirSync(uiDir)) {
  if (!file.endsWith(".json")) continue;
  const p = path.join(uiDir, file);
  const ui = JSON.parse(fs.readFileSync(p, "utf8"));
  Object.assign(ui, patch);
  fs.writeFileSync(p, JSON.stringify(ui, null, 2) + "\n", "utf8");
}
console.log("Patched UI files:", fs.readdirSync(uiDir).filter((f) => f.endsWith(".json")).length);
