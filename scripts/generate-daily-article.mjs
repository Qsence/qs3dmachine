#!/usr/bin/env node
/**
 * Generate one SEO-optimized news article per day (template-based).
 * Usage: node scripts/generate-daily-article.mjs [--date YYYY-MM-DD]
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

function parseArticleDate() {
  const idx = process.argv.indexOf("--date");
  if (idx >= 0 && process.argv[idx + 1]) return process.argv[idx + 1];
  return new Date().toISOString().slice(0, 10);
}

const ARTICLE_DATE = parseArticleDate();

function todayISO() {
  return ARTICLE_DATE;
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
  const dayIndex =
    Math.floor(new Date(`${ARTICLE_DATE}T12:00:00Z`).getTime() / 86400000) % topics.length;
  return topics[dayIndex] || topics[0];
}

function dateFromFilename(filename) {
  const m = filename.match(/(\d{8})\.html$/);
  return m ? m[1] : "00000000";
}

function sortNewsList(list) {
  return list.sort((a, b) => dateFromFilename(b.filename).localeCompare(dateFromFilename(a.filename)));
}

async function buildArticle(topic) {
  const keyword = topic.keyword;
  const related = (topic.related || []).slice(0, 4);
  const title = `${keyword.charAt(0).toUpperCase() + keyword.slice(1)}: Industrial Buyer Guide (2026)`;
  const slug = slugify(keyword) + "-buyer-guide-" + todayISO().replace(/-/g, "");
  const filename = `${slug}.html`;
  const excerpt = `Planning a ${keyword} investment? This guide covers capacity, process modules, utilities, quality control, and integration with QS3Dmachine industrial 3D printing platforms.`;
  const keywords = articleSeoFromTitle(title, excerpt);
  const coverImg = await generateArticleImage({ keyword, slug, title });
  const coverFullUrl = `${SITE_URL}${coverImg}`;

  const bodyHtml = `
          <figure class="article-hero-image">
            <img src="${coverImg}" width="960" height="540" alt="${esc(title)}" loading="eager" decoding="async" />
          </figure>
          <p><strong>${esc(keyword)}</strong> is a core topic for factories, print farms, and material compounders scaling additive production. Equipment choice affects part cost, uptime, and whether you can certify materials in-house.</p>

          <h2>1. Define output and material scope</h2>
          <p>Start with target throughput (kg/h or build volume), polymers or feedstock grades, and shift pattern. Compare standalone cells vs integrated lines — often paired with <a href="/Industrial-3D-Printers/index.html">industrial 3D printers</a>, <a href="/Filament-Extruder/index.html">filament extrusion</a>, or <a href="/Printing-Materials/index.html">printing materials</a>.</p>
          <ul>
            <li><strong>Process window</strong> — temperature, moisture, and diameter or layer requirements.</li>
            <li><strong>Utilities</strong> — power, chilled water, compressed air, and floor loading.</li>
            <li><strong>Quality metrics</strong> — gauge repeatability, ovality, or print tolerance needed for your market.</li>
          </ul>

          <h2>2. Compare total cost, not sticker price</h2>
          <p>Include installation, spare parts, energy, and downtime. Related topics buyers also research: ${related.map((r) => esc(r)).join(", ")}.</p>

          <h2>3. Request factory verification before PO</h2>
          <p>Ask for video or on-site trial with your material, regional references, and clear warranty terms. QS3Dmachine supports configuration and export documentation from Foshan.</p>

          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/contact.html">Get a Quote</a>
            <a class="btn" href="/products.html">Browse Products</a>
          </div>`;

  const canonicalPath = `articles/${filename}`;
  const meta = resolveSeoMeta({
    pageKey: "article",
    lang: "en",
    title: `${title} | QS3Dmachine`,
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
  fs.writeFileSync(INDEX_PATH, JSON.stringify(sortNewsList(list), null, 2), "utf8");

  const newsEnPath = path.join(ROOT, "data", "news-en.json");
  let newsItems = [];
  if (fs.existsSync(newsEnPath)) {
    newsItems = JSON.parse(fs.readFileSync(newsEnPath, "utf8"));
  }
  const hrefFromFilename = (filename) => `/articles/${filename}`;
  if (!newsItems.some((item) => item.href === href)) {
    newsItems.unshift({
      date: formatDisplayDate(todayISO()),
      href,
      title: entry.title,
      excerpt: entry.excerpt,
      img: entry.coverImg,
    });
  }
  newsItems = sortNewsList(
    newsItems.map((item) => ({
      ...item,
      filename: item.href?.split("/").pop() || "",
    }))
  ).map(({ filename, ...item }) => item);
  fs.writeFileSync(newsEnPath, JSON.stringify(newsItems, null, 2), "utf8");
  return true;
}

function appendLog(entry) {
  fs.mkdirSync(path.dirname(LOG_PATH), { recursive: true });
  fs.appendFileSync(
    LOG_PATH,
    JSON.stringify({ at: `${ARTICLE_DATE}T12:00:00.000Z`, action: "daily_article", ...entry }) + "\n",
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
