#!/usr/bin/env node
/**
 * Save Google / Yandex / Bing verification tokens and rebuild head meta.
 *
 * Usage:
 *   node scripts/setup-search-verification.mjs --google TOKEN
 *   node scripts/setup-search-verification.mjs --yandex TOKEN
 *   node scripts/setup-search-verification.mjs --bing TOKEN
 *   node scripts/setup-search-verification.mjs --google A --yandex B --rebuild
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = process.cwd();
const CFG = path.join(ROOT, "data", "search-verification.json");

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  if (i === -1) return null;
  return process.argv[i + 1] || "";
}

const google = arg("google");
const yandex = arg("yandex");
const bing = arg("bing");
const rebuild = process.argv.includes("--rebuild");

let cfg = { google: "", yandex: "", bing: "" };
if (fs.existsSync(CFG)) {
  try {
    cfg = { ...cfg, ...JSON.parse(fs.readFileSync(CFG, "utf8")) };
  } catch {
    /* keep defaults */
  }
}

if (google !== null) cfg.google = String(google).trim();
if (yandex !== null) cfg.yandex = String(yandex).trim();
if (bing !== null) cfg.bing = String(bing).trim();

delete cfg._comment;
fs.writeFileSync(
  CFG,
  `${JSON.stringify(
    {
      ...cfg,
      _comment:
        "Paste tokens from Google Search Console / Yandex Webmaster / Bing Webmaster. Rebuild after filling.",
    },
    null,
    2
  )}\n`,
  "utf8"
);

console.log("Wrote", CFG);
console.log({
  google: cfg.google ? `${cfg.google.slice(0, 8)}…` : "(empty)",
  yandex: cfg.yandex ? `${cfg.yandex.slice(0, 8)}…` : "(empty)",
  bing: cfg.bing ? `${cfg.bing.slice(0, 8)}…` : "(empty)",
});

if (rebuild) {
  const r = spawnSync("node", ["build-3d-full-site.mjs"], { cwd: ROOT, stdio: "inherit", shell: true });
  if (r.status !== 0) process.exit(r.status || 1);
}

if (!cfg.google && !cfg.yandex && !cfg.bing) {
  console.log(`
Next steps:
1) Google Search Console → https://search.google.com/search-console
   Add property https://qs3dmachine.com → HTML tag → copy content token
   node scripts/setup-search-verification.mjs --google YOUR_TOKEN --rebuild

2) Yandex Webmaster → https://webmaster.yandex.com
   Add site → Meta tag → copy content token
   node scripts/setup-search-verification.mjs --yandex YOUR_TOKEN --rebuild

3) Submit sitemap: https://qs3dmachine.com/sitemap.xml
`);
}
