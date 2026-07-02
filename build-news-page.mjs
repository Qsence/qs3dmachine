import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { esc, imgPath, localHref, pageShell } from "./layout.mjs";
import { getUi, relPage } from "./ui-strings.mjs";

const ROOT = process.cwd();
export const NEWS_ROWS_PER_PAGE = 3;
export const NEWS_COLS = 3;
export const NEWS_PER_PAGE = NEWS_ROWS_PER_PAGE * NEWS_COLS;

function loadNewsItems(lang = "en") {
  const langFile = path.join(ROOT, "data", `news-${lang}.json`);
  if (fs.existsSync(langFile)) {
    const items = JSON.parse(fs.readFileSync(langFile, "utf8"));
    if (items.length) return items;
  }
  const parsedPath = path.join(ROOT, "data/homepage-parsed.json");
  if (fs.existsSync(parsedPath)) {
    const items = JSON.parse(fs.readFileSync(parsedPath, "utf8")).news?.items || [];
    if (items.length) return items;
  }
  return JSON.parse(fs.readFileSync(path.join(ROOT, "articles/index.json"), "utf8")).map((a) => ({
    date: a.date,
    href: `/articles/${a.filename}`,
    title: a.title,
    excerpt: a.excerpt,
    img: a.img || ""
  }));
}

export function newsPageFilename(pageNum) {
  return pageNum <= 1 ? "news.html" : `news-page-${pageNum}.html`;
}

function paginationHtml(depth, lang, currentPage, totalPages) {
  if (totalPages <= 1) return "";
  const ui = getUi(lang);
  const prev = currentPage > 1 ? relPage(newsPageFilename(currentPage - 1), lang) : null;
  const next = currentPage < totalPages ? relPage(newsPageFilename(currentPage + 1), lang) : null;
  const nums = [];
  for (let i = 1; i <= totalPages; i += 1) {
    const href = relPage(newsPageFilename(i), lang);
    if (i === currentPage) {
      nums.push(`<span class="pagination__current" aria-current="page">${i}</span>`);
    } else {
      nums.push(`<a href="${href}">${i}</a>`);
    }
  }
  return `<nav class="pagination" aria-label="News pages">
    ${prev ? `<a class="pagination__prev" href="${prev}">${esc(ui.common?.prev || "Previous")}</a>` : `<span class="pagination__prev is-disabled">${esc(ui.common?.prev || "Previous")}</span>`}
    <div class="pagination__nums">${nums.join("")}</div>
    ${next ? `<a class="pagination__next" href="${next}">${esc(ui.common?.next || "Next")}</a>` : `<span class="pagination__next is-disabled">${esc(ui.common?.next || "Next")}</span>`}
  </nav>`;
}

function renderCards(items, depth, lang) {
  const href = (p) => localHref(p, depth, lang);
  const img = (src) => imgPath(src, depth);
  return items
    .map((item) => {
      const articleHref = href(item.href.replace(/^\//, ""));
      const image = item.img
        ? `<a class="news-card-media" href="${articleHref}">
          <img src="${img(item.img)}" alt="${esc(item.title)}" loading="lazy" decoding="async" />
        </a>`
        : "";
      return `<article class="news-card">
        ${image}
        <div class="news-card-body">
          <time>${esc(item.date)}</time>
          <h3><a href="${articleHref}">${item.title}</a></h3>
          <p>${item.excerpt}</p>
        </div>
      </article>`;
    })
    .join("");
}

export function newsPageBody(depth = 0, lang = "en", pageNum = 1) {
  const ui = getUi(lang);
  const items = loadNewsItems(lang);
  const totalPages = Math.max(1, Math.ceil(items.length / NEWS_PER_PAGE));
  const page = Math.min(Math.max(1, pageNum), totalPages);
  const slice = items.slice((page - 1) * NEWS_PER_PAGE, page * NEWS_PER_PAGE);

  return `<main>
  <section class="section news-page">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="${relPage("index.html", lang)}">${esc(ui.common.home)}</a>
        <span>/</span>
        <span>${esc(ui.nav.news)}</span>
      </nav>
      <div class="news-page-header">
        <p class="section-label">${esc(ui.nav.news)}</p>
        <h1>${esc(ui.nav.news)}</h1>
      </div>
      <div class="news-grid">${renderCards(slice, depth, lang)}</div>
      ${paginationHtml(depth, lang, page, totalPages)}
    </div>
  </section>
</main>`;
}

export function buildAllNewsPages({ lang = "en", depth = 0, outDir = ROOT, title, description } = {}) {
  const items = loadNewsItems(lang);
  const totalPages = Math.max(1, Math.ceil(items.length / NEWS_PER_PAGE));
  const ui = getUi(lang);
  const defaultTitle = `${ui.nav.news} | Foshan QSence Technology Co., Ltd.`;
  const defaultDesc =
    "Latest blog posts and knowledge articles about commercial food dryers, vegetable processing, meat cutting and poultry slaughtering equipment from QSfoodmach.";

  const written = [];
  for (let page = 1; page <= totalPages; page += 1) {
    const filename = newsPageFilename(page);
    const html = pageShell({
      title: title || defaultTitle,
      description: description || defaultDesc,
      active: "news.html",
      depth,
      lang,
      pageKey: "news.html",
      canonicalPath: filename,
      body: newsPageBody(depth, lang, page)
    });
    fs.writeFileSync(path.join(outDir, filename), html, "utf8");
    written.push(filename);
  }
  return { written, totalPages, itemCount: items.length };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  const result = buildAllNewsPages({ lang: "en", depth: 0 });
  console.log("built", result.written.join(", "), `(${result.itemCount} articles, ${result.totalPages} pages)`);
}
