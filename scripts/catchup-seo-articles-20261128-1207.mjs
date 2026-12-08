#!/usr/bin/env node
/**
 * Catch-up daily SEO: 2026-11-28 … 2026-12-07
 * Direction: equipment / device deep research.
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
    iso: "2026-11-28",
    display: "28 Nov, 2026",
    slug: "c6-c9-bed-adhesion-plate-stack-deep-dive-20261128",
    keyword: "enclosed FDM bed adhesion plate stack",
    title: "C6/C9 Bed Adhesion Deep Dive: Plate Stack, First-Layer Force & PC/ABS Release",
    excerpt:
      "Equipment-level notes on C6/C9 build plates — aluminum stack, surface films, first-layer Z force, and how shops keep PC/ABS stuck through the chamber soak then release cleanly.",
    body: `
          <p>On <strong>C6 and C9 enclosed cells</strong>, most first-layer drama is plate stack and Z-offset discipline — not “more glue.” This deep dive is for process engineers pairing aluminum beds with chamber heat.</p>
          <p>Related: <a href="/articles/choose-c6-c9-c12-c16-series-guide-20261114.html">series picker</a> · <a href="/articles/enclosed-chamber-high-temp-fdm-guide-20261105.html">HT chamber guide</a>.</p>
          <h2>1. What the plate stack actually is</h2>
          <ul>
            <li><strong>Heater + aluminum alloy platform</strong> — typical bed ≤160 °C class; thermal lag differs from glass-only hobby beds</li>
            <li><strong>Surface film / PEI / textured sheet</strong> — wear item; RFQs should specify spare sheets in the crate</li>
            <li><strong>Mechanical clamp / magnetic sheet</strong> — warping sheets change effective Z mid-job</li>
          </ul>
          <h2>2. First-layer force vs chamber soak</h2>
          <ol>
            <li>Cold leveling then hot re-check at operating bed + chamber air</li>
            <li>PC/ABS often need a hotter air soak before the skirt — otherwise corners lift after layer 20</li>
            <li>Log nozzle diameter (0.4–2.0 mm FDM window) with first-layer speed; wide beads hide bad Z until corners fail</li>
          </ol>
          <h2>3. Release without wrecking the part</h2>
          <ul>
            <li>Cool below Tg before flexing magnetic sheets</li>
            <li>Keep a dedicated PC plate vs ASA plate if you run both weekly</li>
            <li>SAT: print a corner-rich coupon, photograph adhesion, then clean release</li>
          </ul>
          <h2>4. Next step</h2>
          <p><a href="/contact.html">Send polymers and plate photos</a> — we match a <a href="/C6-Series/index.html">C6</a> / <a href="/C9-Series/index.html">C9</a> plate kit and chamber recipe.</p>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/C6-Series/index.html">View C6</a>
            <a class="btn" href="/C9-Series/index.html">View C9</a>
          </div>`,
  },
  {
    iso: "2026-11-29",
    display: "29 Nov, 2026",
    slug: "p45-p55-melt-zone-lsam-deep-dive-20261129",
    keyword: "P45 P55 pellet head melt zones LSAM",
    title: "P45/P55 Melt-Zone Deep Dive: Heat Stages, Back Pressure & LSAM Bead Stability",
    excerpt:
      "How high-throughput P45/P55 pellet heads stage melt zones for C40 LSAM — zone setpoints, screen/back-pressure behavior, and bead collapse risks on long composite tooling paths.",
    body: `
          <p><strong>P45/P55-class heads</strong> move enough kg/h that a single “nozzle temp” number is marketing. Zone staging and back pressure decide whether a C40 bead stays rectangular for meters.</p>
          <p>Related: <a href="/articles/pellet-print-head-selection-guide-20261117.html">head selection</a> · <a href="/articles/c40-lsam-tooling-roi-guide-20261120.html">C40 tooling ROI</a>.</p>
          <h2>1. Zone map buyers should request</h2>
          <ul>
            <li>Feed / compression / metering / tip — independent PID with recorded limits</li>
            <li>Startup purge temperature vs run temperature (filled grades often differ)</li>
            <li>Thermocouple placement relative to heater bands — tip TC ≠ barrel mid TC</li>
          </ul>
          <h2>2. Back pressure and starvation marks</h2>
          <ol>
            <li>Undersized feed or wet pellets show as periodic thin beads, not random noise</li>
            <li>Screen / breaker packages raise pressure; abrasive CF packs need change intervals in the manual</li>
            <li>Match robot/gantry TCP speed to screw RPM ramp — lag creates corner starvation</li>
          </ol>
          <h2>3. LSAM-specific risks</h2>
          <ul>
            <li>Long beads dump heat into the previous layer; zone recipe must leave a workable skin</li>
            <li>Pause/resume needs defined screw stop and tip wipe</li>
            <li>SAT: 30–60 min continuous wall at target kg/h with width/height coupons</li>
          </ul>
          <h2>4. Next step</h2>
          <p><a href="/contact.html">Share polymer and target kg/h</a> — we configure a <a href="/Pellet-Print-Heads/index.html">P45/P55</a> + <a href="/Large-Format-LSAM/index.html">C40</a> heat map.</p>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/Pellet-Print-Heads/index.html">View pellet heads</a>
            <a class="btn" href="/Large-Format-LSAM/index.html">View C40 LSAM</a>
          </div>`,
  },
  {
    iso: "2026-11-30",
    display: "30 Nov, 2026",
    slug: "c40-gantry-stiffness-vibration-deep-dive-20261130",
    keyword: "C40 LSAM gantry stiffness vibration",
    title: "C40 Gantry Stiffness Deep Dive: Rail Load, Bead Ripple & Vibration Paths",
    excerpt:
      "An equipment look at C40 LSAM gantries — how rail preload, head mass, and floor mounting show up as bead ripple, and what to measure before blaming slicer flow.",
    body: `
          <p>Meter-scale <strong>C40 LSAM</strong> prints amplify mechanical compliance. Bead ripple that looks like “extrusion pulsing” is often rail, column, or floor path vibration.</p>
          <p>Related: <a href="/articles/c40-lsam-tooling-roi-guide-20261120.html">tooling ROI</a> · <a href="/articles/robot-pellet-head-dynamics-tcp-deep-dive-20261126.html">robot head dynamics</a>.</p>
          <h2>1. Mass on the carriage</h2>
          <ul>
            <li>P-series head + melt column + hose forces — CoG ahead of the carriage multiplies pitch oscillation</li>
            <li>Ask for rated payload vs your head dry + primed mass</li>
            <li>Cable carriers that slap at direction changes imprint on long walls</li>
          </ul>
          <h2>2. What to measure on SAT</h2>
          <ol>
            <li>Accelerometer or phone vib trace at carriage during constant-speed bead</li>
            <li>Straight-edge bead height every 500 mm on a 2–3 m wall</li>
            <li>Floor isolation: machine on thin screed vs thick slab behaves differently</li>
          </ol>
          <h2>3. Process knobs that are not mechanical</h2>
          <ul>
            <li>Lower TCP jerk at corners before lowering kg/h</li>
            <li>Wider beads hide ripple until machining stock is wrong</li>
            <li>Keep dryer/hose mounts from transmitting shop compressor pulse into the gantry</li>
          </ul>
          <h2>4. Next step</h2>
          <p><a href="/contact.html">Send hall floor drawing and head class</a> — we align a <a href="/Large-Format-LSAM/index.html">C40</a> install pack.</p>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/Large-Format-LSAM/index.html">View C40</a>
            <a class="btn" href="/contact.html">Request install checklist</a>
          </div>`,
  },
  {
    iso: "2026-12-01",
    display: "01 Dec, 2026",
    slug: "filament-dryer-dewpoint-hopper-deep-dive-20261201",
    keyword: "filament dryer dew point hopper residence",
    title: "Filament Dryer Deep Dive: Dew Point, Hopper Residence & PA/PC Bubble Prevention",
    excerpt:
      "Device-level guidance for dehumidifying dryers on 1.75 mm lines — dew-point targets, hopper volume vs kg/h, regeneration traps, and how wet feed becomes bubbles the laser gauge cannot fix.",
    body: `
          <p>A <strong>dehumidifying dryer</strong> is not optional furniture next to a KBL line — it is the first process zone. Bubbles in PA/PC almost always start as dew-point or residence failures.</p>
          <p>Related: <a href="/articles/kbl-screw-barrel-melt-filtration-deep-dive-20261127.html">screw/barrel deep dive</a> · <a href="/articles/filament-line-qc-acceptance-20261123.html">QC acceptance</a>.</p>
          <h2>1. Specs that belong in the RFQ</h2>
          <ul>
            <li>Dew point toward −40 °C class for engineering nylons/PC</li>
            <li>Hopper liters vs line kg/h (busy lines often sit in 150–200 L class per line)</li>
            <li>Return-air filters and desiccant regeneration schedule</li>
          </ul>
          <h2>2. Residence time math</h2>
          <ol>
            <li>Hopper mass / throughput = hours of drying — too short leaves a wet core</li>
            <li>Top-up feeding without surge capacity swings moisture into the screw</li>
            <li>FGF day-bins sharing the dryer need their own volume in the sum</li>
          </ol>
          <h2>3. SAT checks</h2>
          <ul>
            <li>Log dew point for a full shift, not a 10-minute screenshot</li>
            <li>Cross-section PA-CF trial for bubbles after intentional “door open” recovery</li>
            <li>Spare heaters and filters in the commissioning crate</li>
          </ul>
          <h2>4. Next step</h2>
          <p><a href="/contact.html">Share polymers and target kg/h</a> — we size dryer + <a href="/Filament-Extruder/index.html">filament line</a> as one utility package.</p>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/Filament-Extruder/index.html">View filament lines</a>
            <a class="btn" href="/contact.html">Size a dryer pack</a>
          </div>`,
  },
  {
    iso: "2026-12-02",
    display: "02 Dec, 2026",
    slug: "fgf-compressor-free-suction-path-deep-dive-20261202",
    keyword: "FGF compressor-free pellet suction path",
    title: "FGF Compressor-Free Suction Deep Dive: Hose Path, Filter Caps & Starvation Marks",
    excerpt:
      "How compressor-free pellet suction on enclosed FGF platforms actually moves material — hose ID, filter caps, dryer pairing, and the starvation signatures that look like slicer under-extrusion.",
    body: `
          <p>QS <strong>FGF cells</strong> can feed pellets without a dedicated shop air compressor for basic suction — but the hose path is still a process machine. Mis-sized lines create periodic starvation that operators blame on flow multipliers.</p>
          <p>Related: <a href="/articles/hybrid-fdm-fgf-production-cell-20261115.html">hybrid cells</a> · <a href="/articles/shared-utilities-filament-fgf-shop-20261124.html">shared utilities</a>.</p>
          <h2>1. Path anatomy</h2>
          <ul>
            <li>Dryer / day-bin → hose → head inlet — every joint is a leak or choke point</li>
            <li>Filter caps load with fines from CF grades; pressure drop rises before total clog</li>
            <li>Bend radius: tight loops act like partially closed valves</li>
          </ul>
          <h2>2. When you still want shop air</h2>
          <ol>
            <li>Long vertical lifts or multi-printer manifolds</li>
            <li>Dusty compounding rooms sharing the same hall</li>
            <li>Very high kg/h heads where suction margin is thin</li>
          </ol>
          <h2>3. Debug sequence</h2>
          <ul>
            <li>Weigh hopper loss vs printed mass over 30 minutes</li>
            <li>Swap to a short known-good hose before touching screw RPM</li>
            <li>Confirm pellets are dry — wet PA bridges in the inlet</li>
          </ul>
          <h2>4. Next step</h2>
          <p><a href="/contact.html">Send printer list and hose run length</a> — we map feed for <a href="/Industrial-3D-Printers/index.html">enclosed FGF</a> cells.</p>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/Industrial-3D-Printers/index.html">View printers</a>
            <a class="btn" href="/contact.html">Review feed path</a>
          </div>`,
  },
  {
    iso: "2026-12-03",
    display: "03 Dec, 2026",
    slug: "c12-c16-servo-motion-path-deep-dive-20261203",
    keyword: "C12 C16 full servo motion path planning",
    title: "C12/C16 Servo Motion Deep Dive: Path Smoothness, Cornering & FGF Bead Width",
    excerpt:
      "Why full-servo C12/C16 platforms still need path discipline — jerk limits, cornering speed vs bead width, and acceptance prints that separate motion error from melt error.",
    body: `
          <p><strong>Full servo</strong> on C12/C16 removes belt stretch excuses; it does not remove inertia. Cornering and jerk settings still modulate bead width on FGF nozzles up to 8 mm class.</p>
          <p>Related: <a href="/articles/c12-c16-chamber-thermal-control-deep-dive-20261125.html">chamber thermal</a> · <a href="/C12-Series/index.html">C12 series</a>.</p>
          <h2>1. Motion vs melt fingerprints</h2>
          <ul>
            <li>Motion: width changes at corners / direction reversals</li>
            <li>Melt: periodic thin spots along straight runs (feed/screw)</li>
            <li>Thermal: gradual drift over tall Z (chamber stratification)</li>
          </ul>
          <h2>2. Practical path rules</h2>
          <ol>
            <li>Keep outer walls at steadier TCP speeds; put accel in infill</li>
            <li>Match jerk to bead mass — wide FGF beads hate sudden stops</li>
            <li>On MAX frames, long travels need tuned cable management to avoid yank</li>
          </ol>
          <h2>3. SAT coupon set</h2>
          <ul>
            <li>Square frame with sharp and radiused corners</li>
            <li>Long straight wall at constant speed</li>
            <li>Measure width at mid-edge vs corner with calipers</li>
          </ul>
          <h2>4. Next step</h2>
          <p><a href="/contact.html">Share part class and nozzle size</a> — we tune motion packs on <a href="/C12-Series/index.html">C12</a> / <a href="/C16-Series/index.html">C16</a>.</p>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/C16-Series/index.html">View C16</a>
            <a class="btn" href="/C12-Series/index.html">View C12</a>
          </div>`,
  },
  {
    iso: "2026-12-04",
    display: "04 Dec, 2026",
    slug: "cf-gf-nozzle-wear-pellet-head-deep-dive-20261204",
    keyword: "CF GF nozzle wear pellet print head",
    title: "CF/GF Nozzle Wear Deep Dive: Hardened Tips, Diameter Drift & Head Spares",
    excerpt:
      "How carbon- and glass-filled pellets wear FGF/LSAM tips — when diameter drift shows up in bead width, which spare kits to stock, and SAT checks before a production campaign.",
    body: `
          <p>Filled compounds turn the <strong>nozzle and screw tip</strong> into consumables. Shops that only track heater failures miss gradual diameter growth that fattens beads and starves corners.</p>
          <p>Related: <a href="/articles/pellet-print-head-selection-guide-20261117.html">head selection</a> · <a href="/Printing-Materials/index.html">materials</a>.</p>
          <h2>1. Wear signatures</h2>
          <ul>
            <li>Bead width creeps up at constant RPM/TCP</li>
            <li>Tip ovalization creates directional width change</li>
            <li>Screw flight wear drops output before motors alarm</li>
          </ul>
          <h2>2. Hardware choices</h2>
          <ol>
            <li>Hardened / wear-pack tips for CF/GF campaigns</li>
            <li>Spare breaker plates and tips in the crate — not “order later”</li>
            <li>Separate unfilled PLA/ABS tips from abrasive duty tips</li>
          </ol>
          <h2>3. Production discipline</h2>
          <ul>
            <li>Hour-meter or kg-meter triggers for tip inspection</li>
            <li>Caliper coupon every shift on critical tools</li>
            <li>Retire tips into a scrap bin — mixed drawers cause mystery width</li>
          </ul>
          <h2>4. Next step</h2>
          <p><a href="/contact.html">List fill % and weekly kg</a> — we kit spares for your <a href="/Pellet-Print-Heads/index.html">P-series head</a>.</p>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/Pellet-Print-Heads/index.html">View heads</a>
            <a class="btn" href="/contact.html">Request wear kit</a>
          </div>`,
  },
  {
    iso: "2026-12-05",
    display: "05 Dec, 2026",
    slug: "kbl-cooling-bath-ovality-cascade-deep-dive-20261205",
    keyword: "filament cooling bath ovality cascade",
    title: "KBL Cooling-Bath Cascade Deep Dive: Hot/Cold Tanks, Ovality & Gauge Loop Timing",
    excerpt:
      "How hot-then-cold bath cascades on filament lines lock ovality — tank temperatures, path length to the laser gauge, and haul-off timing that keeps 1.75 mm round under TPU and PA-CF.",
    body: `
          <p>Diameter closed-loop cannot save a melt that freezes oval in the baths. The <strong>hot/cold cascade</strong> is geometry equipment, not plumbing.</p>
          <p>Related: <a href="/articles/filament-line-qc-acceptance-20261123.html">SAT acceptance</a> · <a href="/articles/kbl-screw-barrel-melt-filtration-deep-dive-20261127.html">screw deep dive</a>.</p>
          <h2>1. Typical cascade roles</h2>
          <ul>
            <li>Hot bath (~80–90 °C class) — sets skin before final freeze</li>
            <li>Cold tank on chilled water — locks roundness before the gauge</li>
            <li>Path length to dual-axis laser — too short and the loop fights soft filament</li>
          </ul>
          <h2>2. Polymer-specific traps</h2>
          <ol>
            <li>TPU: cold too aggressive → oval + tension marks on the winder</li>
            <li>PA-CF: wet feed + uneven quench → bubbles and oval together</li>
            <li>Shared chillers undersized for multi-line peaks</li>
          </ol>
          <h2>3. SAT logging</h2>
          <ul>
            <li>Tank setpoints and return temperatures for 8-hour run</li>
            <li>Ovality ≤0.02 mm traces alongside diameter</li>
            <li>One intentional chiller setpoint step to show recovery time</li>
          </ul>
          <h2>4. Next step</h2>
          <p><a href="/contact.html">Send line count and polymers</a> — we design baths + gauge loop on a <a href="/Filament-Extruder/index.html">KBL-class line</a>.</p>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/Filament-Extruder/index.html">View lines</a>
            <a class="btn" href="/contact.html">Design bath cascade</a>
          </div>`,
  },
  {
    iso: "2026-12-06",
    display: "06 Dec, 2026",
    slug: "lsam-vacuum-table-fixture-deep-dive-20261206",
    keyword: "LSAM vacuum table fixture tooling",
    title: "LSAM Vacuum Table & Fixture Deep Dive: Hold-Down, Heat Soak & Tooling Release",
    excerpt:
      "Fixturing large LSAM prints — vacuum tables vs mechanical clamps, heat-soak effects on hold-down, and release strategies that protect near-net tooling surfaces.",
    body: `
          <p>Large <strong>LSAM tooling</strong> fails as often from fixturing as from melt. Vacuum tables and clamps must survive chamber/bed heat and still release a near-net tool without scarring.</p>
          <p>Related: <a href="/articles/c40-lsam-tooling-roi-guide-20261120.html">C40 ROI</a> · <a href="/articles/shop-floor-jigs-fixtures-fgf-guide-20261112.html">shop fixtures</a>.</p>
          <h2>1. Hold-down options</h2>
          <ul>
            <li>Vacuum zones sized to footprint — leaks under hot soft first layers</li>
            <li>Mechanical clamps for open frames and sacrificial skirts</li>
            <li>Hybrid: vacuum for skin, clamps for tall walls</li>
          </ul>
          <h2>2. Heat soak realities</h2>
          <ol>
            <li>Table temperature changes gasket compliance</li>
            <li>Printed base layers can seal vacuum ports — plan purge channels</li>
            <li>Release temperature windows prevent tearing soft interfaces</li>
          </ol>
          <h2>3. Acceptance ideas</h2>
          <ul>
            <li>Leak-down test hot and cold</li>
            <li>Print a sacrificial plate, release, inspect table scars</li>
            <li>Document fixture BOM with the machine quote</li>
          </ul>
          <h2>4. Next step</h2>
          <p><a href="/contact.html">Share tool outline and polymer</a> — we pair fixtures with <a href="/Large-Format-LSAM/index.html">C40</a> or robot cells.</p>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/Large-Format-LSAM/index.html">View LSAM</a>
            <a class="btn" href="/contact.html">Discuss fixtures</a>
          </div>`,
  },
  {
    iso: "2026-12-07",
    display: "07 Dec, 2026",
    slug: "enclosed-chamber-door-seal-gasket-deep-dive-20261207",
    keyword: "enclosed 3D printer door seal gasket maintenance",
    title: "Chamber Door Seal Deep Dive: Gaskets, Leak Paths & Overnight Setpoint Hold",
    excerpt:
      "Why enclosed C-series printers lose chamber setpoint overnight — door gasket compression, glass leak paths, latch force, and a maintenance checklist that protects PC/ABS campaigns.",
    body: `
          <p>If an enclosed printer <strong>cannot hold chamber air overnight</strong>, look at seals before heaters. Gasket compression set and latch force create leak curtains that stratify the volume.</p>
          <p>Related: <a href="/articles/c12-c16-chamber-thermal-control-deep-dive-20261125.html">C12/C16 thermal</a> · <a href="/articles/enclosed-chamber-high-temp-fdm-guide-20261105.html">HT FDM</a>.</p>
          <h2>1. Leak path map</h2>
          <ul>
            <li>Door perimeter gasket — compression set after heat cycles</li>
            <li>Glass / window frames — silicone joints crack before steel doors</li>
            <li>Cable glands and pellet hose entries — forgotten leak sources</li>
          </ul>
          <h2>2. Maintenance that belongs on the PM sheet</h2>
          <ol>
            <li>Quarterly gasket inspection; replace on shine/flat spots</li>
            <li>Latch torque check — “closed” is not “sealed”</li>
            <li>Smoke or tissue draft test at operating temperature</li>
          </ol>
          <h2>3. Process impact</h2>
          <ul>
            <li>PC/ABS corner lift after long jobs correlates with night shop HVAC drafts</li>
            <li>MAX-height frames feel leaks more — larger door area</li>
            <li>Spare gasket kits should ship with export crates</li>
          </ul>
          <h2>4. Next step</h2>
          <p><a href="/contact.html">Send printer model and leak photos</a> — we kit seals for <a href="/Industrial-3D-Printers/index.html">enclosed platforms</a>.</p>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/Industrial-3D-Printers/index.html">View printers</a>
            <a class="btn" href="/contact.html">Request seal kit</a>
          </div>`,
  },
];

async function writeArticle(a) {
  const filename = `${a.slug}.html`;
  const cover = await generateArticleImage({
    keyword: a.keyword,
    slug: a.slug,
    title: a.title,
    force: true,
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
  console.log("Writing", a.slug);
  entries.push(await writeArticle(a));
}

let index = fs.existsSync(INDEX_PATH) ? JSON.parse(fs.readFileSync(INDEX_PATH, "utf8")) : [];
const filenames = new Set(entries.map((e) => e.filename));
index = index.filter((a) => !filenames.has(a.filename));
index = [...entries.slice().reverse(), ...index];
fs.writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2) + "\n", "utf8");
fs.writeFileSync(LAST_RUN, "2026-12-07\n", "utf8");
console.log("Wrote:", entries.map((e) => e.filename).join(", "));
console.log("Index top:", index[0].filename);
