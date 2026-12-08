#!/usr/bin/env node
/**
 * Catch-up daily SEO articles: 2026-11-19 and 2026-11-20
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE_URL, articleSeoFromTitle, jsonLdArticle, resolveSeoMeta } from "../seo.mjs";
import { esc, pageShell } from "../layout.mjs";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const ARTICLES_DIR = path.join(ROOT, "articles");
const INDEX_PATH = path.join(ARTICLES_DIR, "index.json");
const LAST_RUN = path.join(ROOT, "data", "daily_seo_last_run.txt");

const ARTICLES = [
  {
    iso: "2026-11-19",
    display: "19 Nov, 2026",
    slug: "enclosed-fdm-furniture-batch-guide-20261119",
    title: "Enclosed FDM for Furniture Short Runs: Batch Recipes, Chamber Control & When to Add FGF",
    excerpt:
      "How interior studios and furniture brands run small batches on enclosed industrial FDM — chamber settings for ABS/ASA, nesting for seats and brackets, and the trigger points to add pellet FGF for bulky shells.",
    body: `
          <p>Not every furniture job needs meter-scale FGF on day one. Many studios win with <strong>enclosed industrial FDM</strong> for short runs of brackets, connectors, armrest inserts, and appearance samples — then add pellet FGF only when shell mass makes filament €/kg painful.</p>
          <h2>1. What belongs on enclosed FDM</h2>
          <ul>
            <li>Hardware interfaces, clips, and jigged assembly aids</li>
            <li>Visible hand-board panels where layer lines will be finished</li>
            <li>Small seating components that fit C6–C12 envelopes</li>
            <li>Color or texture trials before locking a FGF recipe</li>
          </ul>
          <p>Platform picker: <a href="/articles/choose-c6-c9-c12-c16-series-guide-20261114.html">C6–C16 series guide</a>. Broader furniture context: <a href="/articles/3d-printed-furniture-buyer-guide-20261102.html">furniture buyer guide</a>.</p>
          <h2>2. Chamber and material recipes that stick</h2>
          <ol>
            <li><strong>ABS / ASA</strong> — keep an actively heated enclosure; draft kills corner bond</li>
            <li><strong>PC / engineering blends</strong> — confirm HT-class chamber before promising glass-filled looks</li>
            <li><strong>Dry filament</strong> — same discipline as pellets; wet stock ruins gloss and strength</li>
            <li><strong>Nest by wall thickness</strong> — batch similar sections so chamber time stays predictable</li>
          </ol>
          <h2>3. When to add FGF on the same floor</h2>
          <p>Move bulky shells, seat bases, and large interior fixtures to <strong>pellet FGF</strong> once monthly polymer kg climbs or filament spool changes dominate labor. Hybrid layouts are covered in <a href="/articles/hybrid-fdm-fgf-production-cell-20261115.html">hybrid FDM + FGF cells</a>.</p>
          <h2>4. Next step</h2>
          <p><a href="/contact.html">Send your part envelope and monthly count</a> — we recommend FDM-only vs hybrid and return a QS-branded quote pack.</p>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/contact.html">Plan a furniture cell</a>
            <a class="btn" href="/C9-Series/index.html">View C9 series</a>
          </div>`,
  },
  {
    iso: "2026-11-20",
    display: "20 Nov, 2026",
    slug: "c40-lsam-tooling-roi-guide-20261120",
    title: "C40 LSAM Tooling ROI: When Meter-Scale Pellet Printing Beats CNC Blank Machining",
    excerpt:
      "A practical ROI frame for composite tooling and large polymer molds — deposition rate, material cost, near-net shape vs full CNC, and when a C40 LSAM gantry with P36/P45/P55 heads pays back.",
    body: `
          <p><strong>C40-class LSAM</strong> wins when the blank is the cost — large molds, fixtures, and composite tools that burn weeks of CNC stock removal. Pellet deposition builds near-net shapes; machining finishes critical surfaces only.</p>
          <h2>1. Cost stack to model</h2>
          <ul>
            <li><strong>Polymer €/kg</strong> — pellets undercut filament and often undercut oversized CNC billets</li>
            <li><strong>Deposition hours</strong> — P36 / P45 / P55 head class vs target wall thickness</li>
            <li><strong>Finish machining</strong> — only datum faces, seals, and mating features</li>
            <li><strong>Changeover</strong> — reprint a revised tool without waiting on a new billet</li>
          </ul>
          <p>Head matching: <a href="/articles/pellet-print-head-selection-guide-20261117.html">pellet print head guide</a>. Robot alternative: <a href="/articles/robot-additive-cell-buyer-guide-20261104.html">robot additive cells</a>.</p>
          <h2>2. Jobs that usually clear ROI</h2>
          <ol>
            <li>Automotive / aerospace layup tools with large envelope and moderate surface class</li>
            <li>Foundry patterns and large jigs where weight and lead time matter</li>
            <li>Architectural molds and sculpture masters that iterate often</li>
          </ol>
          <h2>3. Jobs that stay on CNC or smaller cells</h2>
          <ul>
            <li>Tight-tolerance steel tools with heavy thermal cycles</li>
            <li>Parts that fit enclosed C12/C16 FGF without gantry overhead</li>
            <li>One-off tiny inserts better printed on FDM</li>
          </ul>
          <h2>4. Site checklist</h2>
          <p>Power, floor loading, dryer capacity for high kg/h, and crane access for finished tools. Import/FAT notes: <a href="/articles/china-industrial-3d-printer-import-checklist-20261118.html">China import checklist</a>.</p>
          <p><a href="/contact.html">Share your tool envelope and annual tool count</a> for a C40 vs robot vs C16 comparison pack.</p>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/Large-Format-LSAM/index.html">View C40 LSAM</a>
            <a class="btn" href="/contact.html">Request ROI review</a>
          </div>`,
  },
];

function writeArticle(a) {
  const filename = `${a.slug}.html`;
  const cover = `/assets/articles/generated/${a.slug}.webp`;
  if (!fs.existsSync(path.join(ROOT, cover.replace(/^\//, "")))) {
    throw new Error(`Missing cover ${cover}`);
  }

  const bodyHtml = `
          <figure class="article-hero-image">
            <img src="${cover}" width="960" height="540" alt="${esc(a.title)}" loading="eager" decoding="async" />
          </figure>${a.body}`;

  const keywords = articleSeoFromTitle(a.title, a.excerpt);
  const canonicalPath = `articles/${filename}`;
  const meta = resolveSeoMeta({
    pageKey: "article",
    lang: "en",
    title: `${a.title} | QS3Dmachine`,
    description: a.excerpt,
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
    ogImage: cover,
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "News", url: "/news.html" },
      { name: a.title, url: `/${canonicalPath}` },
    ],
    jsonLdExtra: jsonLdArticle({
      title: a.title,
      description: a.excerpt,
      url: `${SITE_URL}/${canonicalPath}`,
      datePublished: a.iso,
      image: cover,
    }),
    body: `<main>
  <section class="hero">
    <div class="container">
      <span class="eyebrow">News &amp; Knowledge</span>
      <h1>${esc(a.title)}</h1>
      <p class="lead">${a.display}</p>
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

  fs.mkdirSync(ARTICLES_DIR, { recursive: true });
  fs.writeFileSync(path.join(ARTICLES_DIR, filename), html, "utf8");
  return {
    title: a.title,
    date: a.display,
    filename,
    excerpt: a.excerpt,
    img: cover,
  };
}

const entries = ARTICLES.map(writeArticle);
let index = fs.existsSync(INDEX_PATH) ? JSON.parse(fs.readFileSync(INDEX_PATH, "utf8")) : [];
const filenames = new Set(entries.map((e) => e.filename));
index = index.filter((a) => !filenames.has(a.filename));
index = [...entries.slice().reverse(), ...index];
fs.writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2) + "\n", "utf8");
fs.writeFileSync(LAST_RUN, "2026-11-20\n", "utf8");
console.log("Wrote:", entries.map((e) => e.filename).join(", "));
console.log("Index top:", index[0].filename);
