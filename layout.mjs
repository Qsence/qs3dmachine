import fs from "node:fs";
import path from "node:path";
import { CATEGORY_SET, CATEGORY_SLUGS, SIDEBAR_NAV } from "./categories.mjs";
import { LANGUAGES } from "./languages.mjs";
import { categoryLabel, categoryPageHref, getUi, langSwitchHref, relPage } from "./ui-strings.mjs";
import { seoHeadHtml, jsonLdArticle, jsonLdProduct } from "./seo.mjs";

const ROOT = process.cwd();
const manifestPath = path.join(ROOT, "assets/source-images/manifest.json");
const manifest = fs.existsSync(manifestPath)
  ? JSON.parse(fs.readFileSync(manifestPath, "utf8")).map
  : {};

export const LOGO =
  "./assets/source-images/qsfoodmach_com/upload/images/company/6105/baseset/2026/05/27/1779855468357628.webp";

export function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function decodeHtml(s) {
  return s
    .replace(/&#039;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function imgPath(src, depth = 0) {
  if (!src) return "";
  if (src.startsWith("http")) {
    const u = new URL(src);
    if (manifest[src]) return "/" + manifest[src].replace(/^\.\/?/, "");
    if (u.hostname.includes("qsfoodmach.com")) {
      return "/assets/source-images/qsfoodmach_com" + u.pathname;
    }
    return src;
  }
  const clean = src.startsWith("/") ? src : "/" + src;
  const full = "https://qsfoodmach.com" + clean;
  if (manifest[full]) return "/" + manifest[full].replace(/^\.\/?/, "");
  if (clean.startsWith("/upload/") || clean.startsWith("/template/")) {
    return "/assets/source-images/qsfoodmach_com" + clean;
  }
  return src;
}

const PAGE_MAP = {
  "": "index.html",
  "index.html": "index.html",
  aboutus: "about.html",
  contacts: "contact.html",
  pictures: "workshops.html",
  Case: "case.html",
  case: "case.html",
  articles: "news.html",
  products: "products.html",
  "sitemap.xml": "sitemap.xml"
};

export function localHref(href, depth = 0, lang = "en") {
  if (!href || href === "javascript:" || href.startsWith("javascript:")) return "#";
  if (href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:")) return href;
  if (href.startsWith("#")) return href;

  let p = href.startsWith("/") ? href.slice(1) : href;

  const langPrefixMatch = p.match(/^lang_[a-z_]+\//);
  if (langPrefixMatch) p = p.slice(langPrefixMatch[0].length);

  if (p.startsWith("articles/")) {
    return `/${p}`;
  }

  if (/^[^/]+\/[^/]+\.html$/.test(p)) {
    return `/products/${p.replace(/\//g, "__")}`;
  }

  if (CATEGORY_SET.has(p)) {
    return categoryPageHref(p, lang);
  }

  if (/^upload\//.test(p) || /^template\//.test(p)) {
    return `/assets/source-images/qsfoodmach_com/${p}`;
  }

  const page = PAGE_MAP[p] || (p.includes(".") ? p : null);
  if (page) return relPage(page, lang);

  if (!p.includes(".")) return relPage("products-library.html", lang);
  return relPage(p, lang);
}

function langFolder(code) {
  if (code === "en") return "";
  return LANGUAGES.find((l) => l.code === code)?.path || `lang_${code}`;
}

export function languageSwitcherHtml({ current = "en", activePage = "index.html", categorySlug = "" } = {}) {
  const currentLang = LANGUAGES.find((l) => l.code === current) || LANGUAGES[0];
  const items = LANGUAGES.map(
    (lang) =>
      `<li><a class="lang-option${lang.code === current ? " is-active" : ""}" href="${langSwitchHref(lang.code, { activePage, categorySlug })}" hreflang="${lang.code}" lang="${lang.code}">${esc(LANGUAGES.find((l) => l.code === lang.code)?.label || lang.code)}</a></li>`
  ).join("");

  return `<div class="lang-switch">
  <button class="lang-switch-toggle" type="button" aria-expanded="false" aria-haspopup="listbox" aria-label="Select language">
    <span class="lang-flag lang-flag-${currentLang.flag}" aria-hidden="true"></span>
    <span class="lang-code">${esc(currentLang.short)}</span>
    <span class="lang-caret" aria-hidden="true">▾</span>
  </button>
  <ul class="lang-switch-menu" role="listbox">${items}</ul>
</div>`;
}

export function headerHtml({ active = "index.html", depth = 0, lang = "en", categorySlug = "" } = {}) {
  const ui = getUi(lang);
  const p = (file) => localHref(file, depth, lang);
  const isActive = (file) => (active === file ? " active" : "");
  const cat = (slug) => esc(categoryLabel(ui, slug));

  const slaughteringChildren = SIDEBAR_NAV.find((item) => item.children)?.children || [];
  const slaughteringSub = slaughteringChildren
    .map((c) => `<a href="${p(c.slug)}">${cat(c.slug)}</a>`)
    .join("");

  return `<div class="top-bar">
  <div class="container top-bar-inner">
    <p class="top-tagline">Intelligent Food Machinery, Qianshuo Pioneers Freshness into the Future</p>
    <div class="top-contacts">
      <a href="tel:+86 18578391530">+86 18578391530</a>
      <a href="mailto:evans@qsfoodmach.com">evans@qsfoodmach.com</a>
    </div>
  </div>
</div>
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="${relPage("index.html", lang)}">
      <img class="brand-logo" src="/assets/source-images/qsfoodmach_com/upload/images/company/6105/baseset/2026/05/27/1779855468357628.webp" alt="Foshan Qianshuo Technology Co., Ltd" loading="eager" decoding="async" />
    </a>
    <button class="nav-toggle" type="button" aria-label="Toggle menu" aria-expanded="false">☰</button>
    <nav class="nav">
      <a class="${isActive("index.html")}" href="${relPage("index.html", lang)}">${esc(ui.nav.home)}</a>
      <a class="${isActive("about.html")}" href="${p("aboutus")}">${esc(ui.nav.about)}</a>
      <div class="nav-dropdown">
        <a class="${isActive("products.html")}" href="${p("products")}">${esc(ui.nav.products)}</a>
        <div class="nav-dropdown-menu">
          <a href="${p("Cleaning-machine")}">${cat("Cleaning-machine")}</a>
          <a href="${p("Vegetable-slicer")}">${cat("Vegetable-slicer")}</a>
          <a href="${p("Meat-cutter")}">${cat("Meat-cutter")}</a>
          <a href="${p("Dryer")}">${cat("Dryer")}</a>
          <a href="${p("Stir-fry-machine")}">${cat("Stir-fry-machine")}</a>
          <div class="nav-dropdown-group">
            <div class="nav-dropdown-group-head">
              <a href="${p("Slaughtering-equipment")}">${cat("Slaughtering-equipment")}</a>
              <button type="button" class="nav-submenu-toggle" aria-expanded="false" aria-label="Toggle submenu">▾</button>
            </div>
            <div class="nav-dropdown-sub">${slaughteringSub}</div>
          </div>
        </div>
      </div>
      <a class="${isActive("workshops.html")}" href="${p("pictures")}">${esc(ui.nav.workshops)}</a>
      <a class="${isActive("case.html")}" href="${p("Case")}">${esc(ui.nav.case)}</a>
      <a class="${isActive("news.html")}" href="${p("articles")}">${esc(ui.nav.news)}</a>
      <a class="${isActive("contact.html")}" href="${p("contacts")}">${esc(ui.nav.contacts)}</a>
    </nav>
    ${languageSwitcherHtml({ current: lang, activePage: active, categorySlug })}
    <a class="btn btn-primary header-cta" href="${p("contacts")}">${esc(ui.headerCta)}</a>
  </div>
</header>`;
}

export function footerFollowQrHtml(ui) {
  return `<div class="follow-qr-grid">
    <figure class="follow-qr-item">
      <img src="/assets/float/whatsapp-qr.png" width="88" height="88" alt="${esc(ui.common.whatsapp)}" loading="lazy" decoding="async" />
      <figcaption>${esc(ui.common.whatsapp)}</figcaption>
    </figure>
    <figure class="follow-qr-item">
      <img src="/assets/float/zalo-qr.png" width="88" height="88" alt="Zalo" loading="lazy" decoding="async" />
      <figcaption>Zalo</figcaption>
    </figure>
    <figure class="follow-qr-item">
      <img src="/assets/float/wechat-qr.png" width="88" height="88" alt="WeChat" loading="lazy" decoding="async" />
      <figcaption>WeChat</figcaption>
    </figure>
  </div>`;
}

export function footerHtml({ depth = 0, lang = "en" } = {}) {
  const ui = getUi(lang);
  const p = (file) => localHref(file, depth, lang);
  const img = (src) => imgPath(src, depth);
  const cat = (slug) => esc(categoryLabel(ui, slug));

  return `<section class="cooperate-cta">
  <div class="container cooperate-inner">
    <div>
      <h4>${esc(ui.cooperate.title)}</h4>
      <p>${esc(ui.cooperate.subtitle)}</p>
    </div>
    <div class="cooperate-actions">
      <a class="btn btn-primary" href="${p("contacts")}">${esc(ui.cooperate.chatOnline)}</a>
      <a class="btn" href="${p("contacts")}">${esc(ui.cooperate.leaveMessage)}</a>
    </div>
  </div>
</section>
<footer class="footer">
  <div class="container footer-grid">
    <div class="footer-brand">
      <img src="${img("/upload/images/company/6105/baseset/2026/05/27/1779855468357628.webp")}" alt="Intelligent Food Machinery, Qianshuo Pioneers Freshness into the Future" loading="lazy" decoding="async" />
      <p class="follow-title">${esc(ui.footer.followTitle)}</p>
      ${footerFollowQrHtml(ui)}
    </div>
    <div>
      <h3>${esc(ui.footer.products)}</h3>
      <ul class="footer-links">
        <li><a href="${p("Cleaning-machine")}">${cat("Cleaning-machine")}</a></li>
        <li><a href="${p("Vegetable-slicer")}">${cat("Vegetable-slicer")}</a></li>
        <li><a href="${p("Meat-cutter")}">${cat("Meat-cutter")}</a></li>
        <li><a href="${p("Dryer")}">${cat("Dryer")}</a></li>
        <li><a href="${p("Stir-fry-machine")}">${cat("Stir-fry-machine")}</a></li>
        <li><a href="${p("Slaughtering-equipment")}">${cat("Slaughtering-equipment")}</a></li>
      </ul>
    </div>
    <div>
      <h3>${esc(ui.footer.quickLinks)}</h3>
      <ul class="footer-links">
        <li><a href="${p("aboutus")}">${esc(ui.nav.about)}</a></li>
        <li><a href="${p("products")}">${esc(ui.nav.products)}</a></li>
        <li><a href="${p("pictures")}">${esc(ui.nav.workshops)}</a></li>
        <li><a href="${p("Case")}">${esc(ui.nav.case)}</a></li>
        <li><a href="${p("articles")}">${esc(ui.nav.news)}</a></li>
        <li><a href="${p("contacts")}">${esc(ui.nav.contacts)}</a></li>
      </ul>
    </div>
    <div>
      <h3>${esc(ui.footer.contactUs)}</h3>
      <ul class="footer-contact">
        <li><strong>${esc(ui.footer.labels.address)}:</strong> Danzao Industrial Zone, Foshan City, Guangdong Province, China</li>
        <li><strong>${esc(ui.footer.labels.email)}:</strong> <a href="mailto:evans@qsfoodmach.com">evans@qsfoodmach.com</a></li>
        <li><strong>${esc(ui.footer.labels.phone)}:</strong> <a href="tel:+86 18578391530">+86 18578391530</a></li>
        <li><strong>${esc(ui.footer.labels.website)}:</strong> <a href="http://www.qsfoodmach.com">www.qsfoodmach.com</a></li>
      </ul>
    </div>
  </div>
  <div class="container footer-copy">
    © 2026 Foshan Qianshuo Technology Co., Ltd
    <a href="${p("sitemap.xml")}" target="_blank" rel="nofollow">${esc(ui.footer.siteMap)}</a>
  </div>
</footer>`;
}

export function pageShell({
  title,
  description,
  active,
  depth = 0,
  lang = "en",
  categorySlug = "",
  body,
  canonicalPath,
  pageKey,
  keywords = "",
  seoType = "website",
  jsonLdExtra = null,
}) {
  const htmlLang = lang === "jp" ? "ja" : lang === "kor" ? "ko" : lang === "fra" ? "fr" : lang === "spa" ? "es" : lang === "ara" ? "ar" : lang === "ru" ? "ru" : lang === "pt" ? "pt" : lang === "de" ? "de" : lang === "vie" ? "vi" : lang === "cs" ? "cs" : lang === "uk" ? "uk" : lang;
  const canon = canonicalPath || active || "index.html";
  const headSeo = seoHeadHtml({
    pageKey,
    lang,
    title,
    description,
    canonicalPath: canon,
    keywords,
    type: seoType,
    jsonLd: jsonLdExtra,
  });
  return `<!doctype html>
<html lang="${htmlLang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
${headSeo}
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Instrument+Sans:wght@500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/styles.css" />
</head>
<body data-product-categories="${CATEGORY_SLUGS.join(",")}" data-lang="${lang}">
${headerHtml({ active, depth, lang, categorySlug })}
${body}
${footerHtml({ depth, lang })}
<script src="/assets/lead-config.js"></script>
<script src="/inquiry-form.js"></script>
<script src="/float-contact.js"></script>
<script src="/app.js"></script>
</body>
</html>`;
}

export { jsonLdArticle, jsonLdProduct };
