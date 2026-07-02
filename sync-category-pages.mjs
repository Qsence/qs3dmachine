import fs from "node:fs";
import path from "node:path";
import { CATEGORY_SLUGS, SIDEBAR_NAV } from "./categories.mjs";
import { decodeHtml, esc, imgPath, localHref, pageShell } from "./layout.mjs";
import { LANGUAGES } from "./languages.mjs";
import { categoryLabel, getUi, relPage } from "./ui-strings.mjs";

const ROOT = process.cwd();
const headers = { "user-agent": "Mozilla/5.0" };

function parseCategoryProducts(html) {
  const products = [];
  for (const m of html.matchAll(/sk-product-item[\s\S]*?href="([^"]+\.html)"[\s\S]*?data-original="([^"]+)"[\s\S]*?sk-product-title[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/gi)) {
    const title = decodeHtml(m[3].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
    if (!title) continue;
    products.push({ href: m[1], img: m[2], title });
  }
  return products;
}

function parseCategoryTitle(html, slug) {
  const block = html.match(/sk-page-crumb[\s\S]*?<\/p>/i)?.[0] || "";
  const links = [...block.matchAll(/<a[^>]*>([^<]+)<\/a>/gi)].map((m) => decodeHtml(m[1].trim())).filter(Boolean);
  if (links.length) return links[links.length - 1];
  const titled = html.match(new RegExp(`href="/[^"]*${slug.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*title="([^"]+)"`, "i"));
  if (titled) return decodeHtml(titled[1]);
  return slug.replace(/-/g, " ");
}

function parseViewDetails(html) {
  return decodeHtml((html.match(/sk-product-more[\s\S]*?<span>([^<]+)/)?.[1] || "View Details"));
}

function parseLatestNews(html) {
  const block = (html.match(/Latest News[\s\S]*?(?=<div class="sk-content-right|<\/div>\s*<\/div>\s*<div class="sk-content-left col-lg-3 sk-display-mobile")/) || [])[0] || "";
  const items = [];
  for (const m of block.matchAll(/href="(\/articles\/[^"]+\.html)"[\s\S]*?data-original="([^"]+)"[\s\S]*?sk-content-left-news-info[\s\S]*?<p>([^<]+)/gi)) {
    items.push({ href: m[1], img: m[2], title: decodeHtml(m[3]) });
  }
  return items.slice(0, 5);
}

function parsePageMeta(html) {
  const title = decodeHtml((html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || "").trim());
  const description = decodeHtml((html.match(/<meta name=["']description["'] content=["']([^"']*)["']/i)?.[1] || "").trim());
  return { title, description };
}

function sidebarHtml(currentSlug, depth = 1, lang = "en") {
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

function buildCategoryBody({ slug, title, products, news, viewDetails, depth = 1, lang = "en" }) {
  const ui = getUi(lang);
  const href = (p) => localHref(p, depth, lang);
  const img = (p) => imgPath(p, depth);

  const grid = products
    .map(
      (p) => `<article class="product-card">
    <a class="product-card-media" href="${href(p.href)}">
      <img src="${img(p.img)}" alt="${esc(p.title)}" loading="lazy" decoding="async" />
      <span class="product-card-overlay">${esc(viewDetails)}</span>
    </a>
    <div class="product-card-body">
      <h3><a href="${href(p.href)}">${esc(p.title)}</a></h3>
      <a class="product-more" href="${href(p.href)}">${esc(viewDetails)} <span aria-hidden="true">→</span></a>
    </div>
  </article>`
    )
    .join("");

  const newsBlock = news.length
    ? `<div class="category-news">
      <h3>${esc(ui.nav.news)}</h3>
      <ul>${news
        .map(
          (n) => `<li>
        <a href="${href(n.href)}">
          <img src="${img(n.img)}" alt="" loading="lazy" decoding="async" />
          <span>${esc(n.title)}</span>
        </a>
      </li>`
        )
        .join("")}</ul>
    </div>`
    : "";

  return `<main>
  <section class="section category-page">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="${relPage("index.html", lang)}">${esc(ui.common.home)}</a>
        <span>/</span>
        <a href="${href("products")}">${esc(ui.nav.products)}</a>
        <span>/</span>
        <span>${esc(title)}</span>
      </nav>
      <div class="category-layout">
        ${sidebarHtml(slug, depth, lang)}
        <div class="category-main">
          <h1>${esc(title)}</h1>
          <div class="product-grid">${grid || "<p>No products listed.</p>"}</div>
          ${newsBlock}
        </div>
      </div>
    </div>
  </section>
</main>`;
}

async function syncCategory(slug, lang = "en") {
  const fetchUrl =
    lang === "en" ? `https://qsfoodmach.com/${slug}` : `https://qsfoodmach.com/lang_${lang}/${slug}`;
  console.log("sync", lang, slug);
  const raw = await fetch(fetchUrl, { headers }).then((r) => r.text());

  const products = parseCategoryProducts(raw);
  const title = parseCategoryTitle(raw, slug);
  const news = parseLatestNews(raw);
  const viewDetails = parseViewDetails(raw);
  const meta = parsePageMeta(raw);

  const langConf = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];
  const depth = lang === "en" ? 1 : 2;
  const outDir =
    lang === "en" ? path.join(ROOT, slug) : path.join(ROOT, langConf.path, slug);
  fs.mkdirSync(outDir, { recursive: true });

  const body = buildCategoryBody({ slug, title, products, news, viewDetails, depth, lang });
  const html = pageShell({
    title: meta.title || title,
    description: meta.description,
    active: "products.html",
    depth,
    lang,
    categorySlug: slug,
    pageKey: `category:${slug}`,
    canonicalPath: lang === "en" ? `${slug}/index.html` : `${langConf.path}/${slug}/index.html`,
    body
  });

  fs.writeFileSync(path.join(outDir, "index.html"), html, "utf8");
  return { slug, lang, products: products.length };
}

const summary = [];
for (const lang of LANGUAGES) {
  for (const slug of CATEGORY_SLUGS) {
    try {
      summary.push(await syncCategory(slug, lang.code));
    } catch (e) {
      console.error("fail", lang.code, slug, e.message);
    }
  }
}

fs.mkdirSync(path.join(ROOT, "data"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "data/categories-index.json"), JSON.stringify(summary, null, 2), "utf8");
console.log("categories synced:", summary.length);
