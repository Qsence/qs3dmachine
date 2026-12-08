#!/usr/bin/env node
/**
 * SEO article — equipment list to build a 3D filament consumables factory (no pelletizing line).
 * Based on RFQ Full_Technical_Specification_CN.docx + auxiliary pack: dryer, crusher, cooling tower, compressor, vacuum packer.
 * Date: 2026-11-21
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

const ISO = "2026-11-21";
const DISPLAY = "21 Nov, 2026";
const FILENAME = "filament-consumable-factory-equipment-20261121.html";
const SLUG = "filament-consumable-factory-equipment-20261121";

const title =
  "Build a 3D Filament Consumables Factory: Equipment List for Extrusion Workshop (Without Pelletizing)";
const excerpt =
  "A practical equipment map for a 1.75 mm engineering filament plant — high-precision extrusion lines, dehumidifying dryers, crushers, cooling towers, air compressors, and vacuum packing — based on industrial RFQ practice. Compounding/pelletizing can be added later.";

const cover = `/assets/articles/generated/${SLUG}.webp`;
if (!fs.existsSync(path.join(ROOT, cover.replace(/^\//, "")))) {
  throw new Error(`Missing cover ${cover}`);
}

const bodyHtml = `
          <figure class="article-hero-image">
            <img src="${cover}" width="960" height="540" alt="${esc(title)}" loading="eager" decoding="async" />
          </figure>
          <p>Want a local <strong>3D filament consumables factory</strong> without starting from a full compounding plant? This guide lists the machines you need to extrude commercial <strong>1.75 mm</strong> filament from ready pellets — engineering grades such as PA6 / PA66 / PA12, PC, ASA, TPU, and later PEI or PC-ABS. A twin-screw <em>pelletizing / compounding</em> line can be added as a second stage; it is intentionally left out of this workshop build.</p>
          <p>Related: <a href="/articles/filament-extrusion-line-kbl-buyer-guide-20261021.html">KBL45/28 filament line buyer guide</a> · <a href="/articles/local-filament-factory-profit-playbook-20261110.html">local filament factory profit playbook</a>.</p>

          <h2>1. Workshop target (what you are building)</h2>
          <ul>
            <li><strong>Product</strong> — B2B / retail spools of 1.75 mm filament (typical tolerance target ±0.02 mm diameter, ovality ≤0.02 mm on engineering RFQs)</li>
            <li><strong>Core cell</strong> — one or two independent high-precision single-screw extrusion lines</li>
            <li><strong>Feedstock</strong> — purchased or toll-compounded pellets (2.5–3 mm class works well for most FGF-adjacent and filament recipes)</li>
            <li><strong>Site hint from industrial RFQs</strong> — roughly 1000 m² hall, ~6 m clear height, 3-phase 380 V confirmed before electrical design</li>
          </ul>

          <h2>2. Core: high-precision filament extrusion line</h2>
          <p>Each line should run independently so you can dedicate recipes (e.g. ASA on line A, TPU on line B). A production-minded configuration looks like this:</p>
          <ol>
            <li><strong>Single-screw extruder</strong> — ~Ø45 mm screw, L/D 28:1–30:1; barrier mixing geometry; bimetallic wear package if you process fiber-filled pellets</li>
            <li><strong>Temperature window</strong> — barrel / die heating capability up to ~420–450 °C if you plan engineering and future high-temp resins</li>
            <li><strong>Filament die + screen changer</strong> — calibrated land for 1.75 mm; quick-change manual or hydraulic screen changer</li>
            <li><strong>Hot water tank (1)</strong> — 2–3 m, PID-controlled ~80–90 °C; reduces ovality and frozen-in stress on nylon / PC</li>
            <li><strong>Cold water tank (2)</strong> — 3–4 m, fed by chilled process water</li>
            <li><strong>Dual-axis laser diameter gauge</strong> — closed-loop to haul-off; auto-correct when diameter drifts from 1.75 mm</li>
            <li><strong>Haul-off</strong> — belt or roller, servo / VFD, synchronized with the gauge</li>
            <li><strong>Dual-station winder</strong> — precision traverse for turn-to-turn spooling; adjustable tension for soft TPU</li>
          </ol>
          <p>Typical single-line output on 1.75 mm engineering filament is often quoted around <strong>12–18 kg/h</strong> (material dependent). QS <a href="/Filament-Extruder/index.html">KBL-class lines</a> are specified in the ~20–30 kg/h band for common PLA/ABS/PETG/TPU recipes — always validate with your polymer.</p>

          <h2>3. Must-have auxiliaries (including your add-ons)</h2>
          <h3>3.1 Dehumidifying dryer + vacuum loading</h3>
          <p>Polyamides and PC need deep drying before the extruder. Spec a <strong>dehumidifying dryer</strong> with process air dew point down to about <strong>−40 °C</strong>, hopper capacity in the 150–200 L class (or larger for two lines), plus <strong>vacuum loaders</strong> from dryer to extruder hopper. Wet pellets are the fastest way to get bubbles and out-of-tolerance diameter.</p>
          <h3>3.2 Crusher (regrind)</h3>
          <p>A dedicated <strong>crusher / granulator</strong> turns purge, start-up scrap, and off-spec filament into regrind. Keep regrind ratios recipe-controlled; engineering and fiber-filled grades need stricter limits than PLA. Place the crusher with dust control away from the clean winding zone.</p>
          <h3>3.3 Cooling water tower + chiller loop</h3>
          <p>Cold tanks and barrel heat exchange need stable process water. Pair an <strong>industrial chiller</strong> sized to all extruders and cold baths with a <strong>cooling water tower</strong> on the plant roof / utility yard for heat rejection. Undersizing here shows up as warm tanks and rising ovality on hot days.</p>
          <h3>3.4 Air compressor</h3>
          <p>A workshop <strong>air compressor</strong> (with dryer / FRL) supports pneumatic loaders, screen-changer actuators, air knives, and general maintenance tools. Size for simultaneous peak use across both lines, not just average draw.</p>
          <h3>3.5 Vacuum packaging machine</h3>
          <p>Finished spools should leave dry. A <strong>vacuum packaging machine</strong> (plus desiccant packs where needed) protects PA and PC filament in storage and export cartons — especially important for humid destinations and long ocean freight.</p>

          <h2>4. Utilities &amp; controls checklist</h2>
          <ul>
            <li>Total connected load and start-up peaks for extruders, dryers, chillers, compressor</li>
            <li>Water flow rates for hot / cold tanks and tower makeup</li>
            <li>Compressed-air quality (dry, filtered) for pneumatics</li>
            <li>PLC + HMI recipe storage (temps, RPM, haul-off) with language pack for operators</li>
            <li>Spare screws, heaters, belts, laser windows, and screen packs in the first shipment</li>
          </ul>

          <h2>5. What we are skipping for now (phase 2)</h2>
          <p>A <strong>twin-screw compounding + pelletizing line</strong> (loss-in-weight feeders, side feed for CF/GF, vacuum venting, strand pelletizer at ~40–60 kg/h on PA6-CF30 class jobs) lets you make filled pellets in-house. Many factories buy compounded pellets first, prove filament quality on the extrusion lines above, then add compounding. Ask us when you are ready for that RFQ package.</p>

          <h2>6. Suggested rollout</h2>
          <ol>
            <li>One filament line + dryer + chiller/tower + compressor + vacuum packer</li>
            <li>Add crusher once scrap volume justifies reclaim labor</li>
            <li>Second identical extrusion line for recipe isolation / capacity</li>
            <li>Optional later: twin-screw pelletizing for captive CF/GF compounds</li>
          </ol>
          <p><a href="/contact.html">Send your target kg/day, polymers, and hall size</a> — QS can configure a turnkey filament extrusion workshop (QS-branded quote pack, no third-party PDFs) and align it with enclosed FDM cells that will consume the spools.</p>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/Filament-Extruder/index.html">View filament extrusion line</a>
            <a class="btn" href="/contact.html">Request a factory layout</a>
          </div>`;

const keywords = articleSeoFromTitle(title, excerpt);
const canonicalPath = `articles/${FILENAME}`;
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
  ogImage: cover,
  breadcrumbs: [
    { name: "Home", url: "/" },
    { name: "News", url: "/news.html" },
    { name: title, url: `/${canonicalPath}` },
  ],
  jsonLdExtra: jsonLdArticle({
    title,
    description: excerpt,
    url: `${SITE_URL}/${canonicalPath}`,
    datePublished: ISO,
    image: cover,
  }),
  body: `<main>
  <section class="hero">
    <div class="container">
      <span class="eyebrow">News &amp; Knowledge</span>
      <h1>${esc(title)}</h1>
      <p class="lead">${DISPLAY}</p>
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

const todayEntry = { title, date: DISPLAY, filename: FILENAME, excerpt, img: cover };
let index = fs.existsSync(INDEX_PATH) ? JSON.parse(fs.readFileSync(INDEX_PATH, "utf8")) : [];
index = index.filter((a) => a.filename !== FILENAME);
index.unshift(todayEntry);
fs.writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2) + "\n", "utf8");
fs.writeFileSync(LAST_RUN, `${ISO}\n`, "utf8");

// cleanup temp extract
const tmp = path.join(ROOT, "data", "_tmp-filament-factory-spec.txt");
if (fs.existsSync(tmp)) fs.unlinkSync(tmp);

console.log("Article:", FILENAME, "| cover:", cover);
