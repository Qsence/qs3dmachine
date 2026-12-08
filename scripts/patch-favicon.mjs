#!/usr/bin/env node
/** Insert favicon tags into all HTML pages that lack them. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const MARKER = 'rel="icon" href="/favicon.ico"';
const INSERT = `
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="icon" href="/assets/images/qs-logo-32.png" type="image/png" sizes="32x32" />
  <link rel="apple-touch-icon" href="/assets/images/apple-touch-icon.png" />
  <meta name="theme-color" content="#1e3a5f" />`;

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    if (name === ".git" || name === "node_modules") continue;
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (name.endsWith(".html")) out.push(p);
  }
  return out;
}

let patched = 0;
let skipped = 0;

for (const file of walk(ROOT)) {
  let html = fs.readFileSync(file, "utf8");
  if (html.includes(MARKER)) {
    skipped++;
    continue;
  }
  const re = /(<meta name="viewport"[^>]*\/>)/i;
  if (!re.test(html)) {
    console.warn("skip (no viewport):", path.relative(ROOT, file));
    continue;
  }
  html = html.replace(re, `$1${INSERT}`);
  fs.writeFileSync(file, html, "utf8");
  patched++;
}

console.log(`patched ${patched}, skipped ${skipped}`);
