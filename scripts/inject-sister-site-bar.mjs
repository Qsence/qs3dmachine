#!/usr/bin/env node
/** Insert filament sister-site bar on static HTML that uses full footer but predates layout change. */
import fs from "node:fs";
import path from "node:path";
import { sisterSiteBarHtml } from "../layout.mjs";

const ROOT = process.cwd();
const MARKER = 'class="sister-site-bar"';
const INSERT_BEFORE = '<section class="cooperate-cta">';
const bar = sisterSiteBarHtml("en");

function walk(dir) {
  let n = 0;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === "node_modules" || ent.name.startsWith(".")) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) n += walk(p);
    else if (ent.name.endsWith(".html")) {
      let c = fs.readFileSync(p, "utf8");
      if (!c.includes(INSERT_BEFORE) || c.includes(MARKER)) continue;
      fs.writeFileSync(p, c.replace(INSERT_BEFORE, `${bar}\n${INSERT_BEFORE}`), "utf8");
      n++;
    }
  }
  return n;
}

const updated = walk(ROOT);
console.log("Injected sister-site bar into", updated, "HTML files");
