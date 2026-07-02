#!/usr/bin/env node
/**
 * Daily SEO ops: new article + rebuild news pages + patch SEO + sitemap.
 * Usage: node scripts/daily-seo-ops.mjs [--deploy]
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const deploy = process.argv.includes("--deploy");

function run(cmd, args) {
  console.log("\n==>", cmd, args.join(" "));
  const r = spawnSync(cmd, args, { cwd: ROOT, stdio: "inherit", shell: true });
  if (r.status !== 0) throw new Error(`${cmd} failed (${r.status})`);
}

try {
  run("node", ["scripts/generate-daily-article.mjs"]);
  run("node", ["build-news-page.mjs"]);
  run("node", ["build-homepage.mjs"]);
  run("node", ["scripts/patch-seo-pages.mjs"]);
  run("node", ["rebuild-sitemap.mjs"]);
  if (deploy) {
    run("npx", ["vercel", "--prod", "--yes"]);
  }
  console.log("\nDaily SEO ops complete.");
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
