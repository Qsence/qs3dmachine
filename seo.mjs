import fs from "node:fs";
import path from "node:path";
import { LANGUAGES } from "./languages.mjs";
import { relPage } from "./ui-strings.mjs";

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export const SITE_URL = process.env.SITE_URL || "https://qsfoodmach.com";
export const OG_IMAGE = `${SITE_URL}/assets/source-images/qsfoodmach_com/upload/images/company/6105/baseset/2026/05/27/1779855468357628.webp`;
export const COMPANY = "Foshan Qianshuo Technology Co., Ltd.";
export const BRAND = "QSfoodmach";

const ROOT = process.cwd();
const KEYWORDS_PATH = path.join(ROOT, "data", "seo-keywords.json");

const GLOBAL_KEYWORDS =
  "commercial food machinery,food processing equipment,vegetable washer,vegetable cutter,meat cutting machine,food dryer,stir fry machine,poultry slaughtering equipment,chicken processing line,QSfoodmach,Qianshuo Technology,Foshan China,OEM food machine,export food equipment";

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
  const lines = LANGUAGES.map((lang) => {
    const href = canonicalUrl(page, lang.code);
    return `  <link rel="alternate" hreflang="${htmlLang(lang.code)}" href="${esc(href)}" />`;
  });
  lines.push(`  <link rel="alternate" hreflang="x-default" href="${esc(canonicalUrl(page, "en"))}" />`);
  return lines.join("\n");
}

export function jsonLdOrganization() {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Organization",
    name: COMPANY,
    url: SITE_URL,
    logo: OG_IMAGE,
    sameAs: [],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Foshan",
      addressRegion: "Guangdong",
      addressCountry: "CN",
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+852-53070568",
      contactType: "sales",
      areaServed: "Worldwide",
    },
  });
}

export function jsonLdWebSite() {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: BRAND,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/products.html?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  });
}

export function jsonLdArticle({ title, description, url, datePublished, image }) {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description,
    url,
    datePublished: datePublished || new Date().toISOString().slice(0, 10),
    image: image || OG_IMAGE,
    author: { "@type": "Organization", name: COMPANY },
    publisher: {
      "@type": "Organization",
      name: COMPANY,
      logo: { "@type": "ImageObject", url: OG_IMAGE },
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
    image: image || OG_IMAGE,
    brand: { "@type": "Brand", name: BRAND },
    manufacturer: { "@type": "Organization", name: COMPANY },
  });
}

export function seoHeadHtml(opts) {
  const meta = resolveSeoMeta(opts);
  const ogType = opts.type === "article" ? "article" : opts.type === "product" ? "product" : "website";
  const jsonLd = opts.jsonLd || "";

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
  <meta property="og:image" content="${esc(OG_IMAGE)}" />
  <meta property="og:locale" content="${htmlLang(opts.lang || "en")}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(meta.title)}" />
  <meta name="twitter:description" content="${esc(meta.description)}" />
  <meta name="twitter:image" content="${esc(OG_IMAGE)}" />
  <script type="application/ld+json">${jsonLdOrganization()}</script>
  <script type="application/ld+json">${jsonLdWebSite()}</script>${jsonLd ? `\n  <script type="application/ld+json">${jsonLd}</script>` : ""}`;
}

export function articleSeoFromTitle(title, excerpt) {
  return inferKeywords(title, excerpt, "article");
}

export function productSeoFromTitle(title, excerpt) {
  return inferKeywords(title, excerpt, "product");
}
