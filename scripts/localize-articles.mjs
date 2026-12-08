#!/usr/bin/env node
/**
 * Localize all articles into each language folder articles directory for SEO + GEO.
 * - Translates title, excerpt, keywords, body
 * - Writes HTML via pageShell
 * - Writes articles/i18n/{slug}.json packs and data/news-{lang}.json
 *
 * Usage: node scripts/localize-articles.mjs [--limit N] [--langs jp,de] [--skip-body]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LANGUAGES } from "../languages.mjs";
import { SITE_URL, articleSeoFromTitle, jsonLdArticle, resolveSeoMeta } from "../seo.mjs";
import { esc, pageShell } from "../layout.mjs";
import { translateText, translateHtml, flushTranslateCache } from "./i18n-translate.mjs";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const ARTICLES_DIR = path.join(ROOT, "articles");
const INDEX_PATH = path.join(ARTICLES_DIR, "index.json");
const I18N_DIR = path.join(ARTICLES_DIR, "i18n");

const args = process.argv.slice(2);
function argVal(name) {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : null;
}
const LIMIT = Number(argVal("--limit") || 0) || 0;
const SKIP_BODY = args.includes("--skip-body");
const ONLY_LANGS = (argVal("--langs") || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const index = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));
const articles = LIMIT ? index.slice(0, LIMIT) : index;
const targetLangs = LANGUAGES.filter((l) => l.code !== "en").filter(
  (l) => !ONLY_LANGS.length || ONLY_LANGS.includes(l.code)
);

function extractFromEnglishHtml(html) {
  const body =
    html.match(/<article class="card article-content">([\s\S]*?)<\/article>/)?.[1]?.trim() || "";
  // Drop trailing tags line if present
  const cleaned = body.replace(/<p class="contact-form-note"[\s\S]*$/i, "").trim();
  return cleaned;
}

function displayDateForLang(display, langCode) {
  // Keep original English short date for consistency across locales
  return display;
}

function readPack(i18nPath, slug, entry, enBody) {
  const pack = fs.existsSync(i18nPath)
    ? JSON.parse(fs.readFileSync(i18nPath, "utf8"))
    : { slug, en: {} };
  pack.en = {
    title: entry.title,
    excerpt: entry.excerpt,
    keywords: articleSeoFromTitle(entry.title, entry.excerpt),
    bodyHtml: enBody,
  };
  return pack;
}

/** Merge one language entry without clobbering sibling langs (parallel workers). */
function writeLangPack(i18nPath, slug, entry, enBody, langCode, langData) {
  fs.mkdirSync(path.dirname(i18nPath), { recursive: true });
  const lockPath = `${i18nPath}.lock`;
  const start = Date.now();
  while (fs.existsSync(lockPath)) {
    if (Date.now() - start > 30000) break;
    const end = Date.now() + 40;
    while (Date.now() < end) {
      /* spin */
    }
  }
  try {
    fs.writeFileSync(lockPath, String(process.pid));
  } catch {
    /* best-effort */
  }
  try {
    const pack = readPack(i18nPath, slug, entry, enBody);
    pack[langCode] = { ...(pack[langCode] || {}), ...langData };
    fs.writeFileSync(i18nPath, JSON.stringify(pack, null, 2) + "\n", "utf8");
    return pack;
  } finally {
    try {
      fs.unlinkSync(lockPath);
    } catch {
      /* ignore */
    }
  }
}

async function localizeOne(entry, lang) {
  const slug = entry.filename.replace(/\.html$/, "");
  const enPath = path.join(ARTICLES_DIR, entry.filename);
  if (!fs.existsSync(enPath)) throw new Error(`Missing ${entry.filename}`);
  const enHtml = fs.readFileSync(enPath, "utf8");
  const enBody = extractFromEnglishHtml(enHtml);

  const i18nPath = path.join(I18N_DIR, `${slug}.json`);
  let pack = readPack(i18nPath, slug, entry, enBody);

  const existing = pack[lang.code];
  const metaMissing =
    !existing?.title ||
    existing.title === entry.title ||
    !existing?.excerpt ||
    existing.excerpt === entry.excerpt;

  if (metaMissing) {
    console.log(`  translate meta ${lang.code}: ${slug}`);
    const title = await translateText(entry.title, lang.code);
    const excerpt = await translateText(entry.excerpt, lang.code);
    const keywords = await translateText(pack.en.keywords, lang.code);
    pack = writeLangPack(i18nPath, slug, entry, enBody, lang.code, {
      ...(pack[lang.code] || {}),
      title,
      excerpt,
      keywords,
    });
  }

  const existingBody = pack[lang.code]?.bodyHtml || "";
  const bodyDone =
    pack[lang.code]?.bodyTranslated === true ||
    (existingBody &&
      existingBody !== enBody &&
      existingBody.length > Math.min(120, enBody.length * 0.5));

  if (!SKIP_BODY && !bodyDone) {
    console.log(`  translate body ${lang.code}: ${slug}`);
    const bodyHtml = await translateHtml(enBody, lang.code);
    pack = writeLangPack(i18nPath, slug, entry, enBody, lang.code, {
      ...(pack[lang.code] || {}),
      bodyHtml,
      bodyTranslated: true,
    });
  } else if (SKIP_BODY && !pack[lang.code].bodyHtml) {
    // Meta-only mode: keep English body but localized chrome/meta (still useful for SEO listings)
    pack = writeLangPack(i18nPath, slug, entry, enBody, lang.code, {
      ...(pack[lang.code] || {}),
      bodyHtml: enBody,
    });
  }

  const t = pack[lang.code];
  const title = t.title || entry.title;
  const excerpt = t.excerpt || entry.excerpt;
  const bodyHtml = t.bodyHtml || enBody;
  const keywords = t.keywords || articleSeoFromTitle(title, excerpt);
  const cover = entry.img;
  const iso =
    entry.filename.match(/(\d{8})\.html$/)?.[1]?.replace(/(\d{4})(\d{2})(\d{2})/, "$1-$2-$3") ||
    "2026-11-01";

  const canonicalPath = `articles/${entry.filename}`;
  const meta = resolveSeoMeta({
    pageKey: "article",
    lang: lang.code,
    title: `${title} | QS3Dmachine`,
    description: excerpt,
    canonicalPath,
    keywords,
    type: "article",
  });

  // depth 2: /lang_xx/articles/file.html
  const html = pageShell({
    title: meta.title,
    description: meta.description,
    active: "news.html",
    depth: 2,
    lang: lang.code,
    pageKey: "article",
    canonicalPath,
    keywords: meta.keywords,
    seoType: "article",
    ogImage: cover,
    breadcrumbs: [
      { name: "Home", url: "/" },
      { name: "News", url: "/news.html" },
      { name: title, url: `/${lang.path}/articles/${entry.filename}` },
    ],
    jsonLdExtra: jsonLdArticle({
      title,
      description: excerpt,
      url: `${SITE_URL}/${lang.path}/articles/${entry.filename}`,
      datePublished: iso,
      image: cover,
      lang: lang.code,
    }),
    body: `<main>
  <section class="hero">
    <div class="container">
      <span class="eyebrow">News &amp; Knowledge</span>
      <h1>${esc(title)}</h1>
      <p class="lead">${esc(displayDateForLang(entry.date, lang.code))}</p>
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

  const outDir = path.join(ROOT, lang.path, "articles");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, entry.filename), html, "utf8");
  return { title, excerpt, keywords, filename: entry.filename, date: entry.date, img: cover };
}

async function main() {
  fs.mkdirSync(I18N_DIR, { recursive: true });
  console.log(`Localizing ${articles.length} articles × ${targetLangs.length} languages`);

  const newsByLang = {};
  for (const lang of targetLangs) newsByLang[lang.code] = [];

  // English news seed uses index as-is
  newsByLang.en = index.map((a) => ({
    date: a.date,
    href: `/articles/${a.filename}`,
    title: a.title,
    excerpt: a.excerpt,
    img: a.img || "",
  }));

  for (const entry of articles) {
    console.log("Article:", entry.filename);
    for (const lang of targetLangs) {
      try {
        const loc = await localizeOne(entry, lang);
        newsByLang[lang.code].push({
          date: loc.date,
          href: `/${lang.path}/articles/${loc.filename}`,
          title: loc.title,
          excerpt: loc.excerpt,
          img: loc.img || "",
        });
      } catch (err) {
        console.error("FAIL", entry.filename, lang.code, err.message || err);
        newsByLang[lang.code].push({
          date: entry.date,
          href: `/articles/${entry.filename}`,
          title: entry.title,
          excerpt: entry.excerpt,
          img: entry.img || "",
        });
      }
    }
  }

  // Keep full index order for langs (re-read packs for articles not in LIMIT run)
  if (LIMIT) {
    for (const lang of targetLangs) {
      const full = [];
      for (const entry of index) {
        const slug = entry.filename.replace(/\.html$/, "");
        const packPath = path.join(I18N_DIR, `${slug}.json`);
        if (fs.existsSync(packPath)) {
          const pack = JSON.parse(fs.readFileSync(packPath, "utf8"));
          const t = pack[lang.code];
          if (t?.title) {
            full.push({
              date: entry.date,
              href: `/${lang.path}/articles/${entry.filename}`,
              title: t.title,
              excerpt: t.excerpt || entry.excerpt,
              img: entry.img || "",
            });
            continue;
          }
        }
        full.push({
          date: entry.date,
          href: `/articles/${entry.filename}`,
          title: entry.title,
          excerpt: entry.excerpt,
          img: entry.img || "",
        });
      }
      newsByLang[lang.code] = full;
    }
  }

  for (const [code, items] of Object.entries(newsByLang)) {
    fs.writeFileSync(
      path.join(ROOT, "data", `news-${code}.json`),
      JSON.stringify(items, null, 2) + "\n",
      "utf8"
    );
  }

  // Rebuild English article shells so hreflang picks up new lang_*/articles mirrors
  console.log("Refreshing English article hreflang…");
  for (const entry of index) {
    const enPath = path.join(ARTICLES_DIR, entry.filename);
    if (!fs.existsSync(enPath)) continue;
    const enHtml = fs.readFileSync(enPath, "utf8");
    const enBody = extractFromEnglishHtml(enHtml);
    const cover = entry.img;
    const iso =
      entry.filename.match(/(\d{8})\.html$/)?.[1]?.replace(/(\d{4})(\d{2})(\d{2})/, "$1-$2-$3") ||
      "2026-11-01";
    const keywords = articleSeoFromTitle(entry.title, entry.excerpt);
    const canonicalPath = `articles/${entry.filename}`;
    const meta = resolveSeoMeta({
      pageKey: "article",
      lang: "en",
      title: `${entry.title} | QS3Dmachine`,
      description: entry.excerpt,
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
        { name: entry.title, url: `/${canonicalPath}` },
      ],
      jsonLdExtra: jsonLdArticle({
        title: entry.title,
        description: entry.excerpt,
        url: `${SITE_URL}/${canonicalPath}`,
        datePublished: iso,
        image: cover,
        lang: "en",
      }),
      body: `<main>
  <section class="hero">
    <div class="container">
      <span class="eyebrow">News &amp; Knowledge</span>
      <h1>${esc(entry.title)}</h1>
      <p class="lead">${esc(entry.date)}</p>
    </div>
  </section>
  <section class="section">
    <div class="container">
      <article class="card article-content">${enBody}
        <p class="contact-form-note" style="margin-top:20px">Tags: ${esc(keywords)}</p>
      </article>
    </div>
  </section>
</main>`,
    });
    fs.writeFileSync(enPath, html, "utf8");
  }

  flushTranslateCache();
  console.log("Done. Wrote localized articles + news-*.json + refreshed EN hreflang");
}

main().catch((e) => {
  console.error(e);
  flushTranslateCache();
  process.exit(1);
});
