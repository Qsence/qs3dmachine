#!/usr/bin/env node
/**
 * Expand data/seo-keywords.json so every page/category has title/description/keywords
 * for all site languages (for SEO + GEO discoverability).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LANGUAGES } from "../languages.mjs";
import { translateText, flushTranslateCache } from "./i18n-translate.mjs";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SEO_PATH = path.join(ROOT, "data", "seo-keywords.json");

const data = JSON.parse(fs.readFileSync(SEO_PATH, "utf8"));
const langs = LANGUAGES.map((l) => l.code);

function persist() {
  fs.writeFileSync(SEO_PATH, JSON.stringify(data, null, 2) + "\n", "utf8");
  flushTranslateCache();
}

async function fillBlock(block, label) {
  if (!block?.en) return;
  let changed = false;
  for (const code of langs) {
    if (code === "en") continue;
    if (block[code]?.title && block[code]?.description && block[code]?.keywords) continue;
    console.log("SEO meta", label, code);
    const en = block.en;
    block[code] = {
      title: block[code]?.title || (await translateText(en.title, code)),
      description: block[code]?.description || (await translateText(en.description, code)),
      keywords: block[code]?.keywords || (await translateText(en.keywords, code)),
    };
    changed = true;
    // Brief pause to reduce Bing SSL / rate-limit storms
    await new Promise((r) => setTimeout(r, 400));
  }
  if (changed) persist();
}

async function main() {
  for (const [page, block] of Object.entries(data.pages || {})) {
    await fillBlock(block, `pages.${page}`);
  }
  for (const [cat, block] of Object.entries(data.categories || {})) {
    // categories may be flat {keywords} or per-lang — normalize to per-lang if en exists
    if (block.en) await fillBlock(block, `categories.${cat}`);
    else if (block.keywords && !block.en) {
      // single keywords string — leave as shared fallback
    }
  }

  // Ensure article + product page keys have full lang coverage (used by resolveSeoMeta)
  for (const key of ["article", "product", "news.html"]) {
    if (!data.pages[key]) continue;
    await fillBlock(data.pages[key], `pages.${key}`);
  }

  persist();
  console.log("Expanded seo-keywords.json");
}

main().catch((e) => {
  console.error(e);
  flushTranslateCache();
  process.exit(1);
});
