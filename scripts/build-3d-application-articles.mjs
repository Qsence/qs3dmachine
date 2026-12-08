#!/usr/bin/env node
/**
 * Build recent QS3Dmachine news articles:
 * 1) Industrial 3D applications — furniture, medical devices, sculpture
 * 2) Local filament factory with KBL extrusion line
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE_URL, articleSeoFromTitle, jsonLdArticle, resolveSeoMeta } from "../seo.mjs";
import { esc, pageShell } from "../layout.mjs";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const ARTICLES_DIR = path.join(ROOT, "articles");
const GEN_DIR = path.join(ROOT, "assets", "articles", "generated");

function ensureCover(srcRel, destName) {
  fs.mkdirSync(GEN_DIR, { recursive: true });
  const dest = path.join(GEN_DIR, destName);
  const src = path.join(ROOT, srcRel.replace(/^\//, ""));
  if (!fs.existsSync(dest) && fs.existsSync(src)) {
    fs.copyFileSync(src, dest);
  }
  return `/assets/articles/generated/${destName}`;
}

function writeArticle({
  filename,
  isoDate,
  displayDate,
  title,
  excerpt,
  cover,
  bodyHtml,
}) {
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
  return {
    title,
    date: displayDate,
    filename,
    excerpt,
    img: cover,
  };
}

const appsCover = ensureCover(
  "/assets/product-photos/c40-lsam.webp",
  "industrial-3d-furniture-medical-sculpture-20261030.webp"
);
const factoryCover = ensureCover(
  "/assets/product-photos/extrusion-line-overview.webp",
  "local-filament-factory-extrusion-line-20261029.webp"
);

const appEntry = writeArticle({
  filename: "industrial-3d-furniture-medical-sculpture-20261030.html",
  isoDate: "2026-10-30",
  displayDate: "30 Oct, 2026",
  title:
    "Industrial 3D Printing for Furniture, Medical Devices & Large Sculpture: Platform Selection Guide",
  excerpt:
    "How enclosed FDM, pellet FGF, and LSAM gantry systems support furniture makers, medical device developers, and sculpture studios — from custom seating to anatomical models and meter-scale art.",
  cover: appsCover,
  bodyHtml: `
          <p>Industrial additive manufacturing is no longer limited to aerospace jigs. <strong>Furniture brands, medical device teams, and sculpture studios</strong> now specify enclosed FDM, pellet FGF, and large-format LSAM platforms to cut tooling cost, shorten iteration cycles, and produce one-off or short-run pieces that CNC alone cannot justify.</p>

          <h2>1. Furniture: custom seating, fixtures, and architectural fills</h2>
          <p>Design furniture and interior brands use industrial 3D printing for:</p>
          <ul>
            <li><strong>Parametric seating &amp; lighting</strong> — lattice shells and organic forms that are expensive to mold.</li>
            <li><strong>Showroom fixtures &amp; retail displays</strong> — brand-specific shapes without steel tooling.</li>
            <li><strong>Architectural inserts</strong> — wall panels, acoustic parts, and facade prototypes.</li>
          </ul>
          <p><a href="/Industrial-3D-Printers/index.html">Enclosed FDM / FGF printers</a> (C6–C16 class) suit mid-size furniture components and furniture-grade polymers. For meter-scale chairs, benches, or outdoor sculpture-furniture hybrids, <a href="/Large-Format-LSAM/index.html">C40 LSAM</a> or <a href="/Robot-Series/index.html">robot cells</a> with pellet heads keep material cost down versus spool filament.</p>

          <h2>2. Medical devices: models, jigs, and custom interfaces</h2>
          <p>Medical and dental labs increasingly need:</p>
          <ul>
            <li><strong>Anatomical models</strong> for surgical planning and training (rigid and flexible grades).</li>
            <li><strong>Jigs, guides &amp; fixtures</strong> for assembly or clinical workflows.</li>
            <li><strong>Patient-specific interfaces</strong> — orthotics trials, housings, and ergonomic grips (subject to local regulatory pathways).</li>
          </ul>
          <p>Enclosed, temperature-controlled FDM platforms help with engineering plastics (ABS, ASA, PC) and dimensional stability. Clean-room adjacent shops also value sealed chambers and predictable filament drying — often supported by a captive <a href="/Filament-Extruder/index.html">filament extrusion line</a> for controlled batches.</p>

          <h2>3. Sculpture &amp; cultural projects: from maquette to monument</h2>
          <p>Artists and foundries use additive manufacturing to:</p>
          <ul>
            <li>Print <strong>large maquettes</strong> for client approval before casting.</li>
            <li>Build <strong>lost-pattern shells</strong> or molds for metal/resin casting.</li>
            <li>Deliver <strong>permanent polymer sculptures</strong> for outdoor or indoor install.</li>
          </ul>
          <p>Pellet FGF and LSAM excel when part size exceeds 1–2&nbsp;m and material volume is high. Robot additive cells add milling for surface finish on sculpture skins.</p>

          <h2>4. How to choose FDM vs FGF vs LSAM</h2>
          <table class="article-spec-table">
            <thead><tr><th>Need</th><th>Prefer</th></tr></thead>
            <tbody>
              <tr><td>Fine detail, medical housings, furniture connectors</td><td>Enclosed FDM (C6 / C9 / C12)</td></tr>
              <tr><td>Large furniture shells, high polymer volume, lower cost/kg</td><td>FGF pellet (C9–C16) or LSAM</td></tr>
              <tr><td>Meter-scale sculpture / outdoor pieces</td><td>C40 LSAM or robot + pellet head</td></tr>
              <tr><td>Controlled filament grades for medical/furniture fleets</td><td>KBL filament extrusion + FDM farm</td></tr>
            </tbody>
          </table>
          <p>Read the platform overview: <a href="/articles/industrial-3d-printing-overview.html">FDM vs FGF vs LSAM</a>.</p>

          <h2>5. Project checklist before you buy</h2>
          <ol>
            <li>Define max part envelope, annual polymer tonnage, and finish level (as-printed vs machined).</li>
            <li>Confirm material certifications needed for medical or furniture markets.</li>
            <li>Plan utilities: power, enclosure exhaust, pellet drying, and floor load for gantries.</li>
            <li>Request a trial print with your CAD — not a generic demo part.</li>
          </ol>

          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/contact.html">Discuss your application</a>
            <a class="btn" href="/products.html">Browse 3D platforms</a>
          </div>`,
});

const factoryEntry = writeArticle({
  filename: "local-filament-factory-extrusion-line-20261029.html",
  isoDate: "2026-10-29",
  displayDate: "29 Oct, 2026",
  title:
    "How to Build a Local 3D Filament Factory with a KBL Extrusion Line",
  excerpt:
    "A practical roadmap for distributors, print farms, and regional brands to set up on-site PLA/ABS/PETG filament production — equipment layout, utilities, quality control, and go-to-market steps.",
  cover: factoryCover,
  bodyHtml: `
          <p>Importing every spool raises cost and lead time. More regional players now ask: <strong>can we produce 3D printing filament locally?</strong> A turnkey <a href="/products/filament-extrusion-line-kbl45-28.html">KBL45/28 filament extrusion line</a> (about <strong>20–30&nbsp;kg/h</strong>) is sized for a local factory, university spin-out, or captive supply for an industrial FDM farm.</p>

          <h2>1. Why localize filament production</h2>
          <ul>
            <li><strong>Shorter lead times</strong> — days instead of ocean freight for color or diameter changes.</li>
            <li><strong>Margin control</strong> — buy pellets, sell branded spools to schools, makerspaces, and factories.</li>
            <li><strong>Application-specific grades</strong> — furniture, medical models, or sculpture fleets need consistent diameter and moisture control.</li>
            <li><strong>Industrial synergy</strong> — the same site can run <a href="/Industrial-3D-Printers/index.html">enclosed FDM printers</a> to validate every batch.</li>
          </ul>

          <h2>2. Core equipment for a local plant</h2>
          <p>A complete KBL-class line typically includes:</p>
          <ol>
            <li>Single-screw extruder (Ø45&nbsp;mm / 28:1) with multi-zone heating</li>
            <li>3D filament die (short flow path, mirror-polish)</li>
            <li>Vacuum calibration + stainless cooling tanks</li>
            <li>Online diameter gauge with closed-loop haul-off</li>
            <li>Hot-air dryer / haul-off, horizontal accumulator</li>
            <li>Servo winder for neat 1&nbsp;kg / 5&nbsp;kg / industrial spools</li>
          </ol>
          <p>Browse the category: <a href="/Filament-Extruder/index.html">3D filament extruder</a>. Sister materials store: <a href="https://qs3dprinterfilament.com" target="_blank" rel="noopener">qs3dprinterfilament.com</a>.</p>

          <h2>3. Site, utilities, and staffing</h2>
          <ul>
            <li><strong>Footprint</strong> — allow a straight line for extruder → tanks → gauge → winder, plus pellet store and finished-goods racks.</li>
            <li><strong>Power &amp; water</strong> — heater zones, servo drives, chillers/circulation pumps; clean cooling water.</li>
            <li><strong>Drying</strong> — PETG/ABS need proper pre-dry; humidity control protects spool quality.</li>
            <li><strong>Team</strong> — 1–2 operators per shift after training (startup, purge, diameter tuning, spool change).</li>
          </ul>

          <h2>4. Quality system that buyers trust</h2>
          <p>Local buyers compare you to global brands. Document:</p>
          <ul>
            <li>Diameter &amp; ovality logs per lot (target bands for 1.75&nbsp;mm / 2.85&nbsp;mm)</li>
            <li>Moisture / packaging method (vacuum bag + desiccant)</li>
            <li>Print validation on an enclosed FDM machine (same lot number on spool label)</li>
            <li>MFI / resin certificate from pellet suppliers</li>
          </ul>

          <h2>5. 90-day launch plan</h2>
          <ol>
            <li><strong>Week 1–2</strong> — confirm materials (PLA, PETG, ABS first), power drawing, floor plan.</li>
            <li><strong>Week 3–6</strong> — install line, water loop, exhaust; factory training.</li>
            <li><strong>Week 7–8</strong> — process window trials; lock recipes for two diameters.</li>
            <li><strong>Week 9–12</strong> — soft launch to local schools / print farms; collect feedback; add colors.</li>
          </ol>

          <h2>6. Pair printing + extrusion for a regional hub</h2>
          <p>The strongest local model is a <strong>filament factory + industrial print cell</strong>: sell spools, and offer contract printing for furniture mockups, medical models, or sculpture maquettes. See also our earlier line guide: <a href="/articles/filament-extrusion-line-kbl-buyer-guide-20261021.html">KBL45/28 buyer guide</a>.</p>

          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/contact.html">Plan a local filament plant</a>
            <a class="btn" href="/products/filament-extrusion-line-kbl45-28.html">KBL45/28 specs</a>
          </div>`,
});

const keepOverview = {
  title: "Industrial 3D Printing: FDM vs FGF vs LSAM — Platform Guide",
  date: "13 Oct, 2026",
  filename: "industrial-3d-printing-overview.html",
  excerpt:
    "How to choose between enclosed FDM, pellet FGF, and large-format LSAM systems for aerospace, automotive, medical, furniture, and sculpture projects.",
  img: "/assets/product-visuals/home-banner.jpg",
};

const keepKbl = {
  title:
    "3D Filament Extrusion Line (KBL45/28): Buyer Guide for Production-Scale PLA, ABS & Engineering Materials",
  date: "21 Oct, 2026",
  filename: "filament-extrusion-line-kbl-buyer-guide-20261021.html",
  excerpt:
    "Planning a 3D printing filament factory? This guide explains KBL45/28 line modules, 20–30 kg/h output, diameter control, materials, utilities, and how the line pairs with industrial FDM printers.",
  img: "/assets/articles/generated/filament-extrusion-line-kbl-buyer-guide-20261021.webp",
};

const index = [appEntry, factoryEntry, keepKbl, keepOverview];
fs.writeFileSync(path.join(ARTICLES_DIR, "index.json"), JSON.stringify(index, null, 2) + "\n", "utf8");

for (const stale of [
  "industrial-fdm-printer-buyer-guide-20261031.html",
  "industrial-fdm-printer-buyer-guide-20261023.html",
]) {
  const p = path.join(ARTICLES_DIR, stale);
  if (fs.existsSync(p)) fs.unlinkSync(p);
}

console.log("Wrote articles:");
for (const a of index) console.log(" -", a.filename);
