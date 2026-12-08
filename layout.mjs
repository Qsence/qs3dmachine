import fs from "node:fs";
import path from "node:path";
import { CATEGORY_SET, CATEGORY_SLUGS, SIDEBAR_NAV } from "./categories.mjs";
import { LANGUAGES } from "./languages.mjs";
import { categoryLabel, categoryPageHref, getUi, langSwitchHref, relPage } from "./ui-strings.mjs";
import {
  CONTACT_EMAILS,
  FILAMENT_SITE_PATH,
  FILAMENT_SITE_URL,
  SITE_HOST,
  SITE_URL,
  isOurHostname,
} from "./site-config.mjs";
import {
  BRAND_NAME,
  PRIMARY_PHONE_DISPLAY,
  PRIMARY_PHONE_TEL,
  faviconHeadHtml,
  seoHeadHtml,
  verificationHeadHtml,
  resolveSeoMeta,
  jsonLdArticle,
  jsonLdProduct,
  jsonLdBreadcrumbList,
  jsonLdFaqPage,
} from "./seo.mjs";

const ROOT = process.cwd();
const manifestPath = path.join(ROOT, "assets/source-images/manifest.json");
const manifest = fs.existsSync(manifestPath)
  ? JSON.parse(fs.readFileSync(manifestPath, "utf8")).map
  : {};

/** Primary brand mark (QS monogram). */
export const LOGO = "/assets/images/qs-logo.png";
/** Wordmark shown to the right of the logo. */
export const BRAND_WORDMARK = "QSENTH";

export function brandLogoHtml(extraClass = "") {
  const cls = ["brand-logo", extraClass].filter(Boolean).join(" ");
  return `<span class="brand-mark">
      <img class="${cls}" src="${LOGO}" width="140" height="137" alt="${esc(BRAND_NAME)}" decoding="async" />
      <span class="brand-wordmark">${esc(BRAND_WORDMARK)}</span>
    </span>`;
}

/** @deprecated Prefer brandLogoHtml — kept for older call sites. */
export function brandLogoPlaceholderHtml(extraClass = "") {
  return brandLogoHtml(extraClass);
}

/** Mailto links for all public contact addresses. */
export function contactEmailLinksHtml({ sep = ", ", topBar = false } = {}) {
  const links = CONTACT_EMAILS.map((e) => `<a href="mailto:${esc(e)}">${esc(e)}</a>`);
  if (topBar) {
    return CONTACT_EMAILS.map(
      (e) =>
        `<a href="mailto:${esc(e)}"><span class="top-ico" aria-hidden="true">✉</span> ${esc(e)}</a>`
    ).join("\n      ");
  }
  return links.join(sep);
}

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
    if (isOurHostname(u.hostname)) {
      return "/assets/source-images/qsfoodmach_com" + u.pathname;
    }
    return src;
  }
  const clean = src.startsWith("/") ? src : "/" + src;
  const full = SITE_URL + clean;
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
    if (lang && lang !== "en") {
      const folder = langFolder(lang);
      if (folder && fs.existsSync(path.join(ROOT, folder, p))) {
        return `/${folder}/${p}`;
      }
    }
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

export function sisterSiteBarHtml(lang = "en") {
  const ui = getUi(lang);
  const fs = ui.filamentSite || {};
  const related = fs.relatedLabel || "Related site";
  const visit = fs.visitLink || "qs3dprinterfilament.com";
  return `<div class="sister-site-bar" role="navigation" aria-label="${esc(related)}">
  <div class="container sister-site-bar-inner">
    <span class="sister-site-bar-label">${esc(related)}</span>
    <a class="sister-site-bar-link" href="${FILAMENT_SITE_URL}" target="_blank" rel="noopener">${esc(visit)}</a>
    <span class="sister-site-bar-sep" aria-hidden="true">|</span>
    <a class="sister-site-bar-link sister-site-bar-link--short" href="${FILAMENT_SITE_PATH}">${esc(FILAMENT_SITE_PATH)}</a>
  </div>
</div>`;
}

const MEGA_PRODUCTS = [
  { slug: "C6-Series", img: "/assets/product-photos/c6-enclosure.webp", tag: "Enclosed" },
  { slug: "C9-Series", img: "/assets/product-photos/c9-enclosure.webp", tag: "Enclosed" },
  { slug: "C12-Series", img: "/assets/product-photos/c12-enclosure.webp", tag: "Production" },
  { slug: "C16-Series", img: "/assets/product-photos/c16-enclosure.webp", tag: "Large" },
  { slug: "Large-Format-LSAM", img: "/assets/product-photos/c40-lsam.webp", tag: "LSAM" },
  { slug: "Robot-Series", img: "/assets/product-photos/robot-cell.webp", tag: "Robot" },
  { slug: "Pellet-Print-Heads", img: "/assets/product-photos/pellet-heads.webp", tag: "Heads" },
  { slug: "Filament-Extruder", img: "/assets/product-photos/extrusion-line-overview.webp", tag: "Extrusion" },
];

export function headerHtml({ active = "index.html", depth = 0, lang = "en", categorySlug = "" } = {}) {
  const ui = getUi(lang);
  const fs = ui.filamentSite || {};
  const filamentNav = fs.navLabel || "Filament";
  const filamentShort = fs.shortLabel || "Filament store";
  const p = (file) => localHref(file, depth, lang);
  const isActive = (file) => (active === file ? " active" : "");
  const cat = (slug) => esc(categoryLabel(ui, slug));

  const megaCards = MEGA_PRODUCTS.map(
    (item) => `<a class="mega-card" href="${p(item.slug)}">
            <span class="mega-card-media"><img src="${item.img}" alt="" loading="lazy" decoding="async" /></span>
            <span class="mega-card-body">
              <span class="mega-card-tag">${esc(item.tag)}</span>
              <span class="mega-card-title">${cat(item.slug)}</span>
            </span>
          </a>`
  ).join("\n          ");

  return `<div class="top-bar top-bar-light" data-top-bar>
  <div class="container top-bar-inner">
    <div class="top-contacts">
      ${contactEmailLinksHtml({ topBar: true })}
      <a href="tel:${PRIMARY_PHONE_TEL}"><span class="top-ico" aria-hidden="true">☎</span> ${PRIMARY_PHONE_DISPLAY}</a>
    </div>
    <div class="top-bar-right">
      <a class="top-filament-link" href="${FILAMENT_SITE_URL}" target="_blank" rel="noopener">${esc(filamentShort)} ↗</a>
      ${languageSwitcherHtml({ current: lang, activePage: active, categorySlug })}
    </div>
  </div>
</div>
<header class="site-header" data-site-header>
  <div class="container header-inner">
    <a class="brand" href="${relPage("index.html", lang)}" aria-label="${esc(BRAND_NAME)}">
      ${brandLogoPlaceholderHtml()}
    </a>
    <button class="nav-toggle" type="button" aria-label="Toggle menu" aria-expanded="false">
      <span class="nav-toggle-bars" aria-hidden="true"></span>
    </button>
    <nav class="nav nav-main">
      <a class="${isActive("index.html")}" href="${relPage("index.html", lang)}">${esc(ui.nav.home)}</a>
      <div class="nav-dropdown nav-dropdown--mega">
        <a class="${isActive("products.html")}" href="${p("products")}" aria-haspopup="true">${esc(ui.nav.products)} <span class="nav-caret" aria-hidden="true"></span></a>
        <div class="mega-panel" role="region" aria-label="${esc(ui.nav.products)}">
          <div class="container mega-panel-inner">
            <div class="mega-panel-head">
              <div>
                <p class="mega-kicker">${esc(ui.nav.products)}</p>
                <p class="mega-lead">FDM · FGF · LSAM · Filament lines</p>
              </div>
              <a class="mega-all" href="${p("products")}">${esc(ui.nav.products)} →</a>
            </div>
            <div class="mega-grid">
          ${megaCards}
            </div>
          </div>
        </div>
      </div>
      <a class="${isActive("case.html")}" href="${p("Case")}">${esc(ui.nav.case)}</a>
      <a class="${isActive("news.html")}" href="${p("articles")}">${esc(ui.nav.news)}</a>
      <a class="${isActive("about.html")}" href="${p("aboutus")}">${esc(ui.nav.about)}</a>
      <a class="${isActive("contact.html")}" href="${p("contacts")}">${esc(ui.nav.contacts)}</a>
      <a class="nav-external" href="${FILAMENT_SITE_URL}" target="_blank" rel="noopener">${esc(filamentNav)} ↗</a>
    </nav>
    <a class="btn btn-primary header-cta btn-pill" href="${p("contacts")}">${esc(ui.headerCta)}</a>
  </div>
  <div class="mega-backdrop" hidden></div>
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
  const fs = ui.filamentSite || {};
  const p = (file) => localHref(file, depth, lang);
  const img = (src) => imgPath(src, depth);
  const cat = (slug) => esc(categoryLabel(ui, slug));
  const tagline = ui.siteTagline || "Industrial 3D printing — FDM, FGF & LSAM platforms";
  const footerProductLinks = SIDEBAR_NAV.flatMap((item) =>
    item.children ? [{ slug: item.slug }, ...item.children] : [{ slug: item.slug }]
  )
    .map(({ slug }) => `<li><a href="${p(slug)}">${cat(slug)}</a></li>`)
    .join("\n        ");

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
      ${brandLogoPlaceholderHtml("footer-brand-logo")}
      <p class="follow-title">${esc(ui.footer.followTitle)}</p>
      ${footerFollowQrHtml(ui)}
    </div>
    <div>
      <h3>${esc(ui.footer.products)}</h3>
      <ul class="footer-links">
        ${footerProductLinks}
      </ul>
    </div>
    <div>
      <h3>${esc(ui.footer.quickLinks)}</h3>
      <ul class="footer-links">
        <li><a href="${p("aboutus")}">${esc(ui.nav.about)}</a></li>
        <li><a href="${p("products")}">${esc(ui.nav.products)}</a></li>
        <li><a href="${relPage("downloads.html", lang)}">Request docs</a></li>
        <li><a href="${relPage("compare.html", lang)}">Compare</a></li>
        <li><a href="${relPage("applications.html", lang)}">Applications</a></li>
        <li><a href="${relPage("support.html", lang)}">Support</a></li>
        <li><a href="${p("pictures")}">${esc(ui.nav.workshops)}</a></li>
        <li><a href="${p("Case")}">${esc(ui.nav.case)}</a></li>
        <li><a href="${p("articles")}">${esc(ui.nav.news)}</a></li>
        <li><a href="${p("contacts")}">${esc(ui.nav.contacts)}</a></li>
        <li><a href="${FILAMENT_SITE_URL}" target="_blank" rel="noopener">${esc(fs.footerLabel || fs.navLabel || "Filament site")}</a></li>
      </ul>
    </div>
    <div>
      <h3>${esc(ui.footer.contactUs)}</h3>
      <ul class="footer-contact">
        <li><strong>${esc(ui.footer.labels.address)}:</strong> Danzao Industrial Zone, Foshan City, Guangdong Province, China</li>
        <li><strong>${esc(ui.footer.labels.email)}:</strong> ${contactEmailLinksHtml()}</li>
        <li><strong>${esc(ui.footer.labels.phone)}:</strong> <a href="tel:${PRIMARY_PHONE_TEL}">${PRIMARY_PHONE_DISPLAY}</a></li>
        <li><strong>${esc(ui.footer.labels.website)}:</strong> <a href="${SITE_URL}">www.${SITE_HOST}</a></li>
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
  ogImage = "",
  breadcrumbs = null,
  faqs = null,
}) {
  const htmlLang = lang === "jp" ? "ja" : lang === "kor" ? "ko" : lang === "fra" ? "fr" : lang === "spa" ? "es" : lang === "ara" ? "ar" : lang === "ru" ? "ru" : lang === "pt" ? "pt" : lang === "de" ? "de" : lang === "vie" ? "vi" : lang === "cs" ? "cs" : lang === "uk" ? "uk" : lang;
  const canon = canonicalPath || active || "index.html";
  const resolved = resolveSeoMeta({
    pageKey,
    lang,
    title,
    description,
    canonicalPath: canon,
    keywords,
    type: seoType,
  });
  const ld = [];
  if (jsonLdExtra) {
    if (Array.isArray(jsonLdExtra)) ld.push(...jsonLdExtra.filter(Boolean));
    else ld.push(jsonLdExtra);
  }
  if (breadcrumbs?.length) ld.push(jsonLdBreadcrumbList(breadcrumbs));
  if (faqs?.length) ld.push(jsonLdFaqPage(faqs));
  const headSeo = seoHeadHtml({
    pageKey,
    lang,
    title: resolved.title,
    description: resolved.description,
    canonicalPath: canon,
    keywords: resolved.keywords,
    type: seoType,
    jsonLd: ld,
    ogImage,
  });
  return `<!doctype html>
<html lang="${htmlLang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />${verificationHeadHtml()}${faviconHeadHtml()}
  <title>${esc(resolved.title)}</title>
  <meta name="description" content="${esc(resolved.description)}" />
${headSeo}
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Sora:wght@500;600;700&display=swap" rel="stylesheet" />
  <meta name="theme-color" content="#0a0a0a" />
  <link rel="stylesheet" href="/styles.css?v=black4" />
</head>
<body data-product-categories="${CATEGORY_SLUGS.join(",")}" data-lang="${lang}">
${headerHtml({ active, depth, lang, categorySlug })}
${body}
${sisterSiteBarHtml(lang)}
${footerHtml({ depth, lang })}
<script src="/assets/lead-config.js"></script>
<script src="/inquiry-form.js"></script>
<script src="/float-contact.js"></script>
<script src="/app.js"></script>
</body>
</html>`;
}

export { jsonLdArticle, jsonLdProduct, jsonLdBreadcrumbList, jsonLdFaqPage };
