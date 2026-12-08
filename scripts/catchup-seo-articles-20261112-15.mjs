#!/usr/bin/env node
/**
 * Catch-up daily SEO articles: 2026-11-12 … 2026-11-15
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

const posts = [
  {
    ISO: "2026-11-12",
    DISPLAY: "12 Nov, 2026",
    FILENAME: "shop-floor-jigs-fixtures-fgf-guide-20261112.html",
    SLUG: "shop-floor-jigs-fixtures-fgf-guide-20261112",
    title: "Shop-Floor Jigs & Fixtures on Industrial 3D Printers: When FGF Beats Machined Plastic",
    excerpt:
      "A practical guide for production engineers — nest fixtures, drill guides, and soft jaws on enclosed FDM vs pellet FGF, plus how C6–C12 cells pay back on the line.",
    body: `
          <p>Metal cutting still wins for hardened wear surfaces. For <strong>polymer jigs and fixtures</strong>, industrial 3D printing usually wins on lead time: print overnight, clamp parts tomorrow. The decision is FDM detail vs <strong>pellet FGF</strong> volume.</p>
          <h2>1. Fixture types that print well</h2>
          <ul>
            <li>Nest / cradle fixtures for CNC and assembly</li>
            <li>Drill and tap guides with replaceable bushings</li>
            <li>Soft jaws and temporary holding pads</li>
            <li>Poka-yoke gauges and go/no-go checks</li>
          </ul>
          <h2>2. FDM vs FGF on the shop floor</h2>
          <ul>
            <li><strong>Enclosed FDM</strong> — tight locating features, small guides, engineering filament.</li>
            <li><strong>Pellet FGF</strong> — large nests and bulky bases at lower €/kg.</li>
          </ul>
          <p>Start sizing on <a href="/C6-Series/index.html">C6</a> / <a href="/C9-Series/index.html">C9</a>; step to <a href="/C12-Series/index.html">C12</a> when nests grow.</p>
          <h2>3. Design checklist</h2>
          <ol>
            <li>Print orientation for stiffness in the clamp axis</li>
            <li>Metal inserts for high-cycle wear points</li>
            <li>Datums that match the real part, not the CAD ideal</li>
            <li>Spare printable pads for quick replacement</li>
          </ol>
          <p>See also: <a href="/articles/industrial-3d-printer-application-scenarios-20261111.html">application scenarios</a> · <a href="/compare.html">compare platforms</a>.</p>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/contact.html">Size a fixture cell</a>
            <a class="btn" href="/Industrial-3D-Printers/index.html">Browse printers</a>
          </div>`,
  },
  {
    ISO: "2026-11-13",
    DISPLAY: "13 Nov, 2026",
    FILENAME: "product-handboard-prototype-industrial-fdm-20261113.html",
    SLUG: "product-handboard-prototype-industrial-fdm-20261113",
    title: "Product Hand Boards on Industrial FDM: Faster Appearance & Assembly Prototypes",
    excerpt:
      "How industrial enclosed FDM (and selective FGF) shortens hand-board cycles for housings, consumer products, and packaging forms — without waiting on soft tooling.",
    body: `
          <p><strong>Hand boards</strong> (appearance and assembly prototypes) still drive design reviews. Industrial enclosed FDM replaces slow SLA farms and soft tooling when parts are large, painted, or need snap-fit iterations in days.</p>
          <h2>1. What “good enough” means for a hand board</h2>
          <ul>
            <li>Stable dimensions after paint / plating prep</li>
            <li>Assembly clearances that match production intent</li>
            <li>Surfaces that sand and fill without melting</li>
          </ul>
          <h2>2. Why industrial enclosed beats desktop farms</h2>
          <ul>
            <li>Chamber heat for ABS/ASA housings</li>
            <li>Larger envelopes on <a href="/C9-Series/index.html">C9</a> / <a href="/C12-Series/index.html">C12</a></li>
            <li>Repeatable jobs when marketing needs three colorways</li>
          </ul>
          <h2>3. When to switch to pellet FGF</h2>
          <p>Bulky mockups and packaging forms often cost less in FGF pellets; keep FDM for logos, thin walls, and living hinges. Hybrid shops run both — see <a href="/articles/fgf-pellet-production-guide-20261103.html">FGF vs filament</a>.</p>
          <h2>4. Buyer checklist</h2>
          <ol>
            <li>Max part envelope and paint process</li>
            <li>Material (ABS/ASA vs PETG) and chamber need</li>
            <li>Weekly prototype count vs one show model</li>
            <li><a href="/contact.html">Request a QS quote pack</a> with your CAD envelope</li>
          </ol>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/contact.html">Plan a prototype cell</a>
            <a class="btn" href="/applications.html">All applications</a>
          </div>`,
  },
  {
    ISO: "2026-11-14",
    DISPLAY: "14 Nov, 2026",
    FILENAME: "choose-c6-c9-c12-c16-series-guide-20261114.html",
    SLUG: "choose-c6-c9-c12-c16-series-guide-20261114",
    title: "How to Choose C6, C9, C12 or C16: Enclosed Industrial 3D Printer Series Guide",
    excerpt:
      "A clear series picker for QS enclosed FDM/FGF platforms — build class, medical braces, furniture, fixtures, and when to jump to C40 LSAM or robot cells.",
    body: `
          <p>QS enclosed platforms share industrial motion and chamber options; the series choice is mostly <strong>envelope + daily volume</strong>. Use this picker before you read every datasheet row.</p>
          <h2>1. Quick map</h2>
          <ul>
            <li><a href="/C6-Series/index.html"><strong>C6</strong></a> — lab, braces detail, compact fixtures (~450 mm class)</li>
            <li><a href="/C9-Series/index.html"><strong>C9</strong></a> — orthotics, furniture fixtures, mid-size tooling</li>
            <li><a href="/C12-Series/index.html"><strong>C12</strong></a> — larger interiors, production parts, big hand boards</li>
            <li><a href="/C16-Series/index.html"><strong>C16</strong></a> — large enclosed FGF for architectural / industrial fills</li>
          </ul>
          <h2>2. Decision questions</h2>
          <ol>
            <li>Longest part edge — does it fit C6/C9 or need C12/C16?</li>
            <li>Filament detail vs pellet kg cost?</li>
            <li>High-temp polymers — HT chamber configurations?</li>
            <li>Outgrown the box — then <a href="/Large-Format-LSAM/index.html">C40 LSAM</a> or <a href="/Robot-Series/index.html">robot</a></li>
          </ol>
          <h2>3. Pair with applications</h2>
          <p>Medical braces → C6/C9 · Furniture shells → C9/C12 FGF · Fixtures → C6–C12 · Architecture → C16 / LSAM. Full matrix: <a href="/compare.html">platform comparison</a> · <a href="/articles/industrial-3d-printer-application-scenarios-20261111.html">scenarios</a>.</p>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/contact.html">Get a series recommendation</a>
            <a class="btn" href="/compare.html">Compare table</a>
          </div>`,
  },
  {
    ISO: "2026-11-15",
    DISPLAY: "15 Nov, 2026",
    FILENAME: "hybrid-fdm-fgf-production-cell-20261115.html",
    SLUG: "hybrid-fdm-fgf-production-cell-20261115",
    title: "Hybrid FDM + FGF Production Cells: Run Detail and Bulk Polymer on One Shop Floor",
    excerpt:
      "How factories combine enclosed filament FDM for precision with pellet FGF for bulk fills — shared drying, compressor-free auto feed options, and a layout that raises throughput without doubling utilities.",
    body: `
          <p>One technology rarely covers every job. <strong>Hybrid cells</strong> keep enclosed <strong>FDM</strong> for fine medical and housing features, and add <strong>pellet FGF</strong> for bulky fixtures and furniture shells — the pattern we see most in QS source-factory deployments.</p>
          <h2>1. Why hybrid beats “one big machine”</h2>
          <ul>
            <li>Filament wins thin walls, logos, and brace detail</li>
            <li>Pellets win kg throughput and material cost</li>
            <li>Shared operators and spare parts across C-series platforms</li>
          </ul>
          <h2>2. Utilities that stay simple</h2>
          <p>QS pellet platforms support <strong>auto suction without a dedicated air compressor</strong> for basic feed — useful when the FDM side already fills the electrical budget. Still plan dryers sized to daily kg for both filament and pellets.</p>
          <h2>3. Example layouts</h2>
          <ol>
            <li><strong>Brace lab</strong> — C6/C9 FDM + small FGF for shell blanks</li>
            <li><strong>Furniture studio</strong> — C9/C12 FGF + FDM for inserts</li>
            <li><strong>Job shop</strong> — C12 FGF fixtures + FDM prototypes side by side</li>
          </ol>
          <p>Factory story: <a href="/articles/industrial-pellet-3d-printer-source-factory-20261106.html">source factory overview</a> · series picker: <a href="/articles/choose-c6-c9-c12-c16-series-guide-20261114.html">C6–C16 guide</a>.</p>
          <h2>4. Next step</h2>
          <p><a href="/contact.html">Send your part list</a> — we recommend a hybrid pair and send a QS-branded quote pack (no third-party PDFs).</p>
          <div class="hero-cta" style="margin-top:24px">
            <a class="btn btn-primary" href="/contact.html">Design a hybrid cell</a>
            <a class="btn" href="/Industrial-3D-Printers/index.html">View platforms</a>
          </div>`,
  },
];

function buildOne(post) {
  const cover = `/assets/articles/generated/${post.SLUG}.webp`;
  const absCover = path.join(ROOT, cover.replace(/^\//, ""));
  if (!fs.existsSync(absCover)) {
    throw new Error(`Missing cover: ${cover}`);
  }

  const bodyHtml = `
          <figure class="article-hero-image">
            <img src="${cover}" width="960" height="540" alt="${esc(post.title)}" loading="eager" decoding="async" />
          </figure>
          ${post.body}`;

  const keywords = articleSeoFromTitle(post.title, post.excerpt);
  const canonicalPath = `articles/${post.FILENAME}`;
  const meta = resolveSeoMeta({
    pageKey: "article",
    lang: "en",
    title: `${post.title} | QS3Dmachine`,
    description: post.excerpt,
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
      { name: post.title, url: `/${canonicalPath}` },
    ],
    jsonLdExtra: jsonLdArticle({
      title: post.title,
      description: post.excerpt,
      url: `${SITE_URL}/${canonicalPath}`,
      datePublished: post.ISO,
      image: cover,
    }),
    body: `<main>
  <section class="hero">
    <div class="container">
      <span class="eyebrow">News &amp; Knowledge</span>
      <h1>${esc(post.title)}</h1>
      <p class="lead">${post.DISPLAY}</p>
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
  fs.writeFileSync(path.join(ARTICLES_DIR, post.FILENAME), html, "utf8");
  return {
    title: post.title,
    date: post.DISPLAY,
    filename: post.FILENAME,
    excerpt: post.excerpt,
    img: cover,
  };
}

const entries = posts.map(buildOne);
let index = fs.existsSync(INDEX_PATH) ? JSON.parse(fs.readFileSync(INDEX_PATH, "utf8")) : [];
const names = new Set(entries.map((e) => e.filename));
index = index.filter((a) => !names.has(a.filename));
// Newest first: reverse chronological (15,14,13,12)
index = [...entries].reverse().concat(index);
fs.writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2) + "\n", "utf8");
fs.writeFileSync(LAST_RUN, "2026-11-15\n", "utf8");

console.log("Catch-up articles:", entries.map((e) => e.filename).join(", "));
console.log("Index items:", index.length);
