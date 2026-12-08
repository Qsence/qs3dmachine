#!/usr/bin/env node
/**
 * Rebuild English product surface from data/industrial-3d-catalog.json (brochure).
 * Run: node build-3d-product-site.mjs
 */
import fs from "node:fs";
import path from "node:path";
import {
  CATEGORY_SLUGS,
  LEGACY_FOOD_CATEGORY_SLUGS,
  SIDEBAR_NAV
} from "./categories.mjs";
import { esc, jsonLdProduct, pageShell } from "./layout.mjs";
import { categoryLabel, getUi, relPage } from "./ui-strings.mjs";
import { categorySidebarHtml } from "./build-products-page.mjs";

const ROOT = process.cwd();
const catalog = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data/industrial-3d-catalog.json"), "utf8")
);
const productById = new Map(catalog.products.map((p) => [p.id, p]));

function specTableHtml(product) {
  const variants = product.variants || [];
  if (!product.specs?.length) return "";
  const head = variants.map((v) => `<th scope="col">${esc(v)}</th>`).join("");
  const rows = product.specs
    .map((row) => {
      const cells = variants
        .map((v) => `<td>${esc(row[v] || "—")}</td>`)
        .join("");
      return `<tr><th scope="row">${esc(row.label)}</th>${cells}</tr>`;
    })
    .join("");
  return `<div class="spec-table-wrap">
  <table class="spec-table">
    <thead><tr><th scope="col">Parameter</th>${head}</tr></thead>
    <tbody>${rows}</tbody>
  </table>
</div>`;
}

function productDetailBody(product) {
  const highlights = (product.highlights || [])
    .map((h) => `<li>${esc(h)}</li>`)
    .join("");
  return `<main>
  <section class="product-detail-hero">
    <div class="container product-detail-grid">
      <div class="product-detail-copy">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="/products.html">Products</a><span>/</span>
          <a href="/${product.series}/index.html">${esc(product.series.replace(/-/g, " "))}</a><span>/</span>
          <span>${esc(product.title)}</span>
        </nav>
        <p class="eyebrow">${esc(product.series.replace(/-/g, " "))}</p>
        <h1>${esc(product.title)}</h1>
        <p class="lead">${esc(product.description || product.tagline || "")}</p>
        <div class="hero-cta">
          <a class="btn btn-primary" href="/contact.html">Request a quote</a>
          <a class="btn btn-ghost" href="/${product.series}/index.html">More in series</a>
        </div>
      </div>
      <figure class="product-detail-media">
        <img src="${esc(product.image)}" alt="${esc(product.title)}" loading="eager" decoding="async" />
      </figure>
    </div>
  </section>
  <section class="section product-detail-body">
    <div class="container product-detail-sections">
      ${
        highlights
          ? `<div class="card product-highlights">
        <h2>Key features</h2>
        <ul class="list checklist">${highlights}</ul>
      </div>`
          : ""
      }
      <div class="card">
        <h2>Technical specifications</h2>
        ${specTableHtml(product)}
      </div>
    </div>
  </section>
</main>`;
}

function writeProductPage(product) {
  const title = `${product.title} | Industrial 3D Printer | QSfoodmach`;
  const description = product.tagline || product.description || product.title;
  const canonical = `products/${product.id}.html`;
  const html = pageShell({
    title,
    description,
    active: "products.html",
    categorySlug: product.series,
    body: productDetailBody(product),
    canonicalPath: canonical,
    pageKey: "products.html",
    keywords: `${product.title}, FDM, FGF, LSAM, industrial 3D printer, pellet 3D printer`,
    seoType: "product",
    jsonLdExtra: jsonLdProduct({
      name: product.title,
      description,
      url: `https://qsfoodmach.com/${canonical}`,
      image: product.image.startsWith("http") ? product.image : `https://qsfoodmach.com${product.image}`
    })
  });
  fs.writeFileSync(path.join(ROOT, "products", `${product.id}.html`), html, "utf8");
}

function categoryProducts(slug) {
  const ids = catalog.seriesMap[slug] || [];
  return ids.map((id) => productById.get(id)).filter(Boolean);
}

function categoryIndexBody(slug, products) {
  const ui = getUi("en");
  const title = categoryLabel(ui, slug);
  const intro =
    slug === "Filament-Extruder"
      ? "3D filament extrusion lines and pellet auxiliary systems — full catalog coming soon. Contact us for early specifications."
      : slug === "Industrial-3D-Printers"
        ? "FDM, FGF, and LSAM platforms from compact C6 cells to C40 gantry and robot production lines."
        : `Browse ${title} models with brochure-accurate specifications.`;

  const grid = products
    .map(
      (p) => `<article class="product-card">
    <a class="product-card-media" href="/products/${p.id}.html">
      <img src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy" decoding="async" />
      <span class="product-card-overlay">View details</span>
    </a>
    <div class="product-card-body">
      <h3><a href="/products/${p.id}.html">${esc(p.title)}</a></h3>
      <p class="product-card-meta">${esc(p.tagline || "")}</p>
      <a class="product-more" href="/products/${p.id}.html">View details <span aria-hidden="true">→</span></a>
    </div>
  </article>`
    )
    .join("");

  const extruderTeaser =
    slug === "Filament-Extruder"
      ? `<div class="notice-card">
      <h2>Coming soon</h2>
      <p>We are preparing dedicated 3D filament extruder product pages. The brochure already includes granular auxiliary equipment (dryers, feeders, three-in-one units) — share your extruder datasheet when ready and we will publish full specs here.</p>
      <p><img src="/assets/catalog/auxiliary.jpg" alt="Pellet auxiliary drying and feeding equipment preview" loading="lazy" decoding="async" /></p>
    </div>`
      : "";

  return `<main>
  <section class="section category-page">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="/index.html">${esc(ui.common.home)}</a><span>/</span>
        <a href="/products.html">${esc(ui.nav.products)}</a><span>/</span>
        <span>${esc(title)}</span>
      </nav>
      <div class="category-layout">
        ${categorySidebarHtml(slug, 0, "en")}
        <div class="category-main">
          <h1>${esc(title)}</h1>
          <p class="category-intro">${esc(intro)}</p>
          ${extruderTeaser}
          ${grid ? `<div class="product-grid">${grid}</div>` : ""}
        </div>
      </div>
    </div>
  </section>
</main>`;
}

function writeCategoryPage(slug) {
  const products =
    slug === "Industrial-3D-Printers"
      ? catalog.products.filter((p) => p.series !== "Printing-Materials" && !p.id.startsWith("p"))
      : slug === "Filament-Extruder"
        ? []
        : categoryProducts(slug);
  const ui = getUi("en");
  const title = `${categoryLabel(ui, slug)} | QSfoodmach`;
  const description =
    slug === "Filament-Extruder"
      ? "3D filament extruder equipment — specifications publishing soon."
      : `${categoryLabel(ui, slug)} industrial 3D printers — FDM, FGF, LSAM.`;
  const dir = path.join(ROOT, slug);
  fs.mkdirSync(dir, { recursive: true });
  const html = pageShell({
    title,
    description,
    active: "products.html",
    categorySlug: slug,
    body: categoryIndexBody(slug, products),
    canonicalPath: `${slug}/index.html`,
    pageKey: "products.html"
  });
  fs.writeFileSync(path.join(dir, "index.html"), html, "utf8");
}

function homepageBody() {
  const featured = ["c6-fgf", "c9-fdm", "c12-fgf", "c16-fgf", "c40-lsam", "robot-series"]
    .map((id) => productById.get(id))
    .filter(Boolean);
  const cards = featured
    .map(
      (p) => `<a class="home-product-card" href="/products/${p.id}.html">
      <img src="${esc(p.image)}" alt="" loading="lazy" decoding="async" />
      <div><h3>${esc(p.title)}</h3><p>${esc(p.tagline || "")}</p></div>
    </a>`
    )
    .join("");

  const seriesLinks = SIDEBAR_NAV[0].children
    .map(
      (c) => `<a class="chip-link" href="/${c.slug}/index.html">${esc(c.label)}</a>`
    )
    .join("");

  return `<main>
  <section class="home-hero-3d">
    <div class="container home-hero-3d-inner">
      <div class="home-hero-3d-copy">
        <p class="eyebrow">FDM · FGF · LSAM</p>
        <h1>Industrial-grade 3D printing equipment</h1>
        <p class="lead">Ultra-large, ultra-high-speed enclosed platforms for aerospace, automotive, medical, architecture, and production tooling — plus pellet and robot integration.</p>
        <div class="hero-cta">
          <a class="btn btn-primary" href="/products.html">Explore products</a>
          <a class="btn btn-ghost" href="/contact.html">Talk to engineering</a>
        </div>
        <div class="hero-stats">
          <div><strong>10+</strong><span>Years R&amp;D</span></div>
          <div><strong>5000+</strong><span>Units delivered</span></div>
          <div><strong>6000</strong><span>Unit capacity / yr</span></div>
        </div>
      </div>
      <div class="home-hero-3d-visual">
        <img src="/assets/catalog/hero.jpg" alt="Industrial 3D printer lineup" width="960" height="540" loading="eager" decoding="async" />
      </div>
    </div>
  </section>
  <section class="section home-pillars">
    <div class="container pillar-grid">
      <article class="pillar-card"><h3>Enclosed production</h3><p>Stable chamber temperature for warp control and layer strength on engineering materials.</p></article>
      <article class="pillar-card"><h3>Pellet &amp; filament</h3><p>FGF pellet lines cut material cost; FDM lines deliver fine detail up to 600&nbsp;mm/s.</p></article>
      <article class="pillar-card"><h3>Meter-scale LSAM</h3><p>C40 gantry and robot cells with P-series heads for composite tooling.</p></article>
    </div>
  </section>
  <section class="section">
    <div class="container">
      <div class="section-head">
        <h2>Product series</h2>
        <p class="section-lead">From C6 bench-scale cells to C16 and C40 factory platforms.</p>
      </div>
      <div class="chip-row">${seriesLinks}</div>
      <div class="home-product-grid">${cards}</div>
    </div>
  </section>
  <section class="section home-markets">
    <div class="container home-markets-grid">
      <div>
        <h2>Markets we serve</h2>
        <ul class="market-list">
          <li>Aerospace &amp; aviation composite tooling</li>
          <li>Automotive jigs, fixtures, and prototypes</li>
          <li>Medical protective gear and custom devices</li>
          <li>Architecture, art, and large-format displays</li>
          <li>Industrial molds, inspection fixtures, and end-use parts</li>
        </ul>
      </div>
      <figure class="home-markets-photo">
        <img src="/assets/catalog/company.jpg" alt="Manufacturing facility" loading="lazy" decoding="async" />
      </figure>
    </div>
  </section>
  <section class="section home-dual-category">
    <div class="container dual-category-grid">
      <a class="dual-category-card" href="/Industrial-3D-Printers/index.html">
        <h3>Industrial 3D printers</h3>
        <p>C6 – C16 FDM/FGF, C40 LSAM, robot lines, print heads, materials.</p>
        <span class="text-link">View lineup →</span>
      </a>
      <a class="dual-category-card dual-category-card-muted" href="/Filament-Extruder/index.html">
        <h3>3D filament extruder</h3>
        <p>Extrusion lines and pellet auxiliary equipment — catalog section in progress.</p>
        <span class="text-link">Preview →</span>
      </a>
    </div>
  </section>
</main>`;
}

function productsHubBody() {
  const ui = getUi("en");
  const cards = SIDEBAR_NAV.map((item) => {
    const cover =
      item.slug === "Filament-Extruder"
        ? "/assets/catalog/auxiliary.jpg"
        : "/assets/catalog/hero.jpg";
    return `<a class="category-card" href="/${item.slug}/index.html">
      <img src="${cover}" alt="${esc(categoryLabel(ui, item.slug))}" loading="lazy" decoding="async" />
      <div class="category-card-body">
        <h3>${esc(categoryLabel(ui, item.slug))}</h3>
        <span>View range →</span>
      </div>
    </a>`;
  }).join("");

  return `<main>
  <section class="section category-page">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="/index.html">${esc(ui.common.home)}</a><span>/</span><span>${esc(ui.nav.products)}</span>
      </nav>
      <div class="category-layout">
        ${categorySidebarHtml("", 0, "en")}
        <div class="category-main">
          <h1>${esc(ui.nav.products)}</h1>
          <p class="category-intro">Two core lines: industrial 3D printing platforms and 3D filament extrusion (publishing soon).</p>
          <div class="category-card-grid">${cards}</div>
        </div>
      </div>
    </div>
  </section>
</main>`;
}

function removeLegacyFoodSurface() {
  for (const slug of LEGACY_FOOD_CATEGORY_SLUGS) {
    const dir = path.join(ROOT, slug);
    if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
  }
  const productsDir = path.join(ROOT, "products");
  if (!fs.existsSync(productsDir)) fs.mkdirSync(productsDir, { recursive: true });
  for (const f of fs.readdirSync(productsDir)) {
    if (!f.endsWith(".html")) continue;
    const id = f.replace(/\.html$/, "");
    if (!productById.has(id)) fs.unlinkSync(path.join(productsDir, f));
  }
}

function main() {
  removeLegacyFoodSurface();
  fs.mkdirSync(path.join(ROOT, "products"), { recursive: true });

  for (const product of catalog.products) writeProductPage(product);

  for (const slug of CATEGORY_SLUGS) writeCategoryPage(slug);

  const homeHtml = pageShell({
    title: "Industrial 3D Printers & Filament Extrusion | QSfoodmach",
    description:
      "Industrial FDM, FGF, and LSAM 3D printing platforms — C6 to C40, robot cells, pellet print heads. 3D filament extruder line coming soon.",
    active: "index.html",
    body: homepageBody(),
    canonicalPath: "index.html",
    pageKey: "index.html",
    keywords: "industrial 3D printer, FGF pellet printer, LSAM, large format 3D printing, FDM, 3D filament extruder"
  });
  fs.writeFileSync(path.join(ROOT, "index.html"), homeHtml, "utf8");

  const productsHtml = pageShell({
    title: "Products | Industrial 3D Printing | QSfoodmach",
    description: "Browse industrial 3D printers by series and our upcoming 3D filament extruder catalog.",
    active: "products.html",
    body: productsHubBody(),
    canonicalPath: "products.html",
    pageKey: "products.html"
  });
  fs.writeFileSync(path.join(ROOT, "products.html"), productsHtml, "utf8");

  console.log("3D product site rebuilt:", catalog.products.length, "products,", CATEGORY_SLUGS.length, "categories");
}

main();
