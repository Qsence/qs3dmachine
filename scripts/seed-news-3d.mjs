#!/usr/bin/env node
/**
 * Seed data/news-{lang}.json for all languages.
 * Prefers localized packs from articles/i18n/*.json when present.
 */
import fs from "node:fs";
import path from "node:path";
import { LANGUAGES } from "../languages.mjs";

const ROOT = process.cwd();
const INDEX = JSON.parse(fs.readFileSync(path.join(ROOT, "articles/index.json"), "utf8"));
const I18N_DIR = path.join(ROOT, "articles", "i18n");

function loadPack(filename) {
  const slug = filename.replace(/\.html$/, "");
  const p = path.join(I18N_DIR, `${slug}.json`);
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

for (const lang of LANGUAGES) {
  const items = INDEX.map((a) => {
    const pack = loadPack(a.filename);
    const loc = pack?.[lang.code];
    const folder = lang.path; // "" for en
    const href =
      lang.code === "en" || !loc?.title
        ? `/articles/${a.filename}`
        : `/${folder}/articles/${a.filename}`;
    return {
      date: a.date,
      href,
      title: loc?.title || a.title,
      excerpt: loc?.excerpt || a.excerpt,
      img: a.img || "",
    };
  });

  fs.writeFileSync(
    path.join(ROOT, "data", `news-${lang.code}.json`),
    JSON.stringify(items, null, 2) + "\n",
    "utf8"
  );
}

console.log("Seeded news for", LANGUAGES.length, "languages,", INDEX.length, "items");
