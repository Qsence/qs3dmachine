#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SKIP = new Set(["node_modules", ".git", ".vercel", "assets", "data", "docs", "scripts", "terminals"]);

function walk(dir, acc = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(ent.name)) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, acc);
    else if (ent.name.endsWith(".html")) acc.push(p);
  }
  return acc;
}

const fontHref =
  "https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Sora:wght@500;600;700&display=swap";
let n = 0;
for (const f of walk(ROOT)) {
  let c = fs.readFileSync(f, "utf8");
  const o = c;
  c = c.replace(/href="\/styles\.css(\?[^"]*)?"/g, 'href="/styles.css?v=black2"');
  c = c.replace(
    /href="https:\/\/fonts\.googleapis\.com\/css2\?[^"]+"/g,
    `href="${fontHref}"`
  );
  c = c.replace(/theme-color" content="#[^"]+"/g, 'theme-color" content="#0a0a0a"');
  if (c !== o) {
    fs.writeFileSync(f, c);
    n += 1;
  }
}
console.log("patched html", n);
