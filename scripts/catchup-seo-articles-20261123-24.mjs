#!/usr/bin/env node
/**
 * Catch-up daily SEO articles: 2026-11-23 and 2026-11-24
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
    iso: "2026-11-23",
    display: "23 Nov, 2026",
    slug: "filament-line-qc-acceptance-20261123",
    title: "Filament Line QC & SAT Acceptance: Hitting 1.75 mm ±0.02 mm on Engineering Spools",
    excerpt:
      "A buyer and plant checklist for high-precision 1.75 mm filament lines — laser gauge closed-loop, ovality, 8-hour SAT runs, PA-CF trial lots, and vacuum packing before you sign the commissioning sheet.",
    body: `
          <p>Buying or commissioning a <strong>3D filament extrusion line</strong> is not finished when the first spool looks round. Export RFQs increasingly lock acceptance to geometry, continuous run time, and bubble-free sections — especially on PA-CF and other engineering grades.</p>
          <p>Equipment context: <a href="/articles/filament-consumable-factory-equipment-20261121.html">filament factory equipment list</a> · Phase 2 pellets: <a href="/articles/filament-factory-compounding-phase2-20261122.html">compounding upgrade</a>.</p>

          <h2>1. Geometry targets that usually appear in RFQs</h2>
          <ul>
            <li><strong>Diameter</strong> — 1.75 mm ±0.02 mm over the full commercial spool length</li>
            <li><strong>Ovality</strong> — ≤0.02 mm (hot bath + cold bath discipline matters here)</li>
            <li><strong>Internal quality</strong> — no visible bubbles or voids in cross-section on nylon / PC lots</li>
          </ul>

          <h2>2. Process loop that makes those numbers stick</h2>
          <ol>
            <li>Deep <strong>dehumidifying drying</strong> (dew point toward −40 °C class for PA/PC) before the screw</li>
            <li>Hot water tank (~80–90 °C) then cold tank on chilled water</li>
            <li><strong>Dual-axis laser gauge</strong> closed-loop to haul-off speed</li>
            <li>Stable dual-station winding tension (critical for TPU)</li>
            <li><strong>Vacuum packing</strong> + desiccant for humid routes and long storage</li>
          </ol>

          <h2>3. SAT / acceptance ideas that protect both sides</h2>
          <ul>
            <li>Continuous stable run (many RFQs cite ~8 hours) before final sign-off</li>
            <li>Commercial trial mass per line (e.g. ≥50 kg PA6-CF20/30 class) with logged gauge traces</li>
            <li>Photograph serials, packing list, and spare laser windows / screen packs before crate seal</li>
          </ul>

          <h2>4. Next step</h2>
          <p><a href="/contact.html">Share your polymers and target tolerance</a> — we align a <a href="/Filament-Extruder/index.html">KBL-class line</a> + dryer/QC pack and send a QS-branded quote (no third-party PDFs).</p>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/Filament-Extruder/index.html">View filament lines</a>
            <a class="btn" href="/contact.html">Request SAT checklist</a>
          </div>`,
  },
  {
    iso: "2026-11-24",
    display: "24 Nov, 2026",
    slug: "shared-utilities-filament-fgf-shop-20261124",
    title: "Shared Utilities for a Filament Shop + FGF Print Floor: Dryer, Chiller, Tower & Air",
    excerpt:
      "How to size one utility backbone for filament extrusion and pellet FGF printing — dehumidifying dryers, chillers, cooling towers, and compressors — without double-buying plant gear.",
    body: `
          <p>Factories that both <strong>make filament</strong> and <strong>print on FGF</strong> often waste capex on duplicate dryers and chillers. One shared utility spine usually wins — if you size peaks for extrusion tanks and print cells together.</p>
          <p>Related: <a href="/articles/hybrid-fdm-fgf-production-cell-20261115.html">hybrid FDM + FGF cells</a> · <a href="/articles/filament-consumable-factory-equipment-20261121.html">filament workshop equipment</a>.</p>

          <h2>1. What both floors actually share</h2>
          <ul>
            <li><strong>Dehumidifying dryer air</strong> — PA/PC filament pellets and FGF hoppers hate moisture equally</li>
            <li><strong>Chilled water + cooling tower</strong> — cold baths on the line; some print auxiliaries and enclosure heat rejection</li>
            <li><strong>Compressed air</strong> — vacuum loaders, pneumatics, screen changers, maintenance tools (FGF cells may still offer compressor-free suction options on the printer side)</li>
            <li><strong>Power distribution</strong> — 3-phase 380 V class planning for extruders, dryers, chillers, and enclosed printers</li>
          </ul>

          <h2>2. Sizing rules of thumb</h2>
          <ol>
            <li>Sum simultaneous extruder + cold-tank heat load, then add dryer regeneration and compressor — do not use “average day” only</li>
            <li>Dryer hopper volume for filament lines (150–200 L class per busy line) plus FGF day-bins</li>
            <li>Keep fiber compounding dust zone separate from winding and print QC</li>
            <li>Leave floor load and crane paths for C12/C16 or LSAM if print volume grows</li>
          </ol>

          <h2>3. Layout sketch</h2>
          <p>Utilities on an outside wall → dryer mezzanine → filament extrusion hall → sealed pack room; FGF / FDM cells in a cleaner bay with short pellet hose runs. Shared spare heaters, belts, and FRL kits cut downtime.</p>

          <h2>4. Next step</h2>
          <p><a href="/contact.html">Send hall size, line count, and printer list</a> — we propose one utility BOM plus matched <a href="/Filament-Extruder/index.html">filament lines</a> and <a href="/Industrial-3D-Printers/index.html">enclosed FGF/FDM platforms</a>.</p>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/contact.html">Design shared utilities</a>
            <a class="btn" href="/Industrial-3D-Printers/index.html">View printers</a>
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
fs.writeFileSync(LAST_RUN, "2026-11-24\n", "utf8");
console.log("Wrote:", entries.map((e) => e.filename).join(", "));
console.log("Index top:", index[0].filename);
