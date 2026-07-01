import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { esc, imgPath, localHref, pageShell } from "./layout.mjs";
import { getUi, relPage } from "./ui-strings.mjs";

const ROOT = process.cwd();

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

export function newsPageBody(depth = 0, lang = "en") {
  const ui = getUi(lang);
  const href = (p) => localHref(p, depth, lang);
  const img = (src) => imgPath(src, depth);
  const items = loadNewsItems(lang);

  const cards = items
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
      <div class="news-grid">${cards}</div>
    </div>
  </section>
</main>`;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  const html = pageShell({
    title: "News | Foshan Qianshuo Technology Co., Ltd",
    description: "Latest blog posts and knowledge articles from Qianshuo Technology.",
    active: "news.html",
    depth: 0,
    lang: "en",
    body: newsPageBody(0)
  });
  fs.writeFileSync(path.join(ROOT, "news.html"), html, "utf8");
  console.log("built news.html,", loadNewsItems().length, "articles");
}
