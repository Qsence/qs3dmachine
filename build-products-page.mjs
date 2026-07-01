import fs from "node:fs";
import path from "node:path";
import { SIDEBAR_NAV } from "./categories.mjs";
import { esc, imgPath, localHref, pageShell } from "./layout.mjs";
import { categoryLabel, getUi, relPage } from "./ui-strings.mjs";

const ROOT = process.cwd();

const COVER_IMAGES = {
  "Cleaning-machine": "/upload/images/company/6105/other/2025/07/17/1752738266593626.webp",
  "Vegetable-slicer": "/upload/images/company/6105/other/2025/07/17/1752739543217964.webp",
  "Meat-cutter": "/upload/images/company/6105/other/2025/07/17/1752741997590171.webp",
  Dryer: "/upload/images/company/6105/other/2025/07/18/1752820928677069.webp",
  "Stir-fry-machine": "/upload/images/company/6105/other/2025/07/18/1752805949699389.webp",
  "Slaughtering-equipment": "/upload/images/company/6105/baseset/2025/07/23/1753259210278558.webp"
};

export function categorySidebarHtml(currentSlug = "", depth = 0, lang = "en") {
  const ui = getUi(lang);
  const href = (slug) => localHref(slug, depth, lang);
  const label = (slug) => esc(categoryLabel(ui, slug));
  const items = SIDEBAR_NAV.map((item) => {
    if (item.children) {
      const childLinks = item.children
        .map(
          (c) =>
            `<li><a class="${c.slug === currentSlug ? "is-active" : ""}" href="${href(c.slug)}">${label(c.slug)}</a></li>`
        )
        .join("");
      return `<div class="category-nav-group">
        <a class="category-nav-parent${item.slug === currentSlug ? " is-active" : ""}" href="${href(item.slug)}">${label(item.slug)}</a>
        <ul class="category-nav-sub">${childLinks}</ul>
      </div>`;
    }
    return `<a class="category-nav-link${item.slug === currentSlug ? " is-active" : ""}" href="${href(item.slug)}">${label(item.slug)}</a>`;
  }).join("");

  return `<aside class="category-sidebar">
    <h3>${esc(ui.nav.products)}</h3>
    <nav class="category-nav">${items}</nav>
  </aside>`;
}

export function productsHubBody(depth = 0, lang = "en", parsed = null) {
  const ui = getUi(lang);
  const href = (slug) => localHref(slug, depth, lang);
  const img = (src) => imgPath(src, depth);
  const intro = parsed?.intro || "One stop food processing service, Qianshuo Technology";
  const viewLabel = parsed?.viewProducts || "View products →";

  const cards = SIDEBAR_NAV.map((item) => {
      const cover = COVER_IMAGES[item.slug] || COVER_IMAGES["Cleaning-machine"];
      return `<a class="category-card" href="${href(item.slug)}">
        <img src="${img(cover)}" alt="${esc(categoryLabel(ui, item.slug))}" loading="lazy" decoding="async" />
        <div class="category-card-body">
          <h3>${esc(categoryLabel(ui, item.slug))}</h3>
          <span>${esc(viewLabel)}</span>
        </div>
      </a>`;
    })
    .join("");

  return `<main>
  <section class="section category-page">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="${relPage("index.html", lang)}">${esc(ui.common.home)}</a>
        <span>/</span>
        <span>${esc(ui.nav.products)}</span>
      </nav>
      <div class="category-layout">
        ${categorySidebarHtml("", depth, lang)}
        <div class="category-main">
          <h1>${esc(ui.nav.products)}</h1>
          <p class="category-intro">${esc(intro)}</p>
          <div class="category-card-grid">${cards}</div>
        </div>
      </div>
    </div>
  </section>
</main>`;
}

import { fileURLToPath } from "node:url";
const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  const html = pageShell({
    title: "Products | Foshan Qianshuo Technology Co., Ltd",
    description: "Vegetable washer, cutter, meat cutting machine, food drying chamber, stir-fry machine and slaughtering equipment.",
    active: "products.html",
    depth: 0,
    lang: "en",
    body: productsHubBody(0)
  });
  fs.writeFileSync(path.join(ROOT, "products.html"), html, "utf8");
  console.log("built products.html");
}
