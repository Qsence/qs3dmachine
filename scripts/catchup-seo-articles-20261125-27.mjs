#!/usr/bin/env node
/**
 * Catch-up daily SEO articles: 2026-11-25 … 2026-11-27
 * Direction: deep equipment / device research (chamber, robot head, screw-barrel).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE_URL, articleSeoFromTitle, jsonLdArticle, resolveSeoMeta } from "../seo.mjs";
import { esc, pageShell } from "../layout.mjs";
import { generateArticleImage } from "./generate-article-image.mjs";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const ARTICLES_DIR = path.join(ROOT, "articles");
const INDEX_PATH = path.join(ARTICLES_DIR, "index.json");
const LAST_RUN = path.join(ROOT, "data", "daily_seo_last_run.txt");

const ARTICLES = [
  {
    iso: "2026-11-25",
    display: "25 Nov, 2026",
    slug: "c12-c16-chamber-thermal-control-deep-dive-20261125",
    keyword: "enclosed industrial 3D printer chamber thermal control",
    title:
      "C12/C16 Chamber Thermal Deep Dive: Heat Zones, Stratification & Warp Control for PC/ABS",
    excerpt:
      "An equipment-level look at enclosed C12 and C16 thermal architecture — air vs bed delta-T, heater placement, door seals, MAX-height thermal mass, and how shops stabilize PC, ABS and ASA on meter-class FGF/FDM platforms.",
    body: `
          <p>On <strong>C12 and C16 enclosed platforms</strong>, most “mystery warp” is not a slicer bug — it is chamber air stratification, bed-to-air delta-T, and door-seal leakage fighting the polymer’s glass transition. This note digs into the <em>machine</em> side, not generic print tips.</p>
          <p>Series context: <a href="/articles/choose-c6-c9-c12-c16-series-guide-20261114.html">C6–C16 picker</a> · high-temp cells: <a href="/articles/enclosed-chamber-high-temp-fdm-guide-20261105.html">enclosed HT FDM</a>.</p>

          <h2>1. What the enclosure actually controls</h2>
          <ul>
            <li><strong>Air temperature band</strong> — for ABS/ASA you typically hold a warm shell; for PC and filled grades you push hotter air so layer interfaces stay above the brittle zone</li>
            <li><strong>Bed surface</strong> — aluminum alloy platforms on C12/C16 carry their own heater; bed setpoints ≤160 °C class on many configs, independent of chamber air</li>
            <li><strong>Door / glass leakage</strong> — every open cycle dumps stratified hot air; long FGF beads on C16-MAX feel door discipline more than small C6 jobs</li>
          </ul>

          <h2>2. Stratification: why top and bottom disagree</h2>
          <p>Tall builds (C12-FGF ~1.0–1.2 m Z; C16-FGF-MAX up to ~2.4 m Z) create a vertical gradient. Hot air rises; the first 200–300 mm near the bed can run cooler than the head height. Practical equipment responses:</p>
          <ol>
            <li>Verify chamber sensor height vs nozzle working height — a single sensor at mid-door is not a volume average</li>
            <li>Allow a longer soak before first layer on MAX frames; thermal mass of 510–560 kg C12-class and heavier C16 frames matters</li>
            <li>Avoid blasting shop HVAC directly at the enclosure face — it defeats seals faster than bad slicer settings</li>
          </ol>

          <h2>3. Spec anchors buyers should ask for</h2>
          <table class="article-spec-table">
            <thead><tr><th>Item</th><th>C12-class (typical)</th><th>C16-class (typical)</th></tr></thead>
            <tbody>
              <tr><td>Build envelope (FGF)</td><td>~1100×1000×1000–1200 mm</td><td>~1600×1300×1250–2400 mm</td></tr>
              <tr><td>Nozzle range (FGF)</td><td>0.6–8.0 mm</td><td>0.6–8.0 mm class</td></tr>
              <tr><td>Frame mass</td><td>~510–560 kg</td><td>heavier gantry / MAX frames</td></tr>
              <tr><td>Drive</td><td>Full servo</td><td>Full servo</td></tr>
            </tbody>
          </table>
          <p>RFQ language that helps: “chamber air ±X °C at nozzle height after 60 min soak,” “door-open recover time,” and “bed flatness at operating temperature.”</p>

          <h2>4. Process pairs that fail without chamber discipline</h2>
          <ul>
            <li><strong>PC / PC-ABS shells</strong> — corner lift usually tracks cold air curtains, not only bed PEI choice</li>
            <li><strong>Wide FGF beads</strong> — large nozzles dump heat into the part; without stable chamber air, the skin cools while the core stays soft</li>
            <li><strong>Multi-day C16 jobs</strong> — night shop temperature swings show up as banding if the enclosure cannot hold set point unattended</li>
          </ul>

          <h2>5. Next step</h2>
          <p><a href="/contact.html">Send polymer, part height, and target tolerance</a> — we map a <a href="/C12-Series/index.html">C12</a> or <a href="/C16-Series/index.html">C16</a> thermal recipe and enclosure options before you lock the PO.</p>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/C12-Series/index.html">View C12 series</a>
            <a class="btn" href="/C16-Series/index.html">View C16 series</a>
          </div>`,
  },
  {
    iso: "2026-11-26",
    display: "26 Nov, 2026",
    slug: "robot-pellet-head-dynamics-tcp-deep-dive-20261126",
    keyword: "robot pellet print head TCP dynamics",
    title:
      "Robot Pellet Head Deep Dive: Flange Mass, Hose Stiffness, TCP & Long-Bead Path Planning",
    excerpt:
      "Equipment-level notes for robot additive cells — how P18–P36 pellet head mass, feed hose stiffness, and TCP calibration interact with long FGF beads, singularity avoidance, and shop-floor acceptance tests.",
    body: `
          <p>A <strong>robot + pellet print head</strong> cell is not “a gantry with more axes.” Flange payload, hose spring-back, and tool-center-point (TCP) drift dominate bead quality long before slicer flow multipliers matter. This deep dive is for buyers sizing <a href="/Robot-Series/index.html">robot additive cells</a> and <a href="/Pellet-Print-Heads/index.html">P-series heads</a>.</p>
          <p>Related: <a href="/articles/pellet-print-head-selection-guide-20261117.html">P18–P55 selection</a> · <a href="/articles/robot-additive-cell-buyer-guide-20261104.html">robot cell buyer guide</a>.</p>

          <h2>1. Mass and inertia on the flange</h2>
          <ul>
            <li><strong>Head dry mass</strong> — compact P18/P20 class for lighter arms; P26/P36 for mid throughput; leave payload margin for heaters, sensors, and a full melt column</li>
            <li><strong>Center of gravity</strong> — a long screw barrel ahead of the flange multiplies wrist torque on 180° reorients; ask for CoG drawing with hopper empty vs primed</li>
            <li><strong>Stop categories</strong> — emergency stop with molten polymer still pressurized needs defined purge / retract behavior, not only robot brake specs</li>
          </ul>

          <h2>2. Hose feed vs onboard hopper</h2>
          <ol>
            <li><strong>Remote dryer → hose → head</strong> — keeps wrist mass down; hose stiffness and bend radius become process variables (kinks = starvation marks)</li>
            <li><strong>Onboard / near-arm hopper</strong> — shorter melt path, higher wrist load; better for short beads and frequent material changes</li>
            <li><strong>Compressor-free suction options</strong> — useful where shop air is dirty or metered; still verify dryer dew point for PA/PC pellets</li>
          </ol>

          <h2>3. TCP, calibration plate, and long beads</h2>
          <p>Long architectural or furniture beads expose TCP error as seam mismatch. A practical equipment acceptance pack:</p>
          <ul>
            <li>Four-point TCP check at cold and at operating barrel temperature (thermal growth is real)</li>
            <li>Calibration plate print at three reach zones: near base, mid, extended — measure bead width and Z</li>
            <li>Singularity map for the part family; prefer wrist postures that keep the screw axis near vertical when possible for FGF</li>
          </ul>

          <h2>4. Path planning that respects the melt pump</h2>
          <ul>
            <li>Match robot TCP speed to head kg/h — accelerating the arm without ramping screw RPM creates thin corners</li>
            <li>Plan purge towers / wipe moves where hose slack will not yank the flange</li>
            <li>For multi-layer walls, keep consistent approach vectors so hose torsion does not accumulate</li>
          </ul>

          <h2>5. Next step</h2>
          <p><a href="/contact.html">Share robot brand/payload and target kg/h</a> — we pair a P-class head, feed method, and SAT checklist for your cell.</p>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/Pellet-Print-Heads/index.html">View pellet heads</a>
            <a class="btn" href="/Robot-Series/index.html">View robot series</a>
          </div>`,
  },
  {
    iso: "2026-11-27",
    display: "27 Nov, 2026",
    slug: "kbl-screw-barrel-melt-filtration-deep-dive-20261127",
    keyword: "filament extruder screw barrel melt filtration",
    title:
      "KBL Filament Line Deep Dive: Screw/Barrel Geometry, Screen Packs & Melt-Pump Sync for 1.75 mm",
    excerpt:
      "A device-level research note on high-precision 1.75 mm filament lines — L/D and screw design for PA/PC/TPU, screen-changer mesh strategy, melt pump vs haul-off sync, and die-land choices that hold ±0.02 mm.",
    body: `
          <p>Diameter charts look simple; the <strong>screw, barrel, screen pack, and melt pump</strong> decide whether a <a href="/Filament-Extruder/index.html">KBL-class filament line</a> holds 1.75 mm ±0.02 mm for a full shift. This is equipment anatomy for plant engineers and RFQ writers.</p>
          <p>Related: <a href="/articles/filament-line-qc-acceptance-20261123.html">QC &amp; SAT acceptance</a> · <a href="/articles/filament-consumable-factory-equipment-20261121.html">workshop equipment map</a>.</p>

          <h2>1. Screw / barrel: match polymer rheology</h2>
          <ul>
            <li><strong>L/D window</strong> — engineering PA/PC grades usually want enough residence for melting without cooking additives; TPU wants gentler shear</li>
            <li><strong>Barrier / mixing sections</strong> — filled CF/GF compounds need distributive mixing without fiber breakage; ask for wear packages (nitrided / bimetallic) when abrasive fills are on the roadmap</li>
            <li><strong>Compression ratio</strong> — too aggressive on moisture-sensitive lots creates bubbles that laser gauges cannot “fix” downstream</li>
          </ul>

          <h2>2. Screen changer and melt cleanliness</h2>
          <ol>
            <li>Mesh stack is a process knob: finer packs raise back pressure and stabilize diameter, but starve the die if the dryer or screw feed is weak</li>
            <li>Plan change intervals for CF grades — screen pressure rise is an early warning, not a surprise shutdown</li>
            <li>Keep spare breaker plates and heater bands in the commissioning crate; SAT should include one intentional screen swap</li>
          </ol>

          <h2>3. Melt pump vs haul-off closed loop</h2>
          <p>Stable 1.75 mm geometry is a trio: volumetric melt delivery, die land, and dual-axis laser → haul-off. Equipment checks:</p>
          <ul>
            <li>Melt pump RPM vs screw RPM decoupling — pump should own volumetric flow; screw owns feed fill</li>
            <li>Hot bath (~80–90 °C class) then cold tank on chilled water before the gauge</li>
            <li>Haul-off response time: slow loop = ovality and diameter wander on TPU</li>
          </ul>

          <h2>4. Die land and dual-station winding</h2>
          <ul>
            <li>Die land length affects swell and surface finish; “one die for all polymers” is rarely true for PA-CF vs TPU</li>
            <li>Winding tension that is fine for PLA will telescope soft TPU — dual-station winders need polymer-specific recipes</li>
            <li>Vacuum packing + desiccant closes the loop for humid export routes</li>
          </ul>

          <h2>5. Next step</h2>
          <p><a href="/contact.html">Send polymer list, fill %, and tolerance</a> — we configure screw/barrel, screen pack, dryer dew point, and laser closed-loop as one QS-branded line quote.</p>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/Filament-Extruder/index.html">View filament lines</a>
            <a class="btn" href="/contact.html">Request screw/die options</a>
          </div>`,
  },
];

async function writeArticle(a) {
  const filename = `${a.slug}.html`;
  const cover = await generateArticleImage({
    keyword: a.keyword,
    slug: a.slug,
    title: a.title,
  });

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

const entries = [];
for (const a of ARTICLES) {
  entries.push(await writeArticle(a));
}

let index = fs.existsSync(INDEX_PATH) ? JSON.parse(fs.readFileSync(INDEX_PATH, "utf8")) : [];
const filenames = new Set(entries.map((e) => e.filename));
index = index.filter((a) => !filenames.has(a.filename));
// Newest first: 27, 26, 25
index = [...entries.slice().reverse(), ...index];
fs.writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2) + "\n", "utf8");
fs.writeFileSync(LAST_RUN, "2026-11-27\n", "utf8");
console.log("Wrote:", entries.map((e) => e.filename).join(", "));
console.log("Index top:", index[0].filename);
