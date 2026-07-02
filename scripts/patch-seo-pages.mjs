#!/usr/bin/env node
/**
 * Inject SEO/GEO meta into standalone article & product HTML pages.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  SITE_URL,
  articleSeoFromTitle,
  productSeoFromTitle,
  jsonLdArticle,
  jsonLdProduct,
} from "../seo.mjs";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

function escAttr(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;");
}

function extractMeta(html) {
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1]?.replace(/\s*\|\s*QSFOODMACH.*$/i, "") || "";
  const desc = html.match(/<meta name="description" content="([^"]*)"/i)?.[1] || "";
  return { title, desc };
}

function buildSeoBlock({ title, desc, keywords, canonical, type, jsonLd }) {
  return `  <meta name="robots" content="index,follow,max-image-preview:large" />
  <meta name="keywords" content="${escAttr(keywords)}" />
  <link rel="canonical" href="${escAttr(canonical)}" />
  <meta name="geo.region" content="CN-GD" />
  <meta name="geo.placename" content="Foshan, Guangdong, China" />
  <link rel="alternate" type="text/plain" href="/llms.txt" title="LLM site summary" />
  <meta property="og:type" content="${type}" />
  <meta property="og:site_name" content="QSfoodmach" />
  <meta property="og:title" content="${escAttr(title)}" />
  <meta property="og:description" content="${escAttr(desc)}" />
  <meta property="og:url" content="${escAttr(canonical)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escAttr(title)}" />
  <meta name="twitter:description" content="${escAttr(desc)}" />
  <script type="application/ld+json">${jsonLd}</script>`;
}

function patchFile(absPath, relPath, kind) {
  let html = fs.readFileSync(absPath, "utf8");
  if (html.includes('rel="canonical"')) return false;

  const { title, desc } = extractMeta(html);
  const canonical = `${SITE_URL}/${relPath.replace(/\\/g, "/")}`;
  const keywords =
    kind === "article" ? articleSeoFromTitle(title, desc) : productSeoFromTitle(title, desc);
  const jsonLd =
    kind === "article"
      ? jsonLdArticle({ title, description: desc, url: canonical })
      : jsonLdProduct({ name: title, description: desc, url: canonical });

  const block = buildSeoBlock({
    title,
    desc,
    keywords,
    canonical,
    type: kind,
    jsonLd,
  });

  html = html.replace(/<meta name="description" content="[^"]*"\s*\/?>/i, (m) => `${m}\n${block}`);
  fs.writeFileSync(absPath, html, "utf8");
  return true;
}

function walk(dir, base, kind) {
  let count = 0;
  if (!fs.existsSync(dir)) return 0;
  for (const name of fs.readdirSync(dir)) {
    if (!name.endsWith(".html")) continue;
    const abs = path.join(dir, name);
    const rel = path.join(base, name);
    if (patchFile(abs, rel, kind)) count += 1;
  }
  return count;
}

const articles = walk(path.join(ROOT, "articles"), "articles", "article");
const products = walk(path.join(ROOT, "products"), "products", "product");
console.log(`SEO patched: ${articles} articles, ${products} products`);
