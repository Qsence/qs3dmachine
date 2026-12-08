#!/usr/bin/env node
/**
 * Daily SEO ops for QS3Dmachine (3D machinery site).
 * Usage: node scripts/daily-seo-ops.mjs [--deploy] [--date YYYY-MM-DD]
 *
 * Prefer quality topic articles via build-today-article.mjs when available;
 * otherwise falls back to generate-daily-article.mjs template.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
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
  const todayScript = path.join(ROOT, "scripts", "build-today-article.mjs");
  if (fs.existsSync(todayScript)) {
    run("node", ["scripts/build-today-article.mjs"]);
  } else {
    run("node", ["scripts/generate-daily-article.mjs", ...process.argv.slice(2).filter((a) => a !== "--deploy")]);
  }
  run("node", ["scripts/localize-articles.mjs"]);
  run("node", ["scripts/seed-news-3d.mjs"]);
  run("node", ["scripts/expand-seo-keywords-i18n.mjs"]);
  run("node", ["build-3d-full-site.mjs"]);
  run("node", ["rebuild-sitemap.mjs"]);
  if (deploy) {
    run("npx", ["vercel", "build", "--yes", "--prod"]);
    run("npx", ["vercel", "deploy", "--prebuilt", "--yes", "--prod"]);
  }
  console.log("\nDaily SEO ops complete.");
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
