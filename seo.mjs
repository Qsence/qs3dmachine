import fs from "node:fs";
import path from "node:path";
import { FILAMENT_SITE_URL, SITE_URL as CANONICAL_SITE_URL } from "./site-config.mjs";
import { LANGUAGES } from "./languages.mjs";
import { relPage } from "./ui-strings.mjs";

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export const SITE_URL = CANONICAL_SITE_URL;
export const OG_IMAGE = `${SITE_URL}/assets/product-visuals/home-banner.jpg`;
export const COMPANY = "Foshan Qianshuo Technology Co., Ltd.";
export const BRAND = "QS3Dmachine";
export const BRAND_NAME = BRAND;
/** Primary public phone (China factory / top bar / footer). */
export const PRIMARY_PHONE_DISPLAY = "+86 18578391530";
export const PRIMARY_PHONE_TEL = "+8618578391530";
/** WhatsApp / HK line. */
export const WHATSAPP_PHONE_DISPLAY = "+852 53070568";
export const WHATSAPP_PHONE_E164 = "85253070568";

const ROOT = process.cwd();
const KEYWORDS_PATH = path.join(ROOT, "data", "seo-keywords.json");

const GLOBAL_KEYWORDS =
  "industrial 3D printer,FDM FGF LSAM,filament extrusion line,3D printed furniture,medical 3D printing,sculpture 3D printer,pellet 3D printing,QS3Dmachine,Qianshuo Technology,Foshan China,additive manufacturing OEM";

let keywordData = null;

function loadKeywordData() {
  if (keywordData) return keywordData;
  if (fs.existsSync(KEYWORDS_PATH)) {
    keywordData = JSON.parse(fs.readFileSync(KEYWORDS_PATH, "utf8"));
  } else {
    keywordData = { pages: {}, categories: {}, topics: [] };
  }
  return keywordData;
}

export function htmlLang(code) {
  return code === "jp"
    ? "ja"
    : code === "kor"
      ? "ko"
      : code === "fra"
        ? "fr"
        : code === "spa"
          ? "es"
          : code === "ara"
            ? "ar"
            : code === "ru"
              ? "ru"
              : code === "pt"
                ? "pt"
                : code === "de"
                  ? "de"
                  : code === "vie"
                    ? "vi"
                    : code === "cs"
                      ? "cs"
                      : code === "uk"
                        ? "uk"
                        : code;
}

export function absoluteAssetUrl(src) {
  if (!src) return OG_IMAGE;
  if (/^https?:\/\//i.test(src)) return src;
  return `${SITE_URL}${src.startsWith("/") ? src : `/${src}`}`;
}

export function canonicalUrl(relativePath, lang = "en") {
  const page = relativePath.replace(/^\//, "") || "index.html";
  const href = relPage(page, lang);
  if (href.startsWith("http")) return href;
  const clean = href.replace(/^\.\//, "").replace(/^\//, "");
  if (clean === "index.html" || clean.endsWith("/index.html")) {
    const base = clean.replace(/\/?index\.html$/, "");
    return base ? `${SITE_URL}/${base}/` : `${SITE_URL}/`;
  }
  return `${SITE_URL}/${clean}`;
}

function pageKeyFromPath(relativePath) {
  const p = (relativePath || "index.html").replace(/^\//, "");
  if (p === "" || p === "index.html") return "index.html";
  if (/^news-page-\d+\.html$/.test(p)) return "news.html";
  if (p.startsWith("articles/")) return "article";
  if (p.startsWith("products/")) return "product";
  const base = path.basename(p);
  if (loadKeywordData().categories[path.basename(p, ".html")]) return `category:${path.basename(p, ".html")}`;
  return base;
}

/** Pages that exist only in English (no lang_* mirrors). Products stay EN until localized. */
function isEnglishOnlyPath(canonicalPath) {
  const p = (canonicalPath || "").replace(/^\//, "");
  // Articles may exist under lang_*/articles/ — hreflang uses localizedPageExists.
  return p.startsWith("products/");
}

/** True when a localized HTML file exists for this path. */
function localizedPageExists(canonicalPath, langCode) {
  if (langCode === "en") return true;
  const p = (canonicalPath || "index.html").replace(/^\//, "");
  const folder = LANGUAGES.find((l) => l.code === langCode)?.path || `lang_${langCode}`;
  if (p.endsWith("/index.html") || (!p.includes(".") && !p.endsWith(".html"))) {
    const slug = p.replace(/\/?index\.html$/, "");
    return fs.existsSync(path.join(ROOT, folder, slug, "index.html"));
  }
  return fs.existsSync(path.join(ROOT, folder, p));
}

function inferKeywords(title, excerpt, pageKey) {
  const data = loadKeywordData();
  const text = `${title} ${excerpt}`.toLowerCase();
  const hits = (data.topics || []).filter((t) => {
    const k = t.keyword.toLowerCase();
    return text.includes(k) || (t.aliases || []).some((a) => text.includes(a.toLowerCase()));
  });
  const topicKw = hits.flatMap((t) => [t.keyword, ...(t.related || [])]);
  const base = data.pages[pageKey]?.en?.keywords || GLOBAL_KEYWORDS;
  const merged = [...new Set([...topicKw, ...base.split(",").map((s) => s.trim())])];
  return merged.filter(Boolean).slice(0, 15).join(", ");
}

export function resolveSeoMeta({
  pageKey,
  lang = "en",
  title = "",
  description = "",
  canonicalPath = "index.html",
  keywords = "",
  type = "website",
}) {
  const data = loadKeywordData();
  const key = pageKey || pageKeyFromPath(canonicalPath);
  const pageMeta = data.pages[key]?.[lang] || data.pages[key]?.en || {};
  const catMatch = key.startsWith("category:") ? data.categories[key.slice(9)] : null;

  const resolvedTitle = pageMeta.title || title;
  const resolvedDesc = pageMeta.description || description;
  const resolvedKeywords =
    keywords ||
    pageMeta.keywords ||
    (catMatch ? catMatch.keywords : "") ||
    inferKeywords(resolvedTitle, resolvedDesc, key === "article" || key === "product" ? "news.html" : key);

  return {
    title: resolvedTitle,
    description: resolvedDesc,
    keywords: resolvedKeywords || GLOBAL_KEYWORDS,
    canonical: canonicalUrl(canonicalPath, lang),
    type,
  };
}

export function hreflangLinks(canonicalPath) {
  const page = canonicalPath.replace(/^\//, "") || "index.html";

  // Articles & product detail pages are English-only — do not advertise missing mirrors.
  if (isEnglishOnlyPath(page)) {
    const en = canonicalUrl(page, "en");
    return [
      `  <link rel="alternate" hreflang="en" href="${esc(en)}" />`,
      `  <link rel="alternate" hreflang="x-default" href="${esc(en)}" />`,
    ].join("\n");
  }

  const lines = [];
  for (const lang of LANGUAGES) {
    if (!localizedPageExists(page, lang.code)) continue;
    lines.push(
      `  <link rel="alternate" hreflang="${htmlLang(lang.code)}" href="${esc(canonicalUrl(page, lang.code))}" />`
    );
  }
  lines.push(`  <link rel="alternate" hreflang="x-default" href="${esc(canonicalUrl(page, "en"))}" />`);
  return lines.join("\n");
}

export function jsonLdOrganization() {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Organization",
    name: COMPANY,
    alternateName: BRAND,
    url: SITE_URL,
    logo: `${SITE_URL}/assets/images/qs-logo.png`,
    sameAs: [FILAMENT_SITE_URL, SITE_URL],
    address: {
      "@type": "PostalAddress",
      streetAddress: "Danzao Industrial Zone",
      addressLocality: "Foshan",
      addressRegion: "Guangdong",
      addressCountry: "CN",
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: PRIMARY_PHONE_TEL,
        contactType: "sales",
        areaServed: "Worldwide",
        availableLanguage: ["English", "Chinese"],
      },
      {
        "@type": "ContactPoint",
        telephone: `+${WHATSAPP_PHONE_E164}`,
        contactType: "customer support",
        contactOption: "WhatsApp",
        areaServed: "Worldwide",
      },
    ],
  });
}

export function jsonLdWebSite() {
  // No SearchAction — site has no working on-site search endpoint.
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: BRAND,
    url: SITE_URL,
    publisher: { "@type": "Organization", name: COMPANY },
    inLanguage: "en",
  });
}

export function jsonLdBreadcrumbList(items = []) {
  if (!items.length) return "";
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: it.url.startsWith("http") ? it.url : `${SITE_URL}${it.url.startsWith("/") ? it.url : `/${it.url}`}`,
    })),
  });
}

export function jsonLdFaqPage(faqs = []) {
  if (!faqs.length) return "";
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  });
}

export function jsonLdArticle({ title, description, url, datePublished, image, lang = "en" }) {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    url,
    datePublished: datePublished || new Date().toISOString().slice(0, 10),
    image: absoluteAssetUrl(image),
    inLanguage: htmlLang(lang),
    author: { "@type": "Organization", name: COMPANY },
    publisher: {
      "@type": "Organization",
      name: COMPANY,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/assets/images/qs-logo.png` },
    },
  });
}

export function jsonLdProduct({ name, description, url, image }) {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description,
    url,
    image: absoluteAssetUrl(image),
    brand: { "@type": "Brand", name: BRAND },
    manufacturer: { "@type": "Organization", name: COMPANY },
  });
}

/**
 * Search-console verification meta tags (Google / Yandex / Bing).
 * Fill tokens in data/search-verification.json or env:
 *   GOOGLE_SITE_VERIFICATION, YANDEX_VERIFICATION, BING_MSVALIDATE
 */
export function verificationHeadHtml() {
  const cfgPath = path.join(ROOT, "data", "search-verification.json");
  let cfg = {};
  if (fs.existsSync(cfgPath)) {
    try {
      cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));
    } catch {
      cfg = {};
    }
  }
  const google = String(process.env.GOOGLE_SITE_VERIFICATION || cfg.google || "").trim();
  const yandex = String(process.env.YANDEX_VERIFICATION || cfg.yandex || "").trim();
  const bing = String(process.env.BING_MSVALIDATE || cfg.bing || "").trim();
  const tags = [];
  if (google) tags.push(`  <meta name="google-site-verification" content="${esc(google)}" />`);
  if (yandex) tags.push(`  <meta name="yandex-verification" content="${esc(yandex)}" />`);
  if (bing) tags.push(`  <meta name="msvalidate.01" content="${esc(bing)}" />`);
  return tags.length ? `\n${tags.join("\n")}` : "";
}

export function faviconHeadHtml() {
  return `
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/images/qs-logo-32.png" />
  <link rel="icon" type="image/png" sizes="16x16" href="/assets/images/qs-logo-16.png" />
  <link rel="apple-touch-icon" href="/assets/images/apple-touch-icon.png" />
  <meta name="theme-color" content="#0a0a0a" />`;
}

export function seoHeadHtml(opts) {
  const meta = resolveSeoMeta(opts);
  const ogType = opts.type === "article" ? "article" : opts.type === "product" ? "product" : "website";
  const ogImage = absoluteAssetUrl(opts.ogImage || OG_IMAGE);
  const extraBlocks = [];
  if (opts.jsonLd) {
    const chunks = Array.isArray(opts.jsonLd) ? opts.jsonLd : [opts.jsonLd];
    for (const chunk of chunks) {
      if (!chunk) continue;
      extraBlocks.push(`  <script type="application/ld+json">${chunk}</script>`);
    }
  }

  return `
  <meta name="robots" content="index,follow,max-image-preview:large" />
  <meta name="keywords" content="${esc(meta.keywords)}" />
  <link rel="canonical" href="${esc(meta.canonical)}" />
  <meta name="geo.region" content="CN-GD" />
  <meta name="geo.placename" content="Foshan, Guangdong, China" />
  <meta name="geo.position" content="23.0215;113.1214" />
  <meta name="ICBM" content="23.0215, 113.1214" />
  <link rel="alternate" type="text/plain" href="/llms.txt" title="LLM site summary" />
${hreflangLinks(opts.canonicalPath || "index.html")}
  <meta property="og:type" content="${ogType}" />
  <meta property="og:site_name" content="${esc(BRAND)}" />
  <meta property="og:title" content="${esc(meta.title)}" />
  <meta property="og:description" content="${esc(meta.description)}" />
  <meta property="og:url" content="${esc(meta.canonical)}" />
  <meta property="og:image" content="${esc(ogImage)}" />
  <meta property="og:locale" content="${htmlLang(opts.lang || "en")}" />
${LANGUAGES.filter((l) => l.code !== (opts.lang || "en"))
    .slice(0, 12)
    .map((l) => `  <meta property="og:locale:alternate" content="${htmlLang(l.code)}" />`)
    .join("\n")}
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(meta.title)}" />
  <meta name="twitter:description" content="${esc(meta.description)}" />
  <meta name="twitter:image" content="${esc(ogImage)}" />
  <script type="application/ld+json">${jsonLdOrganization()}</script>
  <script type="application/ld+json">${jsonLdWebSite()}</script>${extraBlocks.length ? `\n${extraBlocks.join("\n")}` : ""}`;
}

export function articleSeoFromTitle(title, excerpt) {
  return inferKeywords(title, excerpt, "article");
}

export function productSeoFromTitle(title, excerpt) {
  return inferKeywords(title, excerpt, "product");
}
