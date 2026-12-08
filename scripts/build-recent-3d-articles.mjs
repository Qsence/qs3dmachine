#!/usr/bin/env node
/**
 * Refresh recent news: furniture (proper long-form) + medical devices article.
 * Uses QS brand logo assets already on disk for covers when needed.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE_URL, articleSeoFromTitle, jsonLdArticle, resolveSeoMeta } from "../seo.mjs";
import { esc, pageShell } from "../layout.mjs";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const ARTICLES_DIR = path.join(ROOT, "articles");
const GEN_DIR = path.join(ROOT, "assets", "articles", "generated");
const INDEX_PATH = path.join(ARTICLES_DIR, "index.json");

function ensureCover(srcRel, destName) {
  fs.mkdirSync(GEN_DIR, { recursive: true });
  const dest = path.join(GEN_DIR, destName);
  const src = path.join(ROOT, srcRel.replace(/^\//, ""));
  if (fs.existsSync(src)) fs.copyFileSync(src, dest);
  return `/assets/articles/generated/${destName}`;
}

function writeArticle({ filename, isoDate, displayDate, title, excerpt, cover, bodyHtml }) {
  const keywords = articleSeoFromTitle(title, excerpt);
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
      datePublished: isoDate,
      image: `${SITE_URL}${cover}`,
    }),
    body: `<main>
  <section class="hero">
    <div class="container">
      <span class="eyebrow">News &amp; Knowledge</span>
      <h1>${esc(title)}</h1>
      <p class="lead">${displayDate}</p>
    </div>
  </section>
  <section class="section">
    <div class="container">
      <article class="card article-content">
          <figure class="article-hero-image">
            <img src="${cover}" width="960" height="540" alt="${esc(title)}" loading="eager" decoding="async" />
          </figure>
          ${bodyHtml}
        <p class="contact-form-note" style="margin-top:20px">Tags: ${esc(keywords)}</p>
      </article>
    </div>
  </section>
</main>`,
  });
  fs.mkdirSync(ARTICLES_DIR, { recursive: true });
  fs.writeFileSync(path.join(ARTICLES_DIR, filename), html, "utf8");
  return { title, date: displayDate, filename, excerpt, img: cover };
}

const furnitureCover = ensureCover(
  "/assets/product-photos/c16-enclosure.webp",
  "3d-printed-furniture-buyer-guide-20261102.webp"
);
const medicalCover = ensureCover(
  "/assets/product-photos/c6-enclosure.webp",
  "medical-device-3d-printing-guide-20261101.webp"
);

const furniture = writeArticle({
  filename: "3d-printed-furniture-buyer-guide-20261102.html",
  isoDate: "2026-11-01",
  displayDate: "01 Nov, 2026",
  title: "3D Printed Furniture Production: Choosing FDM, FGF or LSAM for Seating & Interiors",
  excerpt:
    "A practical guide for furniture brands and interior studios — when enclosed FDM is enough, when pellet FGF cuts cost, and when C40 LSAM or robot cells unlock meter-scale seating and fixtures.",
  cover: furnitureCover,
  bodyHtml: `
          <p><strong>3D printed furniture</strong> is moving from showroom one-offs to short-run production. Brands want parametric chairs, lighting shells, and retail fixtures without steel molds — while controlling polymer cost and finish. QS3Dmachine platforms cover that range from enclosed FDM cells to pellet FGF and meter-scale LSAM.</p>

          <h2>1. Match the part size to the platform</h2>
          <ul>
            <li><strong>Connectors, brackets, lighting housings</strong> — enclosed <a href="/C6-Series/index.html">C6</a> / <a href="/C9-Series/index.html">C9</a> FDM for detail and engineering plastics.</li>
            <li><strong>Seat shells, stools, acoustic panels</strong> — <a href="/Industrial-3D-Printers/index.html">FGF pellet printers</a> (C9–C16) for lower €/kg and larger fills.</li>
            <li><strong>Benches, outdoor pieces, architectural furniture</strong> — <a href="/Large-Format-LSAM/index.html">C40 LSAM</a> or <a href="/Robot-Series/index.html">robot cells</a> for &gt;1–2&nbsp;m envelopes.</li>
          </ul>

          <h2>2. Materials that furniture buyers ask for</h2>
          <p>Indoor furniture often starts with PETG, ABS/ASA, or recycled PLA compounds. Outdoor pieces need UV-stable ASA or filled grades. FGF lets you print directly from pellets — useful when a design burns through kilograms of polymer per unit. Pair production with a <a href="/Filament-Extruder/index.html">local filament line</a> if you also run FDM fleets for fine parts.</p>

          <h2>3. Finish and assembly workflow</h2>
          <ol>
            <li>Print structural core (FGF/LSAM) or precision parts (FDM).</li>
            <li>CNC or sand critical faces where customers touch or see.</li>
            <li>Assemble with metal inserts, wood, or upholstery as needed.</li>
            <li>Validate load / seating standards for your market before launch.</li>
          </ol>

          <h2>4. Cost levers before you buy equipment</h2>
          <table class="article-spec-table">
            <thead><tr><th>Lever</th><th>Why it matters</th></tr></thead>
            <tbody>
              <tr><td>Pellet vs filament</td><td>Large shells often win on FGF material cost</td></tr>
              <tr><td>Build volume</td><td>Avoid splitting a chair into too many glue joints</td></tr>
              <tr><td>Cycle time</td><td>Showroom runs vs wholesale batches need different cells</td></tr>
              <tr><td>Labor</td><td>Plan finishing time — print is rarely the whole job</td></tr>
            </tbody>
          </table>

          <h2>5. Next steps with QS3Dmachine</h2>
          <p>Send a sample CAD envelope and target polymer. We can recommend FDM vs FGF vs LSAM and, if needed, a captive <a href="/articles/local-filament-factory-extrusion-line-20261029.html">filament plant</a> for brand-controlled spools.</p>

          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/contact.html">Request a furniture cell quote</a>
            <a class="btn" href="/articles/industrial-3d-furniture-medical-sculpture-20261030.html">Platform selection guide</a>
          </div>`,
});

const medical = writeArticle({
  filename: "medical-device-3d-printing-guide-20261101.html",
  isoDate: "2026-11-01",
  displayDate: "01 Nov, 2026",
  title: "Medical Device & Anatomical Model 3D Printing: Enclosed FDM Setup Guide",
  excerpt:
    "How clinics, device developers, and training labs specify enclosed industrial FDM for anatomical models, jigs, and custom interfaces — with notes on materials, chamber control, and traceable filament batches.",
  cover: medicalCover,
  bodyHtml: `
          <p>Medical and dental teams increasingly run <strong>enclosed industrial FDM</strong> beside CNC and molding. Typical jobs: surgical planning models, assembly jigs, trial housings, and ergonomic interfaces. Regulatory pathways vary by country — this guide focuses on equipment and process choices that keep geometry stable and batches traceable.</p>

          <h2>1. What enclosed FDM is good at</h2>
          <ul>
            <li><strong>Anatomical models</strong> from CT/MRI-derived STL for education and planning.</li>
            <li><strong>Jigs &amp; fixtures</strong> for device assembly or lab workflows.</li>
            <li><strong>Custom interfaces</strong> — grips, trial orthotics shapes (confirm local compliance).</li>
          </ul>
          <p>QS3Dmachine <a href="/C6-Series/index.html">C6</a> / <a href="/C9-Series/index.html">C9</a> enclosed platforms help with chamber temperature and engineering filaments (ABS, ASA, PC). See the broader application overview: <a href="/articles/industrial-3d-furniture-medical-sculpture-20261030.html">furniture, medical &amp; sculpture</a>.</p>

          <h2>2. Materials and moisture control</h2>
          <p>Medical-adjacent printing fails more often from wet filament than from printer kinematics. Dry PETG/ABS/PC before print; store spools sealed. Labs that need controlled colors or filled grades often add a small <a href="/products/filament-extrusion-line-kbl45-28.html">KBL extrusion line</a> so every lot is labeled and printable on the same FDM fleet.</p>

          <h2>3. Quality checklist for model shops</h2>
          <ol>
            <li>Lock layer height / wall settings per model class (bone vs soft-tissue mock).</li>
            <li>Record filament lot on the traveler with the patient or SKU ID.</li>
            <li>Verify critical dimensions with calipers or scan-to-CAD after first article.</li>
            <li>Separate “training only” prints from any clinical-use pathway clearly.</li>
          </ol>

          <h2>4. When FGF or LSAM enters the picture</h2>
          <p>Large training phantoms or fixture bases may shift to <a href="/Industrial-3D-Printers/index.html">FGF</a> for volume. Meter-scale displays stay on <a href="/Large-Format-LSAM/index.html">LSAM</a>. Most anatomical and device housings remain enclosed FDM.</p>

          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/contact.html">Talk to applications engineering</a>
            <a class="btn" href="/products.html">Browse enclosed printers</a>
          </div>`,
});

const keep = [
  {
    title: "Industrial 3D Printing for Furniture, Medical Devices & Large Sculpture: Platform Selection Guide",
    date: "30 Oct, 2026",
    filename: "industrial-3d-furniture-medical-sculpture-20261030.html",
    excerpt:
      "How enclosed FDM, pellet FGF, and LSAM gantry systems support furniture makers, medical device developers, and sculpture studios — from custom seating to anatomical models and meter-scale art.",
    img: "/assets/articles/generated/industrial-3d-furniture-medical-sculpture-20261030.webp",
  },
  {
    title: "How to Build a Local 3D Filament Factory with a KBL Extrusion Line",
    date: "29 Oct, 2026",
    filename: "local-filament-factory-extrusion-line-20261029.html",
    excerpt:
      "A practical roadmap for distributors, print farms, and regional brands to set up on-site PLA/ABS/PETG filament production — equipment layout, utilities, quality control, and go-to-market steps.",
    img: "/assets/articles/generated/local-filament-factory-extrusion-line-20261029.webp",
  },
  {
    title:
      "3D Filament Extrusion Line (KBL45/28): Buyer Guide for Production-Scale PLA, ABS & Engineering Materials",
    date: "21 Oct, 2026",
    filename: "filament-extrusion-line-kbl-buyer-guide-20261021.html",
    excerpt:
      "Planning a 3D printing filament factory? This guide explains KBL45/28 line modules, 20–30 kg/h output, diameter control, materials, utilities, and how the line pairs with industrial FDM printers.",
    img: "/assets/articles/generated/filament-extrusion-line-kbl-buyer-guide-20261021.webp",
  },
  {
    title: "Industrial 3D Printing: FDM vs FGF vs LSAM — Platform Guide",
    date: "13 Oct, 2026",
    filename: "industrial-3d-printing-overview.html",
    excerpt:
      "How to choose between enclosed FDM, pellet FGF, and large-format LSAM systems for aerospace, automotive, medical, furniture, and sculpture projects.",
    img: "/assets/product-visuals/home-banner.jpg",
  },
];

// Furniture first (newest), then medical same day, then older keepers
const index = [furniture, medical, ...keep];
fs.writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2) + "\n", "utf8");
console.log("Updated recent articles:");
for (const a of index.slice(0, 2)) console.log(" -", a.filename);
