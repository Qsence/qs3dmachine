#!/usr/bin/env node
/**
 * Today's QS3Dmachine news pointer — catch-up through 2026-12-07.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const r = spawnSync("node", ["scripts/catchup-seo-articles-20261128-1207.mjs"], {
  cwd: ROOT,
  stdio: "inherit",
  shell: true,
});
process.exit(r.status ?? 1);
