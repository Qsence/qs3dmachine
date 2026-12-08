#!/usr/bin/env node
/**
 * Stage static site + deploy to Cloudflare Pages.
 *
 * Requires CLOUDFLARE_API_TOKEN (and optionally CLOUDFLARE_ACCOUNT_ID).
 *
 *   node scripts/deploy-cloudflare.mjs
 *   node scripts/deploy-cloudflare.mjs --project qs3dmachine
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = process.cwd();
const OUT = path.join(ROOT, ".cf-out");
const PROJECT =
  process.argv.find((a, i, arr) => arr[i - 1] === "--project") || "qs3dmachine";

const SKIP_DIR = new Set([
  ".git",
  ".vercel",
  ".cf-out",
  "node_modules",
  "docs",
  "articles/_archive-food",
  "assets/catalog",
  "data/brochure-pages",
  "data/lang",
  "agent-transcripts",
]);

const SKIP_NAME = new Set([
  ".DS_Store",
  "Thumbs.db",
  "config/chat.env",
  "config/bing-webmaster.env",
  "data/inquiries.json",
]);

function shouldSkip(rel) {
  const norm = rel.replace(/\\/g, "/");
  if (SKIP_NAME.has(norm)) return true;
  if (norm.endsWith(".log") || norm.startsWith("_tmp-")) return true;
  if (norm.includes("/node_modules/") || norm.startsWith("node_modules/")) return true;
  for (const d of SKIP_DIR) {
    if (norm === d || norm.startsWith(d + "/")) return true;
  }
  // Keep functions out of asset dir (wrangler reads project-root/functions)
  if (norm === "functions" || norm.startsWith("functions/")) return true;
  if (norm === ".cf-out" || norm.startsWith(".cf-out/")) return true;
  return false;
}

function copyTree(src, dest, relBase = "") {
  const st = fs.statSync(src);
  if (st.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const name of fs.readdirSync(src)) {
      const rel = relBase ? `${relBase}/${name}` : name;
      if (shouldSkip(rel)) continue;
      copyTree(path.join(src, name), path.join(dest, name), rel);
    }
    return;
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

function rimraf(p) {
  fs.rmSync(p, { recursive: true, force: true });
}

function main() {
  // Prefer CLOUDFLARE_API_TOKEN; otherwise rely on `wrangler login` OAuth session.
  if (!process.env.CLOUDFLARE_API_TOKEN) {
    console.warn("CLOUDFLARE_API_TOKEN not set — using wrangler OAuth login session if available.");
  }

  console.log("Staging →", OUT);
  rimraf(OUT);
  fs.mkdirSync(OUT, { recursive: true });

  // Copy root site files selectively (top-level only then recurse)
  for (const name of fs.readdirSync(ROOT)) {
    if (shouldSkip(name)) continue;
    copyTree(path.join(ROOT, name), path.join(OUT, name), name);
  }

  // Cloudflare Pages redirects at asset root
  const redirects = `# Cloudflare Pages redirects
/filament https://qs3dprinterfilament.com/ 302
/filament/* https://qs3dprinterfilament.com/:splat 302
`;
  fs.writeFileSync(path.join(OUT, "_redirects"), redirects, "utf8");

  // Ensure functions exist at project root for wrangler
  if (!fs.existsSync(path.join(ROOT, "functions", "api", "chat.js"))) {
    console.error("Missing functions/api/chat.js");
    process.exit(1);
  }

  console.log("Deploying Cloudflare Pages project:", PROJECT);
  const args = [
    "wrangler",
    "pages",
    "deploy",
    OUT,
    "--project-name",
    PROJECT,
    "--commit-dirty=true",
  ];
  const r = spawnSync("npx", args, {
    cwd: ROOT,
    stdio: "inherit",
    shell: true,
    env: process.env,
  });
  if (r.status !== 0) process.exit(r.status || 1);
  console.log("Done.");
}

main();
