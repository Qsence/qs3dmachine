#!/usr/bin/env node
/**
 * Rewrite root-absolute URLs for GitHub project Pages (/qs3dmachine/).
 * Usage: node scripts/rewrite-github-pages-base.mjs .cf-out /qs3dmachine
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] || ".cf-out");
const base = (process.argv[3] || "/qs3dmachine").replace(/\/$/, "");
const exts = new Set([".html", ".css", ".js", ".json", ".xml", ".svg", ".txt"]);

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, name.name);
    if (name.isDirectory()) walk(p, out);
    else if (exts.has(path.extname(name.name).toLowerCase())) out.push(p);
  }
  return out;
}

function rewrite(text) {
  let s = text;
  // href="/x" src='/x' action="/x" content="/x" poster="/x"
  s = s.replace(
    /\b(href|src|action|content|poster)=(["'])\/(?!\/)/g,
    `$1=$2${base}/`
  );
  // url(/x) and url('/x')
  s = s.replace(/url\(\s*(['"]?)\/(?!\/)/g, `url($1${base}/`);
  // JSON-ish absolute paths
  s = s.replace(/("(?:canonical|og:url|url)"\s*:\s*")\//g, `$1${base}/`);
  // Already-baked qsence.github.io root links
  s = s.replace(
    /(https:\/\/qsence\.github\.io)\/(?!qs3dmachine\/)/g,
    `$1${base}/`
  );
  return s;
}

let changed = 0;
for (const file of walk(root)) {
  const before = fs.readFileSync(file, "utf8");
  const after = rewrite(before);
  if (after !== before) {
    fs.writeFileSync(file, after);
    changed += 1;
  }
}
console.log(`rewrote ${changed} files with base ${base}`);
