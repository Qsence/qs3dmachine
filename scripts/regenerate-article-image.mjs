#!/usr/bin/env node
/**
 * Regenerate hero image for one auto-generated article and patch HTML + indexes.
 * Usage: node scripts/regenerate-article-image.mjs meat-cutting-machine-buyer-guide-20260711
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE_URL } from "../seo.mjs";
import { generateArticleImage } from "./generate-article-image.mjs";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const slug = process.argv[2];
if (!slug) {
  console.error("Usage: node scripts/regenerate-article-image.mjs <slug-without-html>");
  process.exit(1);
}

const filename = `${slug}.html`;
const articlePath = path.join(ROOT, "articles", filename);
if (!fs.existsSync(articlePath)) {
  console.error("Article not found:", filename);
  process.exit(1);
}

let html = fs.readFileSync(articlePath, "utf8");
const keywordMatch = html.match(/Planning a ([^<]+?) project\?/i);
const keyword = keywordMatch?.[1]?.trim() || slug.replace(/-buyer-guide-\d+$/, "").replace(/-/g, " ");
const titleMatch = html.match(/<title>([^<|]+)/i);
const title = titleMatch?.[1]?.trim() || keyword;

const coverImg = await generateArticleImage({ keyword, slug, title, force: true });
const coverFullUrl = `${SITE_URL}${coverImg}`;

html = html.replace(
  /(<figure class="article-hero-image">\s*<img src=")[^"]+(")/,
  `$1${coverImg}$2`
);
html = html.replace(/"image"\s*:\s*"https:\/\/[^"]+"/, `"image":"${coverFullUrl}"`);
fs.writeFileSync(articlePath, html, "utf8");

for (const indexPath of [
  path.join(ROOT, "articles", "index.json"),
  path.join(ROOT, "data", "news-en.json"),
]) {
  if (!fs.existsSync(indexPath)) continue;
  const list = JSON.parse(fs.readFileSync(indexPath, "utf8"));
  let changed = false;
  for (const item of list) {
    const key = item.filename || item.href?.split("/").pop();
    if (key === filename || item.href === `/articles/${filename}`) {
      if (item.img !== undefined) item.img = coverImg;
      changed = true;
    }
  }
  if (changed) fs.writeFileSync(indexPath, JSON.stringify(list, null, 2), "utf8");
}

console.log("Updated", filename, "->", coverImg);
