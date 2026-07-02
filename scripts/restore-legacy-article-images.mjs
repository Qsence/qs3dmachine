#!/usr/bin/env node
/** Restore original article images from homepage-raw; fix generated articles only. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { esc } from "../layout.mjs";
import { generateArticleImage, isGeneratedArticle } from "./generate-article-image.mjs";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const INDEX_PATH = path.join(ROOT, "articles", "index.json");
const RAW_PATH = path.join(ROOT, "data", "homepage-raw.html");

function originalImagesByFilename() {
  if (!fs.existsSync(RAW_PATH)) return new Map();
  const raw = fs.readFileSync(RAW_PATH, "utf8");
  const map = new Map();
  for (const m of raw.matchAll(/articles\/([A-Za-z0-9._-]+\.html)"[\s\S]*?data-original="(\/upload\/[^"]+)"/gi)) {
    map.set(m[1], m[2]);
  }
  return map;
}

function stripInjectedHero(html) {
  return html.replace(
    /\s*<figure class="article-hero-image">[\s\S]*?<\/figure>\s*/i,
    "\n"
  );
}

function injectProductHero(html, imgPath, title) {
  const clean = stripInjectedHero(html);
  const figure = `<figure class="article-hero-image">
            <img src="${imgPath}" width="960" height="540" alt="${esc(title)}" loading="eager" decoding="async" />
          </figure>`;
  if (clean.includes('<article class="card article-content">')) {
    return clean.replace(
      '<article class="card article-content">',
      `<article class="card article-content">\n          ${figure}`
    );
  }
  return clean;
}

const originals = originalImagesByFilename();
const list = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));
const newsEnPath = path.join(ROOT, "data", "news-en.json");
const news = fs.existsSync(newsEnPath) ? JSON.parse(fs.readFileSync(newsEnPath, "utf8")) : [];

let restored = 0;
let generated = 0;

for (const item of list) {
  const filePath = path.join(ROOT, "articles", item.filename);
  if (!fs.existsSync(filePath)) continue;

  if (isGeneratedArticle(item.filename)) {
    const keyword = item.title.split(":")[0]?.trim() || "food machinery";
    const slug = item.filename.replace(/\.html$/, "");
    const img = await generateArticleImage({ keyword, slug, title: item.title });
    item.img = img;
    const html = injectProductHero(fs.readFileSync(filePath, "utf8"), img, item.title);
    fs.writeFileSync(filePath, html, "utf8");
    generated += 1;
    continue;
  }

  const orig = originals.get(item.filename);
  if (orig) {
    item.img = orig;
    let html = fs.readFileSync(filePath, "utf8");
    html = stripInjectedHero(html);
    fs.writeFileSync(filePath, html, "utf8");
    restored += 1;
  }
}

fs.writeFileSync(INDEX_PATH, JSON.stringify(list, null, 2), "utf8");

for (const row of news) {
  const fn = row.href?.split("/").pop();
  if (!fn) continue;
  const entry = list.find((a) => a.filename === fn);
  if (entry?.img) row.img = entry.img;
}

fs.writeFileSync(newsEnPath, JSON.stringify(news, null, 2), "utf8");
console.log(`Restored ${restored} legacy article images; updated ${generated} generated article(s).`);
