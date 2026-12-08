/**
 * B2B resource pages: downloads (request-only), series compare, applications, support.
 */
import { esc } from "./layout.mjs";
import { categoryPageHref, getUi, relPage } from "./ui-strings.mjs";

const SERIES_COMPARE = [
  {
    slug: "C6-Series",
    name: "C6",
    tech: "FDM / FGF / HT",
    volume: "≈ 450 × 450 × 500 mm class",
    best: "Lab, medical braces, compact production cells"
  },
  {
    slug: "C9-Series",
    name: "C9",
    tech: "FDM / FGF / HT",
    volume: "≈ 900 mm-class enclosed",
    best: "Furniture fixtures, orthotics, mid-size tooling"
  },
  {
    slug: "C12-Series",
    name: "C12",
    tech: "FDM / FGF",
    volume: "≈ 1200 × 1000 mm class",
    best: "Production parts, larger interiors, hand boards"
  },
  {
    slug: "C16-Series",
    name: "C16",
    tech: "FGF",
    volume: "Large enclosed pellet platform",
    best: "Architectural fills, industrial FGF parts"
  },
  {
    slug: "Large-Format-LSAM",
    name: "C40 LSAM",
    tech: "LSAM gantry",
    volume: "Meter-scale gantry",
    best: "Composite tooling, large molds"
  },
  {
    slug: "Robot-Series",
    name: "Robot cell",
    tech: "6-axis + pellet head",
    volume: "Reach + external axes",
    best: "Non-planar paths, hybrid print/mill"
  }
];

const APPLICATIONS = [
  {
    title: "Medical braces & orthotics",
    hrefArticle: "articles/pellet-drying-auto-feed-medical-brace-20261109.html",
    hrefProduct: "C6-Series",
    blurb:
      "Patient-specific braces and orthotic shells on enclosed cells — chamber control for engineering polymers, pellet economics for bulk volume."
  },
  {
    title: "Home & furniture design",
    hrefArticle: "articles/3d-printed-furniture-buyer-guide-20261102.html",
    hrefProduct: "C9-Series",
    blurb:
      "Seat shells, parametric fixtures, and short-run interiors — enclosed FDM for detail, FGF for polymer volume."
  },
  {
    title: "Product hand boards (prototypes)",
    hrefArticle: "articles/industrial-3d-printer-application-scenarios-20261111.html",
    hrefProduct: "C12-Series",
    blurb:
      "Appearance and assembly prototypes for housings and consumer products — faster loops than waiting on soft tooling."
  },
  {
    title: "Jigs, fixtures & shop tooling",
    hrefArticle: "articles/industrial-3d-printer-application-scenarios-20261111.html",
    hrefProduct: "C9-Series",
    blurb:
      "Drill guides, nest fixtures, and assembly jigs printed overnight for the production line — FGF when parts are large and polymer-heavy."
  },
  {
    title: "Product models & presentation pieces",
    hrefArticle: "articles/3d-printed-sculpture-lsam-guide-20261102.html",
    hrefProduct: "C6-Series",
    blurb:
      "Sales models, training cutaways, and showroom pieces — scale up to FGF / LSAM / robot for sculpture-size installs."
  },
  {
    title: "Composite tooling & industrial production",
    hrefArticle: "articles/robot-additive-cell-buyer-guide-20261104.html",
    hrefProduct: "Robot-Series",
    blurb:
      "Layup molds, fixtures, and hybrid cells — pellet economics with gantry or robot reach."
  }
];

const SUPPORT_STEPS = [
  {
    n: "01",
    title: "Process & part review",
    points: ["CAD envelope and material shortlist", "FDM vs FGF vs LSAM recommendation", "Throughput and cost-per-part estimate"]
  },
  {
    n: "02",
    title: "Equipment selection",
    points: ["Series and head sizing (P18–P55)", "Chamber / bed temperature window", "Utilities and floor-plan advice"]
  },
  {
    n: "03",
    title: "Delivery & commissioning",
    points: ["Factory acceptance / packing", "On-site installation & dry-run", "Operator training on print workflow"]
  },
  {
    n: "04",
    title: "After-sales support",
    points: ["Remote diagnostics and parts", "Process tuning for new materials", "Upgrade paths (heads, chamber, robot tools)"]
  }
];

export const APPLICATION_FAQS = [
  {
    q: "Which QS machine fits medical braces?",
    a: "Start with enclosed C6 or C9 cells for orthotics and braces; use filament mode for fine features and pellet FGF when shells are bulky.",
  },
  {
    q: "Can one printer cover prototypes and fixtures?",
    a: "Yes — many shops run C9–C12 enclosed platforms for hand boards by day and print jigs overnight on the same cell.",
  },
  {
    q: "When do I need LSAM or a robot cell?",
    a: "When envelopes exceed enclosed series, or you need non-planar paths / hybrid print-mill — see C40 LSAM and robot series.",
  },
];

export function downloadsPageBody(lang = "en") {
  const ui = getUi(lang);
  return `<main>
  <section class="section">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="${relPage("index.html", lang)}">${esc(ui.common.home)}</a><span>/</span><span>Downloads</span>
      </nav>
      <div class="section-head section-head-left">
        <p class="section-label">Resources</p>
        <h1>Request product documents</h1>
        <p>Public PDF catalogues are offline while we publish QS3Dmachine-branded materials only. Email us for series specs, build volumes, and a quote pack matched to your parts.</p>
      </div>
      <div class="download-request-box">
        <ul class="list checklist">
          <li>Enclosed FDM / FGF series overview (C6–C16)</li>
          <li>Pellet head options (P18–P55) and LSAM / robot cells</li>
          <li>Filament extrusion line layout notes</li>
        </ul>
        <div class="hero-cta" style="margin-top:24px">
          <a class="btn btn-primary" href="${relPage("contact.html", lang)}">Request documents</a>
          <a class="btn" href="${relPage("compare.html", lang)}">Compare platforms</a>
          <a class="btn" href="${relPage("products.html", lang)}">${esc(ui.nav.products)}</a>
        </div>
      </div>
    </div>
  </section>
</main>`;
}

export function comparePageBody(lang = "en") {
  const ui = getUi(lang);
  const rows = SERIES_COMPARE.map(
    (s) => `<tr>
      <th scope="row"><a href="${categoryPageHref(s.slug, lang)}">${esc(s.name)}</a></th>
      <td>${esc(s.tech)}</td>
      <td>${esc(s.volume)}</td>
      <td>${esc(s.best)}</td>
    </tr>`
  ).join("");
  return `<main>
  <section class="section">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="${relPage("index.html", lang)}">${esc(ui.common.home)}</a><span>/</span>
        <a href="${relPage("products.html", lang)}">${esc(ui.nav.products)}</a><span>/</span><span>Compare</span>
      </nav>
      <div class="section-head section-head-left">
        <p class="section-label">${esc(ui.nav.products)}</p>
        <h1>Platform comparison</h1>
        <p>Quick guide to pick enclosed cells, large FGF, gantry LSAM, or robot additive — then open the series page for full specs.</p>
      </div>
      <div class="spec-table-wrap">
        <table class="spec-table compare-table">
          <thead>
            <tr><th scope="col">Series</th><th scope="col">Technology</th><th scope="col">Build class</th><th scope="col">Typical fit</th></tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <div class="hero-cta" style="margin-top:28px">
        <a class="btn btn-primary" href="${relPage("contact.html", lang)}">Request a quote pack</a>
        <a class="btn" href="${relPage("products.html", lang)}">${esc(ui.nav.products)}</a>
      </div>
    </div>
  </section>
</main>`;
}

export function applicationsPageBody(lang = "en") {
  const ui = getUi(lang);
  const cards = APPLICATIONS.map((a) => {
    const articleHref = `/${a.hrefArticle}`;
    return `<article class="application-card">
      <h3>${esc(a.title)}</h3>
      <p>${esc(a.blurb)}</p>
      <div class="application-card-links">
        <a href="${categoryPageHref(a.hrefProduct, lang)}">View platforms →</a>
        <a href="${esc(articleHref)}">Buyer guide →</a>
      </div>
    </article>`;
  }).join("");
  const faqHtml = APPLICATION_FAQS.map(
    (f) => `<details class="seo-faq-item"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`
  ).join("");
  return `<main>
  <section class="section">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="${relPage("index.html", lang)}">${esc(ui.common.home)}</a><span>/</span><span>Applications</span>
      </nav>
      <div class="section-head section-head-left">
        <p class="section-label">Industries</p>
        <h1>Industrial 3D printer applications</h1>
        <p>Medical braces, home design, product hand boards, jigs &amp; fixtures, presentation models, and composite tooling — with platform and guide links.</p>
      </div>
      <div class="application-grid">${cards}</div>
      <div class="seo-faq" style="margin-top:40px">
        <h2>Application FAQ</h2>
        ${faqHtml}
      </div>
    </div>
  </section>
</main>`;
}

export function supportPageBody(lang = "en") {
  const ui = getUi(lang);
  const steps = SUPPORT_STEPS.map(
    (s) => `<article class="support-step">
      <span class="support-step-n">${esc(s.n)}</span>
      <h3>${esc(s.title)}</h3>
      <ul>${s.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
    </article>`
  ).join("");
  return `<main>
  <section class="section">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="${relPage("index.html", lang)}">${esc(ui.common.home)}</a><span>/</span><span>Support</span>
      </nav>
      <div class="section-head section-head-left">
        <p class="section-label">Service</p>
        <h1>Support &amp; delivery process</h1>
        <p>From material and envelope review through commissioning and process support — the workflow international buyers expect on industrial AM sites.</p>
      </div>
      <div class="support-steps">${steps}</div>
      <div class="hero-cta" style="margin-top:32px">
        <a class="btn btn-primary" href="${relPage("contact.html", lang)}">Start a project review</a>
        <a class="btn" href="${relPage("compare.html", lang)}">Compare platforms</a>
      </div>
    </div>
  </section>
</main>`;
}

export function catalogCtaHtml(lang = "en") {
  return `<div class="catalog-cta-bar">
    <div>
      <strong>Need a quote pack or series specs?</strong>
      <span>We send QS3Dmachine-branded documents on request — no public third-party PDFs.</span>
    </div>
    <a class="btn btn-primary" href="${relPage("contact.html", lang)}">Request documents</a>
  </div>`;
}
