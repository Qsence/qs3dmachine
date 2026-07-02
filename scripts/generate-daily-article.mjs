#!/usr/bin/env node
/**
 * Generate one SEO-optimized news article per day (template-based).
 * Usage: node scripts/generate-daily-article.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  SITE_URL,
  articleSeoFromTitle,
  jsonLdArticle,
  resolveSeoMeta,
} from "../seo.mjs";
import { esc, pageShell } from "../layout.mjs";
import { generateArticleImage } from "./generate-article-image.mjs";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const ARTICLES_DIR = path.join(ROOT, "articles");
const INDEX_PATH = path.join(ARTICLES_DIR, "index.json");
const LOG_PATH = path.join(ROOT, "data", "seo-ops-log.jsonl");
const KEYWORDS_PATH = path.join(ROOT, "data", "seo-keywords.json");

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function formatDisplayDate(iso) {
  const d = new Date(iso + "T12:00:00Z");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${String(d.getUTCDate()).padStart(2, "0")} ${months[d.getUTCMonth()]}, ${d.getUTCFullYear()}`;
}

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function pickTopic() {
  const data = JSON.parse(fs.readFileSync(KEYWORDS_PATH, "utf8"));
  const topics = data.topics || [];
  const dayIndex = Math.floor(Date.now() / 86400000) % topics.length;
  return topics[dayIndex] || topics[0];
}

async function buildArticle(topic) {
  const keyword = topic.keyword;
  const related = (topic.related || []).slice(0, 4);
  const title = `${keyword.charAt(0).toUpperCase() + keyword.slice(1)}: Buyer Guide for Commercial Food Processing (2026)`;
  const slug = slugify(keyword) + "-buyer-guide-" + todayISO().replace(/-/g, "");
  const filename = `${slug}.html`;
  const excerpt = `Planning a ${keyword} project? This guide covers capacity selection, hygiene standards, energy use and ROI for export food processors using QSfoodmach equipment.`;
  const keywords = articleSeoFromTitle(title, excerpt);
  const coverImg = await generateArticleImage({ keyword, slug, title });
  const coverFullUrl = `${SITE_URL}${coverImg}`;

  const bodyHtml = `
          <figure class="article-hero-image">
            <img src="${coverImg}" width="960" height="540" alt="${esc(title)}" loading="eager" decoding="async" />
          </figure>
          <p><strong>${esc(keyword)}</strong> remains one of the most searched terms among importers, central kitchens and food factories upgrading their processing lines. The right machine choice affects throughput, labor cost and export compliance.</p>

          <h2>1. Define your product and daily volume</h2>
          <p>Start with raw material type, target output (kg/h or pieces/h), and shift pattern. For ${keyword} projects, buyers often compare standalone units vs integrated lines — especially when pairing with <a href="/Vegetable-slicer/index.html">vegetable cutters</a>, <a href="/Dryer/index.html">food dryers</a> or <a href="/Slaughtering-equipment/index.html">poultry processing equipment</a>.</p>
          <ul>
            <li><strong>Batch vs continuous</strong> — match washing, cutting or drying cycles.</li>
            <li><strong>Hygiene class</strong> — stainless contact surfaces, drainage, clean-in-place access.</li>
            <li><strong>Power &amp; utilities</strong> — confirm voltage, gas/steam and exhaust on site.</li>
          </ul>

          <h2>2. Compare total cost, not sticker price</h2>
          <p>Include installation, spare parts, energy and downtime. Related topics buyers also research: ${related.map((r) => esc(r)).join(", ")}.</p>

          <h2>3. Request factory verification before PO</h2>
          <p>Ask for video trial with your material, reference projects in your region, and clear warranty terms. QSfoodmach supports OEM customization from Foshan with export documentation.</p>

          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/contact.html">Get a Quote</a>
            <a class="btn" href="/products.html">Browse Products</a>
          </div>`;

  const canonicalPath = `articles/${filename}`;
  const meta = resolveSeoMeta({
    pageKey: "article",
    lang: "en",
    title: `${title} | QSfoodmach`,
    description: excerpt,
    canonicalPath,
    keywords,
    type: "article",
  });

  const html = pageShell({
    title: meta.title,
    description: meta.description,
    active: "news.html",
    depth: 1,
    lang: "en",
    pageKey: "article",
    canonicalPath,
    keywords: meta.keywords,
    seoType: "article",
    jsonLdExtra: jsonLdArticle({
      title,
      description: excerpt,
      url: `${SITE_URL}/${canonicalPath}`,
      datePublished: todayISO(),
      image: coverFullUrl,
    }),
    body: `<main>
  <section class="hero">
    <div class="container">
      <span class="eyebrow">News &amp; Knowledge</span>
      <h1>${esc(title)}</h1>
      <p class="lead">${formatDisplayDate(todayISO())}</p>
    </div>
  </section>
  <section class="section">
    <div class="container">
      <article class="card article-content">${bodyHtml}
        <p class="contact-form-note" style="margin-top:20px">Tags: ${esc(keywords)}</p>
      </article>
    </div>
  </section>
</main>`,
  });

  return { filename, title, excerpt, keywords, html, slug, keyword, coverImg };
}

function prependNewsIndex(entry) {
  let list = [];
  if (fs.existsSync(INDEX_PATH)) {
    list = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));
  }
  const href = `/articles/${entry.filename}`;
  if (list.some((a) => a.filename === entry.filename)) {
    return false;
  }
  list.unshift({
    title: entry.title,
    date: formatDisplayDate(todayISO()),
    filename: entry.filename,
    excerpt: entry.excerpt,
    img: entry.coverImg,
  });
  fs.writeFileSync(INDEX_PATH, JSON.stringify(list, null, 2), "utf8");

  const newsEnPath = path.join(ROOT, "data", "news-en.json");
  let newsItems = [];
  if (fs.existsSync(newsEnPath)) {
    newsItems = JSON.parse(fs.readFileSync(newsEnPath, "utf8"));
  }
  newsItems.unshift({
    date: formatDisplayDate(todayISO()),
    href,
    title: entry.title,
    excerpt: entry.excerpt,
    img: entry.coverImg,
  });
  fs.writeFileSync(newsEnPath, JSON.stringify(newsItems, null, 2), "utf8");
  return true;
}

function appendLog(entry) {
  fs.mkdirSync(path.dirname(LOG_PATH), { recursive: true });
  fs.appendFileSync(
    LOG_PATH,
    JSON.stringify({ at: new Date().toISOString(), action: "daily_article", ...entry }) + "\n",
    "utf8"
  );
}

const topic = pickTopic();
const article = await buildArticle(topic);
fs.mkdirSync(ARTICLES_DIR, { recursive: true });
const outPath = path.join(ARTICLES_DIR, article.filename);

if (fs.existsSync(outPath)) {
  console.log("Article already exists for today topic:", article.filename);
  process.exit(0);
}

fs.writeFileSync(outPath, article.html, "utf8");
prependNewsIndex(article);
appendLog({
  filename: article.filename,
  keyword: article.keyword,
  title: article.title,
  coverImg: article.coverImg,
});
console.log("Generated:", article.filename, "| keyword:", article.keyword, "| cover:", article.coverImg);
