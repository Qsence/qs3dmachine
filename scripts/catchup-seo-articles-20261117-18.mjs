#!/usr/bin/env node
/**
 * Catch-up daily SEO articles: 2026-11-17 and 2026-11-18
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
    iso: "2026-11-17",
    display: "17 Nov, 2026",
    slug: "pellet-print-head-selection-guide-20261117",
    title: "Pellet Print Head Selection: P18/P20, P26/P36 & P45/P55 for FGF, Robot and LSAM",
    excerpt:
      "Match QS pellet extruder class to your cell — compact C6/C9 FGF, mid-size robot additive, or high-throughput C40 LSAM — with a practical checklist for kg/h, heat zones, and material window.",
    body: `
          <p>Pellet FGF only scales when the <strong>print head</strong> matches the machine and the job. Undersize the extruder and you leave deposition rate on the table; oversize it and you fight start/stop quality on fine features. This guide maps QS <strong>P18/P20 → P26/P36 → P45/P55</strong> classes to enclosed FGF, robot cells, and C40 LSAM.</p>
          <h2>1. Three throughput classes</h2>
          <ul>
            <li><strong>P18 / P20</strong> — compact cells and lighter end-effectors; typical output on the order of ~12–20 kg/h class (material dependent)</li>
            <li><strong>P26 / P36</strong> — mid-size robot and LSAM fills where reach and duty cycle both matter</li>
            <li><strong>P45 / P55</strong> — high-throughput LSAM and large furniture / tooling shells</li>
          </ul>
          <p>All heads target <strong>1–5 mm industrial pellets</strong>. Pair with a dryer sized to daily kg — see also <a href="/articles/fgf-pellet-material-line-market-20261116.html">pellet feedstock production</a>.</p>
          <h2>2. Match head to platform</h2>
          <ol>
            <li><strong>Enclosed C6–C12 FGF</strong> — start with P18–P36 class depending on part mass and chamber time</li>
            <li><strong>Robot additive cells</strong> — prioritize mass and cable routing; mid-class heads keep the arm agile</li>
            <li><strong>C40 LSAM gantry</strong> — P36 / P45 / P55 options for meter-scale composite tooling and bulk polymer</li>
          </ol>
          <h2>3. Spec checklist before PO</h2>
          <ul>
            <li>Target kg per part and parts per shift</li>
            <li>Polymer family (ABS/ASA/PC/PA… vs filled/ceramic recipes)</li>
            <li>Max melt / heat-zone needs for your grade</li>
            <li>Auto feed path — QS supports suction options without a dedicated shop compressor on many cells</li>
            <li>Spare screws/nozzles and changeover time between recipes</li>
          </ul>
          <h2>4. Next step</h2>
          <p>Browse <a href="/Pellet-Print-Heads/index.html">pellet print heads</a> or <a href="/contact.html">send your part list</a> for a matched head + platform quote (QS-branded pack, no third-party PDFs).</p>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/Pellet-Print-Heads/index.html">View pellet heads</a>
            <a class="btn" href="/contact.html">Get a configuration</a>
          </div>`,
  },
  {
    iso: "2026-11-18",
    display: "18 Nov, 2026",
    slug: "china-industrial-3d-printer-import-checklist-20261118",
    title: "Importing an Industrial 3D Printer from China: Buyer Checklist for FDM, FGF & LSAM",
    excerpt:
      "A practical export-buyer checklist — factory acceptance, packing, voltage, documentation, install utilities, and spare-parts planning when sourcing enclosed FDM/FGF or LSAM platforms from a Foshan source factory.",
    body: `
          <p>Buying an <strong>industrial 3D printer from China</strong> is less about the brochure and more about the handoff: FAT video, crate plan, voltage, and who shows up for install. Use this checklist when sourcing QS enclosed FDM/FGF, pellet heads, robot cells, or C40 LSAM.</p>
          <h2>1. Lock the configuration before deposit</h2>
          <ul>
            <li>Series and envelope (C6–C16, robot, or C40) — see <a href="/articles/choose-c6-c9-c12-c16-series-guide-20261114.html">series picker</a></li>
            <li>FDM vs FGF (or hybrid cell) and pellet head class if FGF</li>
            <li>Chamber / high-temp options for ABS, ASA, PC, PA and beyond</li>
            <li>Voltage / frequency for your plant (confirm 3-phase needs in writing)</li>
            <li>Language of HMI, manuals, and remote support hours</li>
          </ul>
          <h2>2. Factory acceptance (FAT)</h2>
          <ol>
            <li>Print your sample geometry or a agreed witness part on video / live call</li>
            <li>Confirm dryer + auto-feed behavior with your pellet or filament grade</li>
            <li>Photograph nameplates, serials, and packing list before sealing crates</li>
          </ol>
          <h2>3. Shipping &amp; site readiness</h2>
          <ul>
            <li>Crate dimensions, gross weight, and forklift / crane access at destination</li>
            <li>Floor loading, power drop, and dryer placement before the truck arrives</li>
            <li>Spare nozzles, heaters, belts, and first-year wear parts in the same shipment</li>
            <li>Commercial invoice, packing list, and CO / other docs your broker needs</li>
          </ul>
          <h2>4. After arrival</h2>
          <p>Plan commissioning days, operator training, and a short production recipe log (moisture, temps, speeds). QS source-factory support is based in Foshan — keep WhatsApp/phone contacts on the install sheet.</p>
          <p><a href="/contact.html">Request a quote pack</a> with your voltage, material list, and target part size. We reply with a QS-branded configuration (no third-party PDFs).</p>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/contact.html">Start an import quote</a>
            <a class="btn" href="/Industrial-3D-Printers/index.html">Browse platforms</a>
          </div>`,
  },
];

function writeArticle(a) {
  const filename = `${a.slug}.html`;
  const cover = `/assets/articles/generated/${a.slug}.webp`;
  const coverPath = path.join(ROOT, cover.replace(/^\//, ""));
  if (!fs.existsSync(coverPath)) throw new Error(`Missing cover ${cover}`);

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
// Newest first: Nov 18 then Nov 17
index = [...entries.slice().reverse(), ...index];
fs.writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2) + "\n", "utf8");
fs.writeFileSync(LAST_RUN, "2026-11-18\n", "utf8");

// Keep build-today-article pointing at latest day for daily-seo-ops
const todaySrc = path.join(ROOT, "scripts", "build-today-article.mjs");
console.log("Wrote:", entries.map((e) => e.filename).join(", "));
console.log("Index top:", index[0].filename);
console.log("last_run → 2026-11-18");
console.log("(build-today-article.mjs left unchanged; catchup owns 17–18)");
