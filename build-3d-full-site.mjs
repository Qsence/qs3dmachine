#!/usr/bin/env node
/**
 * Full 3D pivot: all languages, static pages, products, cleanup legacy food URLs.
 */
import fs from "node:fs";
import path from "node:path";
import { aboutPageBody } from "./build-about-page.mjs";
import { CASE_FAQS, casePageBody } from "./build-case-page.mjs";
import { contactPageBody } from "./build-contact-page.mjs";
import { buildAllNewsPages } from "./build-news-page.mjs";
import { categorySidebarHtml } from "./build-products-page.mjs";
import {
  APPLICATION_FAQS,
  applicationsPageBody,
  catalogCtaHtml,
  comparePageBody,
  downloadsPageBody,
  supportPageBody
} from "./build-resources-pages.mjs";
import { workshopsPageBody } from "./build-workshops-page.mjs";
import {
  CATEGORY_SLUGS,
  LEGACY_FOOD_CATEGORY_SLUGS,
  SIDEBAR_NAV
} from "./categories.mjs";
import { CONTACT_WHATSAPP_DISPLAY, CONTACT_WHATSAPP_URL, productInquiryHtml } from "./contact-section.mjs";
import { esc, jsonLdProduct, pageShell } from "./layout.mjs";
import { LANGUAGES } from "./languages.mjs";
import { CATEGORY_VISUALS, applyProductImages } from "./product-images.mjs";
import { BRAND_NAME } from "./seo.mjs";
import { SITE_URL } from "./site-config.mjs";
import { categoryLabel, categoryPageHref, getUi, relPage } from "./ui-strings.mjs";

const ROOT = process.cwd();
const catalog = JSON.parse(
  fs.readFileSync(path.join(ROOT, "data/industrial-3d-catalog.json"), "utf8")
);
applyProductImages(catalog);
const productById = new Map(catalog.products.map((p) => [p.id, p]));
const about3d = JSON.parse(fs.readFileSync(path.join(ROOT, "data/about-3d.json"), "utf8"));

function specTableHtml(product) {
  const variants = product.variants || [];
  if (!product.specs?.length) return "";
  const head = variants.map((v) => `<th scope="col">${esc(v)}</th>`).join("");
  const rows = product.specs
    .map((row) => {
      const cells = variants.map((v) => `<td>${esc(row[v] || "—")}</td>`).join("");
      return `<tr><th scope="row">${esc(row.label)}</th>${cells}</tr>`;
    })
    .join("");
  return `<div class="spec-table-wrap"><table class="spec-table"><thead><tr><th scope="col">Parameter</th>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

function productDetailBody(product, lang, depth) {
  const ui = getUi(lang);
  const highlights = (product.highlights || []).map((h) => `<li>${esc(h)}</li>`).join("");
  const seriesHref = categoryPageHref(product.series, lang);
  const waText = encodeURIComponent(
    `Hi QS3Dmachine, I'm interested in ${product.title}. Please send specs and a quote.`
  );
  const waHref = `${CONTACT_WHATSAPP_URL}?text=${waText}`;
  return `<main>
  <section class="product-detail-hero">
    <div class="container product-detail-grid">
      <div class="product-detail-copy">
        <nav class="breadcrumb" aria-label="Breadcrumb">
          <a href="${relPage("products.html", lang)}">${esc(ui.nav.products)}</a><span>/</span>
          <a href="${seriesHref}">${esc(categoryLabel(ui, product.series))}</a><span>/</span>
          <span>${esc(product.title)}</span>
        </nav>
        <p class="eyebrow">${esc(categoryLabel(ui, product.series))}</p>
        <h1>${esc(product.title)}</h1>
        <p class="lead">${esc(product.description || product.tagline || "")}</p>
        <div class="hero-cta">
          <a class="btn btn-primary" href="#inquire">Request a quote</a>
          <a class="btn btn-whatsapp" href="${waHref}" target="_blank" rel="nofollow noopener">WhatsApp ${CONTACT_WHATSAPP_DISPLAY}</a>
          <a class="btn btn-ghost" href="${seriesHref}">More in series</a>
        </div>
      </div>
      <figure class="product-detail-media">
        <img src="${esc(product.image)}" alt="${esc(product.title)}" loading="eager" decoding="async" />
      </figure>
    </div>
  </section>
  <section class="section product-detail-body">
    <div class="container product-detail-sections">
      ${highlights ? `<div class="card product-highlights"><h2>Key features</h2><ul class="list checklist">${highlights}</ul></div>` : ""}
      <div class="card"><h2>Technical specifications</h2>${specTableHtml(product)}</div>
      ${catalogCtaHtml(lang)}
    </div>
  </section>
  ${productInquiryHtml(product, lang, { formId: `productInquiry_${product.id}` })}
</main>`;
}

function homeCopy(ui) {
  return ui.home || getUi("en").home || {};
}

function newsItemsForLang(lang) {
  const code = lang === "en" ? "en" : lang;
  const p = path.join(ROOT, "data", `news-${code}.json`);
  if (!fs.existsSync(p)) return [];
  try {
    return JSON.parse(fs.readFileSync(p, "utf8"));
  } catch {
    return [];
  }
}

function homepageBody(lang) {
  const ui = getUi(lang);
  const h = homeCopy(ui);
  const p = (id) => productById.get(id);
  const img = (id) => esc(p(id)?.image || CATEGORY_VISUALS.hero);
  const newsCards = newsItemsForLang(lang)
    .slice(0, 4)
    .map(
      (n) => `<a class="tpm-news-card" href="${esc(n.href)}">
      <img src="${esc(n.img || CATEGORY_VISUALS.news)}" alt="${esc(n.title || "QS3Dmachine news")}" loading="lazy" decoding="async" />
      <div><time>${esc(n.date)}</time><h3>${esc(n.title)}</h3><p>${esc(n.excerpt || "")}</p></div>
    </a>`
    )
    .join("");
  return `<main>
  <section class="tpm-hero tpm-hero--full" style="--tpm-hero-bg: url('${CATEGORY_VISUALS.hero}')" aria-label="${esc(h.heroTitle || "Industrial 3D printers")}">
    <div class="container tpm-hero-inner">
      <p class="tpm-hero-brand">${esc(BRAND_NAME)}</p>
      <h1>${esc(h.heroTitle || "Industrial FDM, FGF & LSAM 3D printing equipment")}</h1>
      <p class="tpm-hero-sub">${esc(h.heroSub || "")}</p>
      <div class="hero-cta">
        <a class="btn btn-primary btn-pill" href="${categoryPageHref("Industrial-3D-Printers", lang)}">${esc(h.heroCtaPrimary || ui.nav.products)}</a>
        <a class="btn btn-outline-light btn-pill" href="${relPage("contact.html", lang)}">${esc(h.heroCtaSecondary || ui.headerCta)}</a>
      </div>
    </div>
    <div class="tpm-hero-scroll" aria-hidden="true"><span></span></div>
  </section>

  <section class="showcase-stack">
    <a class="showcase-block reveal" href="${categoryPageHref("C6-Series", lang)}">
      <div class="showcase-block-media">
        <img src="${img("c6-fgf")}" alt="${esc(h.itemPrintersTitle || "Enclosed FDM / FGF")}" loading="lazy" decoding="async" />
      </div>
      <div class="showcase-block-copy">
        <p class="showcase-eyebrow">C6 · C9 · C12 · C16</p>
        <h2>${esc(h.itemPrintersTitle || "Enclosed FDM / FGF")}</h2>
        <p>${esc(h.itemPrintersDesc || "Production platforms for medical, furniture, and industrial parts.")}</p>
        <span class="showcase-cta">${esc(ui.common?.learnMore || "Learn more")} →</span>
      </div>
    </a>
    <a class="showcase-block showcase-block--flip reveal" href="${categoryPageHref("Large-Format-LSAM", lang)}">
      <div class="showcase-block-media">
        <img src="${img("c40-lsam")}" alt="${esc(h.itemLargeTitle || "LSAM & robot cells")}" loading="lazy" decoding="async" />
      </div>
      <div class="showcase-block-copy">
        <p class="showcase-eyebrow">C40 LSAM · Robot</p>
        <h2>${esc(h.itemLargeTitle || "LSAM & robot cells")}</h2>
        <p>${esc(h.itemLargeDesc || "Meter-scale gantries and multi-process robot additive cells.")}</p>
        <span class="showcase-cta">${esc(ui.common?.learnMore || "Learn more")} →</span>
      </div>
    </a>
    <a class="showcase-block reveal" href="${categoryPageHref("Filament-Extruder", lang)}">
      <div class="showcase-block-media">
        <img src="${img("filament-extrusion-line-kbl45-28")}" alt="${esc(h.panelExtrusion || "Filament extrusion")}" loading="lazy" decoding="async" />
      </div>
      <div class="showcase-block-copy">
        <p class="showcase-eyebrow">KBL filament lines</p>
        <h2>${esc(h.panelExtrusion || categoryLabel(ui, "Filament-Extruder"))}</h2>
        <p>${esc(h.extrusionDesc || "Turnkey extrusion through online gauging to winding.")}</p>
        <span class="showcase-cta">${esc(ui.common?.learnMore || "Learn more")} →</span>
      </div>
    </a>
  </section>

  <section class="section tpm-solutions reveal">
    <div class="container">
      <div class="section-head">
        <p class="section-label">${esc(h.solutionsBadge || "3D printers · Materials · Extrusion")}</p>
        <h2>${esc(h.solutionsTitle || "Industrial additive manufacturing solutions")}</h2>
      </div>
      <div class="product-spotlight-grid">
        <a class="spotlight-card" href="${categoryPageHref("C6-Series", lang)}">
          <img src="${img("c6-fgf")}" alt="" loading="lazy" decoding="async" />
          <div><h3>${esc(h.itemPrintersTitle || "Enclosed FDM / FGF")}</h3><p>${esc(h.itemPrintersDesc || "")}</p></div>
        </a>
        <a class="spotlight-card" href="${categoryPageHref("Large-Format-LSAM", lang)}">
          <img src="${img("c40-lsam")}" alt="" loading="lazy" decoding="async" />
          <div><h3>${esc(h.itemLargeTitle || "LSAM & robot cells")}</h3><p>${esc(h.itemLargeDesc || "")}</p></div>
        </a>
        <a class="spotlight-card" href="${categoryPageHref("Pellet-Print-Heads", lang)}">
          <img src="${img("pellet-print-heads")}" alt="" loading="lazy" decoding="async" />
          <div><h3>${esc(h.itemMaterialsTitle || "Heads & materials")}</h3><p>${esc(h.itemMaterialsDesc || "")}</p></div>
        </a>
        <a class="spotlight-card" href="${categoryPageHref("Filament-Extruder", lang)}">
          <img src="${img("filament-extrusion-line-kbl45-28")}" alt="" loading="lazy" decoding="async" />
          <div><h3>${esc(h.panelExtrusion || "Filament lines")}</h3><p>${esc(h.extrusionDesc || "")}</p></div>
        </a>
      </div>
    </div>
  </section>

  <section class="tpm-band reveal">
    <div class="container">
      <h2>${esc(h.applicationsTitle || "Industry applications")}</h2>
      <div class="app-tile-grid">
        <a class="app-tile" href="${relPage("applications.html", lang)}"><span>${esc(h.app1 || "Furniture & interior fixtures")}</span></a>
        <a class="app-tile" href="${relPage("applications.html", lang)}"><span>${esc(h.app2 || "Medical devices & anatomical models")}</span></a>
        <a class="app-tile" href="${relPage("applications.html", lang)}"><span>${esc(h.app3 || "Sculpture & large cultural installations")}</span></a>
      </div>
      <p class="tpm-band-more"><a href="${relPage("applications.html", lang)}">All applications →</a></p>
    </div>
  </section>

  <section class="section section-alt reveal">
    <div class="container">
      <div class="section-head"><h2>${esc(h.newsTitle || ui.nav.news)}</h2></div>
      <div class="tpm-news-grid">${newsCards || `<p class="muted-center"><a href="${relPage("news.html", lang)}">${esc(ui.nav.news)}</a></p>`}</div>
    </div>
  </section>

  <section class="section reveal">
    <div class="container resources-strip resources-strip--dark">
      <div>
        <p class="section-label">Resources</p>
        <h2>${esc(h.resourcesTitle || "Compare, applications & support")}</h2>
        <p>${esc(h.resourcesDesc || "Compare C6–C40 / robot platforms, browse applications, or review our delivery process. Spec packs are sent on request.")}</p>
      </div>
      <div class="resources-strip-links">
        <a class="btn btn-primary" href="${relPage("compare.html", lang)}">Compare platforms</a>
        <a class="btn" href="${relPage("applications.html", lang)}">Applications</a>
        <a class="btn" href="${relPage("support.html", lang)}">Support process</a>
        <a class="btn" href="${relPage("contact.html", lang)}">Request documents</a>
      </div>
    </div>
  </section>
</main>`;
}

function productsHubBody(lang, depth) {
  const ui = getUi(lang);
  const cards = SIDEBAR_NAV.map((item) => {
    const cover =
      item.slug === "Filament-Extruder" ? CATEGORY_VISUALS.hubExtruder : CATEGORY_VISUALS.hubPrinters;
    return `<a class="category-card" href="${categoryPageHref(item.slug, lang)}">
      <img src="${cover}" alt="${esc(categoryLabel(ui, item.slug))}" loading="lazy" decoding="async" />
      <div class="category-card-body"><h3>${esc(categoryLabel(ui, item.slug))}</h3><span>View range →</span></div>
    </a>`;
  }).join("");
  return `<main>
  <section class="section category-page">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="${relPage("index.html", lang)}">${esc(ui.common.home)}</a><span>/</span><span>${esc(ui.nav.products)}</span>
      </nav>
      <div class="category-layout">
        ${categorySidebarHtml("", depth, lang)}
        <div class="category-main">
          <h1>${esc(ui.nav.products)}</h1>
          <p class="category-intro">Industrial 3D printing platforms and 3D filament extrusion production lines.</p>
          <div class="hero-cta" style="margin-bottom:24px">
            <a class="btn btn-primary" href="${relPage("compare.html", lang)}">Compare platforms</a>
            <a class="btn" href="${relPage("contact.html", lang)}">Request documents</a>
          </div>
          <div class="category-card-grid">${cards}</div>
        </div>
      </div>
    </div>
  </section>
</main>`;
}

function categoryIndexBody(slug, products, lang, depth) {
  const ui = getUi(lang);
  const title = categoryLabel(ui, slug);
  const intro =
    slug === "Filament-Extruder"
      ? "3D printing filament extrusion lines with online diameter control and servo winding."
      : slug === "Industrial-3D-Printers"
        ? "FDM, FGF, and LSAM platforms from compact C6 cells to C40 gantry and robot production lines."
        : `Browse ${title} models with published technical specifications.`;
  const grid = products
    .map(
      (p) => `<article class="product-card">
    <a class="product-card-media" href="${relPage(`products/${p.id}.html`, lang)}">
      <img src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy" decoding="async" />
      <span class="product-card-overlay">View details</span>
    </a>
    <div class="product-card-body">
      <h3><a href="${relPage(`products/${p.id}.html`, lang)}">${esc(p.title)}</a></h3>
      <p class="product-card-meta">${esc(p.tagline || "")}</p>
      <a class="product-more" href="${relPage(`products/${p.id}.html`, lang)}">View details →</a>
    </div>
  </article>`
    )
    .join("");
  const extruderTeaser = "";
  return `<main>
  <section class="section category-page">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="${relPage("index.html", lang)}">${esc(ui.common.home)}</a><span>/</span>
        <a href="${relPage("products.html", lang)}">${esc(ui.nav.products)}</a><span>/</span><span>${esc(title)}</span>
      </nav>
      <div class="category-layout">
        ${categorySidebarHtml(slug, depth, lang)}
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

function categoryProducts(slug) {
  return (catalog.seriesMap[slug] || []).map((id) => productById.get(id)).filter(Boolean);
}

function removeLegacyFoodSurface(baseDir) {
  for (const slug of LEGACY_FOOD_CATEGORY_SLUGS) {
    const dir = path.join(baseDir, slug);
    if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true, force: true });
  }
}

function writeProductPagesOnce() {
  const productsDir = path.join(ROOT, "products");
  fs.mkdirSync(productsDir, { recursive: true });
  for (const f of fs.readdirSync(productsDir)) {
    if (!f.endsWith(".html")) continue;
    if (!productById.has(f.replace(/\.html$/, ""))) fs.unlinkSync(path.join(productsDir, f));
  }
  for (const product of catalog.products) {
    const title = `${product.title} | Industrial 3D Printer | QS3Dmachine`;
    const description = product.tagline || product.description || product.title;
    const canonical = `products/${product.id}.html`;
    const html = pageShell({
      title,
      description,
      active: "products.html",
      categorySlug: product.series,
      lang: "en",
      body: productDetailBody(product, "en", 0),
      canonicalPath: canonical,
      pageKey: "products.html",
      keywords: `${product.title}, industrial 3D printer, FDM, FGF, LSAM`,
      seoType: "product",
      ogImage: product.image,
      breadcrumbs: [
        { name: "Home", url: "/" },
        { name: "Products", url: "/products.html" },
        { name: product.title, url: `/${canonical}` },
      ],
      jsonLdExtra: jsonLdProduct({
        name: product.title,
        description,
        url: `${SITE_URL}/${canonical}`,
        image: product.image,
      }),
    });
    fs.writeFileSync(path.join(productsDir, `${product.id}.html`), html, "utf8");
  }
}

function buildLanguage(lang) {
  const depth = lang.path ? 1 : 0;
  const outDir = lang.path ? path.join(ROOT, lang.path) : ROOT;
  fs.mkdirSync(outDir, { recursive: true });
  removeLegacyFoodSurface(outDir);

  for (const slug of CATEGORY_SLUGS) {
    const products =
      slug === "Industrial-3D-Printers"
        ? catalog.products.filter((p) => p.series !== "Printing-Materials" && !/^p\d/.test(p.id))
        : categoryProducts(slug);
    const ui = getUi(lang.code);
    const title = `${categoryLabel(ui, slug)} | QS3Dmachine`;
    const catDir = path.join(outDir, slug);
    fs.mkdirSync(catDir, { recursive: true });
    const html = pageShell({
      title,
      description: `${categoryLabel(ui, slug)} — industrial 3D printing equipment.`,
      active: "products.html",
      depth,
      lang: lang.code,
      categorySlug: slug,
      body: categoryIndexBody(slug, products, lang.code, depth),
      // Language-neutral path — seo.mjs adds lang prefix via relPage/hreflang.
      canonicalPath: `${slug}/index.html`,
      pageKey: "products.html"
    });
    fs.writeFileSync(path.join(catDir, "index.html"), html, "utf8");
  }

  fs.writeFileSync(
    path.join(outDir, "index.html"),
    pageShell({
      title: "Industrial 3D Printers & Filament Extrusion | QS3Dmachine",
      description: "Industrial FDM, FGF & LSAM platforms for furniture, medical devices, sculpture and production — plus filament extrusion lines.",
      active: "index.html",
      depth,
      lang: lang.code,
      body: homepageBody(lang.code),
      canonicalPath: "index.html",
      pageKey: "index.html",
      keywords: "industrial 3D printer,FDM FGF LSAM,filament extrusion,3D printed furniture,medical 3D printing,sculpture 3D printer,QS3Dmachine",
      ogImage: CATEGORY_VISUALS.hero,
      breadcrumbs: [
        { name: "Home", url: lang.code === "en" ? "/" : `/${lang.path || `lang_${lang.code}`}/` },
      ],
      faqs: [
        {
          q: "What industrial 3D printing technologies does QS3Dmachine offer?",
          a: "Enclosed FDM and pellet FGF platforms (C6–C16), C40 LSAM gantries, robot additive cells, P-series pellet heads, and KBL filament extrusion lines.",
        },
        {
          q: "Can pellet FGF printers run without an air compressor?",
          a: "QS pellet platforms are engineered for automatic material suction without a dedicated shop air compressor for basic feed — confirm dryer and hopper pairing for your daily kg.",
        },
        {
          q: "Which applications fit these machines?",
          a: "Medical braces and orthotics, furniture and interior design, product prototypes, jigs and fixtures, presentation models, sculpture and composite tooling.",
        },
      ],
    }),
    "utf8"
  );

  fs.writeFileSync(
    path.join(outDir, "products.html"),
    pageShell({
      title: "Products | Industrial 3D Printing | QS3Dmachine",
      description: "Browse industrial 3D printers, LSAM gantries, robot cells and filament extruder lines.",
      active: "products.html",
      depth,
      lang: lang.code,
      body: productsHubBody(lang.code, depth),
      canonicalPath: "products.html",
      pageKey: "products.html"
    }),
    "utf8"
  );

  fs.writeFileSync(
    path.join(outDir, "about.html"),
    pageShell({
      title: `${getUi(lang.code).nav.about} | QS3Dmachine`,
      description: "Industrial FDM, FGF, and LSAM 3D printing equipment manufacturer in Foshan, China.",
      active: "about.html",
      depth,
      lang: lang.code,
      body: aboutPageBody(depth, lang.code, about3d),
      canonicalPath: "about.html",
      pageKey: "about.html"
    }),
    "utf8"
  );

  fs.writeFileSync(
    path.join(outDir, "case.html"),
    pageShell({
      title: `${getUi(lang.code).nav.case} | Industrial 3D Printing Applications | QS3Dmachine`,
      description: "Application gallery — medical braces, furniture, prototypes, fixtures, FGF, FDM, LSAM and robotics.",
      active: "case.html",
      depth,
      lang: lang.code,
      body: casePageBody(depth, lang.code),
      canonicalPath: "case.html",
      pageKey: "case.html",
      faqs: CASE_FAQS,
      breadcrumbs: [
        { name: "Home", url: lang.code === "en" ? "/" : `/${lang.path || `lang_${lang.code}`}/` },
        { name: getUi(lang.code).nav.case, url: lang.code === "en" ? "/case.html" : `/${lang.path || `lang_${lang.code}`}/case.html` },
      ],
    }),
    "utf8"
  );

  fs.writeFileSync(
    path.join(outDir, "contact.html"),
    pageShell({
      title: `${getUi(lang.code).nav.contacts} | QS3Dmachine`,
      description: "Contact Qianshuo Technology for industrial 3D printer quotes and engineering support.",
      active: "contact.html",
      depth,
      lang: lang.code,
      body: contactPageBody(depth, lang.code),
      canonicalPath: "contact.html",
      pageKey: "contact.html"
    }),
    "utf8"
  );

  fs.writeFileSync(
    path.join(outDir, "workshops.html"),
    pageShell({
      title: `${getUi(lang.code).nav.workshops} | QS3Dmachine`,
      description: "Factory and equipment gallery.",
      active: "workshops.html",
      depth,
      lang: lang.code,
      body: workshopsPageBody(depth, lang.code),
      canonicalPath: "workshops.html",
      pageKey: "workshops.html"
    }),
    "utf8"
  );

  const resourcePages = [
    {
      file: "downloads.html",
      title: "Request Documents | QS3Dmachine",
      description: "Request QS3Dmachine series specs and quote packs. Public third-party PDF catalogues have been removed.",
      body: downloadsPageBody(lang.code)
    },
    {
      file: "compare.html",
      title: "Compare Platforms | C6–C40 & Robot Cells | QS3Dmachine",
      description: "Compare enclosed FDM/FGF series, C40 LSAM gantry and robot additive cells by build class and typical use.",
      body: comparePageBody(lang.code)
    },
    {
      file: "applications.html",
      title: "Applications | Medical Braces, Furniture, Prototypes, Fixtures | QS3Dmachine",
      description: "Industrial 3D printer applications — medical braces, home design, hand boards, jigs, product models and tooling.",
      body: applicationsPageBody(lang.code),
      faqs: APPLICATION_FAQS
    },
    {
      file: "support.html",
      title: "Support & Delivery Process | QS3Dmachine",
      description: "From process review and equipment selection to commissioning and after-sales support.",
      body: supportPageBody(lang.code)
    }
  ];
  for (const page of resourcePages) {
    fs.writeFileSync(
      path.join(outDir, page.file),
      pageShell({
        title: page.title,
        description: page.description,
        active: "products.html",
        depth,
        lang: lang.code,
        body: page.body,
        canonicalPath: page.file,
        pageKey: page.file,
        faqs: page.faqs || null,
        breadcrumbs: [
          { name: "Home", url: lang.code === "en" ? "/" : `/${lang.path || `lang_${lang.code}`}/` },
          { name: page.file.replace(".html", ""), url: lang.code === "en" ? `/${page.file}` : `/${lang.path || `lang_${lang.code}`}/${page.file}` },
        ],
      }),
      "utf8"
    );
  }

  buildAllNewsPages({
    lang: lang.code,
    depth,
    outDir,
    title: `${getUi(lang.code).nav.news} | QS3Dmachine`,
    description: "Industrial 3D printing for furniture, medical devices, sculpture — and local filament factory guides."
  });

  console.log("built lang", lang.code, "→", outDir);
}

removeLegacyFoodSurface(ROOT);
writeProductPagesOnce();
for (const lang of LANGUAGES) buildLanguage(lang);
console.log("Full 3D site build complete for", LANGUAGES.length, "languages");
