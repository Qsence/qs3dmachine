#!/usr/bin/env node
/** Build the flagship 3D filament extrusion line news article (English). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE_URL, articleSeoFromTitle, jsonLdArticle, resolveSeoMeta } from "../seo.mjs";
import { esc, pageShell } from "../layout.mjs";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const ARTICLES_DIR = path.join(ROOT, "articles");
const FILENAME = "filament-extrusion-line-kbl-buyer-guide-20261021.html";
const ISO_DATE = "2026-10-21";
const DISPLAY_DATE = "21 Oct, 2026";
const COVER = "/assets/articles/generated/filament-extrusion-line-kbl-buyer-guide-20261021.webp";

const title =
  "3D Filament Extrusion Line (KBL45/28): Buyer Guide for Production-Scale PLA, ABS & Engineering Materials";
const excerpt =
  "Planning a 3D printing filament factory? This guide explains KBL45/28 line modules, 20–30 kg/h output, diameter control, materials, utilities, and how the line pairs with industrial FDM printers.";

const keywords = articleSeoFromTitle(title, excerpt);
const canonicalPath = `articles/${FILENAME}`;

const bodyHtml = `
          <figure class="article-hero-image">
            <img src="${COVER}" width="960" height="540" alt="${esc(title)}" loading="eager" decoding="async" />
          </figure>
          <p><strong>3D filament extrusion lines</strong> turn polymer pellets into spooled 1.75&nbsp;mm or 2.85&nbsp;mm consumables for enclosed FDM fleets, OEM brands, and compounders. The KBL45/28 turnkey layout covers extrusion, sizing, cooling, online gauging, haul-off, accumulation, and servo winding in one continuous flow.</p>

          <h2>1. Match output to your market</h2>
          <p>The KBL45/28 single-screw line is rated for roughly <strong>20–30&nbsp;kg/h</strong> filament output — suitable for a regional filament brand, university material lab, or captive supply for a print farm. Define target diameters (1.75&nbsp;mm vs 2.85&nbsp;mm), color runs, and whether you need quick material changeovers between PLA, ABS, PETG, PE, or TPU.</p>
          <ul>
            <li><strong>Downstream demand</strong> — link daily kg/h to spool count and warehouse turns.</li>
            <li><strong>Material portfolio</strong> — standard grades vs filled or flame-retardant compounds (verify screw/barrel compatibility).</li>
            <li><strong>Quality tier</strong> — hobby retail vs industrial FDM (tighter ovality and diameter bands).</li>
          </ul>

          <h2>2. Understand the eight process modules</h2>
          <p>A complete line is more than an extruder. The KBL-class configuration typically includes:</p>
          <ol>
            <li><strong>Single-screw extruder</strong> — Ø45&nbsp;mm / 28:1 L/D, nitrided 38CrMoAlA screw &amp; barrel, four heating zones (about 50–350&nbsp;°C), 5.5&nbsp;kW servo drive.</li>
            <li><strong>3D filament die</strong> — S136 stainless, short flow path to limit degradation.</li>
            <li><strong>Vacuum calibration &amp; cooling tanks</strong> — 304 stainless, multi-stage water loop for stable roundness.</li>
            <li><strong>Online diameter gauge</strong> — closed-loop feedback to haul-off speed for ±0.02–0.05&nbsp;mm class control (verify spec with factory trial).</li>
            <li><strong>Haul-off with hot-air dryer</strong> — consistent tension entering the winder.</li>
            <li><strong>Horizontal accumulator</strong> — buffer for non-stop spool changes.</li>
            <li><strong>Servo filament winder</strong> — programmable length per spool, neat traverse.</li>
          </ol>
          <p>See the full equipment layout on our <a href="/Filament-Extruder/index.html">3D filament extruder</a> category and the <a href="/products/filament-extrusion-line-kbl45-28.html">KBL45/28 product page</a>.</p>

          <h2>3. Utilities, footprint, and compliance</h2>
          <p>Confirm total connected load (extruder heater zones, vacuum pumps, water circulation, winder servos), chilled water quality, and exhaust for volatile grades. Allow floor space for the ~4&nbsp;m calibration tank section plus safe access for die cleaning. Request CE documentation and export packing if you ship internationally.</p>

          <h2>4. Integrate with printing &amp; materials strategy</h2>
          <p>Many buyers pair a filament line with <a href="/Industrial-3D-Printers/index.html">industrial FDM or FGF platforms</a> to validate recipes in-house before scaling sales. Pellet FGF users may still buy spooled specialty grades from the same compound — extrusion and printing R&amp;D share one material lab.</p>

          <h2>5. Before you sign the PO</h2>
          <ul>
            <li>Run a trial with your exact resin lot (moisture pre-dry, melt index).</li>
            <li>Measure ovality and diameter over a full shift, not a five-minute demo.</li>
            <li>Agree on spare die, heater bands, and screw inspection intervals.</li>
            <li>Plan operator training: startup, purge, emergency stop, and winder threading.</li>
          </ul>

          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/contact.html">Request line configuration</a>
            <a class="btn" href="/products/filament-extrusion-line-kbl45-28.html">KBL45/28 specifications</a>
          </div>`;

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
    datePublished: ISO_DATE,
    image: `${SITE_URL}${COVER}`,
  }),
  body: `<main>
  <section class="hero">
    <div class="container">
      <span class="eyebrow">News &amp; Knowledge</span>
      <h1>${esc(title)}</h1>
      <p class="lead">${DISPLAY_DATE}</p>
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
fs.writeFileSync(path.join(ARTICLES_DIR, FILENAME), html, "utf8");
console.log("Wrote", FILENAME);
