import fs from "node:fs";
import path from "node:path";
import { decodeHtml, esc, imgPath, localHref } from "./layout.mjs";

const HOMEPAGE_NEWS_ROWS = 2;
const HOMEPAGE_NEWS_COLS = 3;
const HOMEPAGE_NEWS_LIMIT = HOMEPAGE_NEWS_ROWS * HOMEPAGE_NEWS_COLS;

export function parseBanners(html) {
  const items = [];
  for (const m of html.matchAll(/sk-index-slide-item[\s\S]*?data-original="([^"]+)"[\s\S]*?alt="([^"]*)"/gi)) {
    items.push({ img: m[1], alt: decodeHtml(m[2]) });
  }
  return items;
}

export function parseAbout(html) {
  const title = decodeHtml((html.match(/sk-index-company-info-title[^>]*>([^<]+)/) || [])[1] || "ABOUT US");
  const desc = decodeHtml((html.match(/sk-index-company-info-desc[^>]*>([^<]+)/) || [])[1] || "");
  const text = decodeHtml((html.match(/sk-index-company-info-text[^>]*>([\s\S]*?)<\/div>/) || [])[1] || "");
  const img = (html.match(/sk-index-company-img[\s\S]*?data-original="([^"]+)"/) || [])[1] || "";
  const explore = decodeHtml((html.match(/sk-index-company-info-link[\s\S]*?>([^<]+)</) || [])[1] || "Explore more").replace(/\s*→.*$/, "").trim();
  return { title, desc, text, img, explore };
}

export function parseProductTabs(html) {
  const tabs = [];
  const navLabels = [...html.matchAll(/sk-index-product-nav-link[^>]*>([^<]+)</g)].map((m) => decodeHtml(m[1]));
  const lists = [...html.matchAll(/<div class="sk-index-product-list[^"]*" id="tabProductData-\d+">([\s\S]*?)<div class="sk-indextow-button">([\s\S]*?)<\/div>\s*<\/div>/g)];

  lists.forEach((block, i) => {
    const content = block[1];
    const exploreBlock = block[2];
    const explore = (exploreBlock.match(/href="([^"]+)"/) || [])[1] || "";
    const exploreLabel = decodeHtml((exploreBlock.match(/>([^<]+)</) || [])[1] || "Explore more").replace(/<[^>]+>/g, "").trim();
    const products = [];
    for (const m of content.matchAll(/sk-index-product-item[\s\S]*?href="([^"]+\.html)"[\s\S]*?data-original="([^"]+)"[\s\S]*?sk-index-product-title[\s\S]*?<a[^>]+title="([^"]*)"[\s\S]*?>([\s\S]*?)<\/a>/gi)) {
      const title = decodeHtml(m[4].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() || m[3]);
      products.push({ href: m[1], img: m[2], title });
    }
    tabs.push({ label: navLabels[i] || `Tab ${i + 1}`, explore, exploreLabel, products });
  });
  return tabs;
}

export function parseServerItems(html) {
  const section = (html.match(/sk-index-server-box([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>\s*<div class="sk-index-chart"/) || [])[1] || "";
  const items = [];
  for (const m of section.matchAll(/sk-index-server-item[\s\S]*?data-original="([^"]+)"[\s\S]*?sk-index-server-title[\s\S]*?>\s*([\s\S]*?)\s*<\/div>[\s\S]*?sk-index-server-desc">([^<]+)/gi)) {
    items.push({ img: m[1], title: decodeHtml(m[2]), desc: decodeHtml(m[3]) });
  }
  return items;
}

export function parseAdvItems(html) {
  const block = (html.match(/sk-index-adv[\s\S]*?(?=<div class="sk-index-cases")/) || [])[0] || "";
  const items = [];
  for (const m of block.matchAll(/sk-index-adv-list-item[\s\S]*?sk-index-adv-list-item-title">([^<]+)<[\s\S]*?sk-index-adv-list-item-text">([^<]+)/gi)) {
    items.push({ title: decodeHtml(m[1]), text: decodeHtml(m[2]) });
  }
  const img = (block.match(/sk-index-adv-img[\s\S]*?data-original="([^"]+)"/) || [])[1] || "";
  const label = decodeHtml((block.match(/sk-index-title-item[^>]*><span>([^<]+)/) || [])[1] || "Company advantages");
  const subtitle = decodeHtml((block.match(/sk-index-title-text[^>]*>([^<]+)/) || [])[1] || "");
  return { img, label, subtitle, items };
}

export function parseCases(html) {
  const block = (html.match(/sk-index-cases[\s\S]*?(?=<div class="sk-index-blog")/) || [])[0] || "";
  const label = decodeHtml((block.match(/sk-index-title-item[^>]*><span>([^<]+)/) || [])[1] || "Excellent Cases");
  const subtitle = decodeHtml((block.match(/sk-index-title-text[^>]*>([^<]+)/) || [])[1] || "");
  const imgs = [];
  for (const m of block.matchAll(/sk-index-cases-item[\s\S]*?data-original="([^"]+)"/gi)) {
    imgs.push(m[1]);
  }
  return { label, subtitle, imgs };
}

export function loadLocalNewsItems(lang = "en") {
  const langFile = path.join(process.cwd(), "data", `news-${lang}.json`);
  if (fs.existsSync(langFile)) {
    try {
      return JSON.parse(fs.readFileSync(langFile, "utf8"));
    } catch {
      return [];
    }
  }
  if (lang === "en") {
    const indexPath = path.join(process.cwd(), "articles", "index.json");
    if (fs.existsSync(indexPath)) {
      return JSON.parse(fs.readFileSync(indexPath, "utf8")).map((a) => ({
        date: a.date,
        href: `/articles/${a.filename}`,
        title: a.title,
        excerpt: a.excerpt,
        img: a.img || "",
      }));
    }
  }
  return [];
}

export function mergeNewsItems(scrapedItems, localItems) {
  const seen = new Set();
  const out = [];
  for (const item of localItems) {
    const key = item.href || item.filename;
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  for (const item of scrapedItems) {
    const key = item.href || item.filename;
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

export function parseNews(html) {
  const block = (html.match(/sk-index-blog[\s\S]*?(?=<\/div>\s*<\/div>\s*<!-- Main Footer|<\/div>\s*<\/div>\s*<\/div>\s*<!-- Main Footer)/) || [])[0] || html;
  const label = decodeHtml((block.match(/sk-index-title-item[^>]*><span>([^<]+)/) || [])[1] || "News & Updates");
  const subtitle = decodeHtml((block.match(/sk-index-title-text[^>]*>([^<]+)/) || [])[1] || "");
  const items = parseNewsList(block);
  return { label, subtitle, items };
}

export function parseNewsList(html) {
  const items = [];
  for (const m of html.matchAll(
    /sk-list-news-item[\s\S]*?href="(?:[^"]*\/)?articles\/([^"]+\.html)"[\s\S]*?data-original="([^"]+)"[\s\S]*?icon-shizhong"><\/i>\s*([^<]+)[\s\S]*?sk-list-news-item-title[\s\S]*?title="([^"]*)"[\s\S]*?>([^<]+)<[\s\S]*?sk-list-news-item-desc">([^<]+)/gi
  )) {
    items.push({
      date: decodeHtml(m[3].trim()),
      href: `/articles/${m[1]}`,
      title: decodeHtml((m[5] || m[4]).trim()),
      excerpt: decodeHtml(m[6].trim()),
      img: m[2]
    });
  }
  return items;
}

export function parseHotProductSection(html) {
  const block = (html.match(/sk-index-product[\s\S]*?(?=<div class="sk-index-server")/) || [])[0] || "";
  const label = decodeHtml((block.match(/sk-index-title-item[^>]*><span>([^<]+)/) || [])[1] || "Hot product");
  const subtitle = decodeHtml((block.match(/sk-index-title-text[^>]*>([^<]+)/) || [])[1] || "");
  return { label, subtitle };
}

export function parseChartCta(html) {
  const block = (html.match(/sk-index-chart[\s\S]*?(?=<div class="sk-index-adv")/) || [])[0] || "";
  const title = decodeHtml((block.match(/sk-index-chart-title[^>]*>([\s\S]*?)<\/div>/) || [])[1] || "").replace(/<[^>]+>/g, "").trim();
  const btn = decodeHtml((block.match(/sk-index-chart-text[\s\S]*?>([\s\S]*?)<\/a>/) || [])[1] || "Contact Us").replace(/<[^>]+>/g, "").trim();
  return { title, btn };
}

export function parseUiStrings(html) {
  const viewDetails = decodeHtml((html.match(/sk-index-product-more[\s\S]*?<span>([^<]+)/) || [])[1] || "View Details");
  return { viewDetails };
}

function sectionHead(label, title) {
  return `<header class="section-head">
    <p class="section-label">${esc(label)}</p>
    <h2>${esc(title)}</h2>
  </header>`;
}

export function buildHomepageBody(raw, depth = 0, lang = "en") {
  const banners = parseBanners(raw);
  const about = parseAbout(raw);
  const hot = parseHotProductSection(raw);
  const productTabs = parseProductTabs(raw);
  const serverItems = parseServerItems(raw);
  const chart = parseChartCta(raw);
  const adv = parseAdvItems(raw);
  const cases = parseCases(raw);
  const parsedNews = parseNews(raw);
  const localNews = loadLocalNewsItems(lang);
  const news = {
    ...parsedNews,
    items: mergeNewsItems(parsedNews.items, localNews),
  };
  const ui = parseUiStrings(raw);

  const href = (p) => localHref(p, depth, lang);
  const img = (p) => imgPath(p, depth);

  function productCard(p) {
    return `<article class="product-card">
  <a class="product-card-media" href="${href(p.href)}">
    <img src="${img(p.img)}" alt="${esc(p.title)}" loading="lazy" decoding="async" />
    <span class="product-card-overlay">${esc(ui.viewDetails)}</span>
  </a>
  <div class="product-card-body">
    <h3><a href="${href(p.href)}">${esc(p.title)}</a></h3>
    <a class="product-more" href="${href(p.href)}">${esc(ui.viewDetails)} <span aria-hidden="true">→</span></a>
  </div>
</article>`;
  }

  const bannerHtml = banners.length
    ? `<section class="hero-slider" data-slider>
  <div class="hero-track">${banners
    .map(
      (b, i) => `<div class="hero-slide${i === 0 ? " is-active" : ""}">
    <img src="${img(b.img)}" alt="${esc(b.alt)}" loading="${i === 0 ? "eager" : "lazy"}" decoding="async" />
  </div>`
    )
    .join("")}</div>
  <button class="hero-nav hero-prev" type="button" aria-label="Previous slide">‹</button>
  <button class="hero-nav hero-next" type="button" aria-label="Next slide">›</button>
  <div class="hero-dots">${banners.map((_, i) => `<button type="button" class="hero-dot${i === 0 ? " is-active" : ""}" aria-label="Slide ${i + 1}"></button>`).join("")}</div>
</section>`
    : "";

  const tabsHtml = productTabs
    .map(
      (tab, i) => `<div class="product-panel${i === 0 ? " is-active" : ""}" data-panel="${i}">
  <div class="product-grid">${tab.products.map(productCard).join("")}</div>
  <div class="panel-more"><a href="${href(tab.explore)}">${esc(tab.exploreLabel)} →</a></div>
</div>`
    )
    .join("");

  return {
    body: `${bannerHtml}
<main>
  <section class="section about-section">
    <div class="container about-grid">
      <div class="about-copy">
        <p class="section-label">${esc(about.title)}</p>
        <h2>${esc(about.desc)}</h2>
        <p>${esc(about.text)}</p>
        <a class="text-link" href="${href("aboutus")}">${esc(about.explore)} →</a>
      </div>
      <div class="about-media">
        <img src="${img(about.img)}" alt="${esc(about.desc)}" loading="lazy" decoding="async" />
      </div>
    </div>
  </section>

  <section class="section section-alt hot-products">
    <div class="container">
      ${sectionHead(hot.label, hot.subtitle)}
      <div class="product-tabs" role="tablist">${productTabs
        .map(
          (tab, i) =>
            `<button type="button" class="product-tab${i === 0 ? " is-active" : ""}" role="tab" data-tab="${i}">${esc(tab.label)}</button>`
        )
        .join("")}</div>
      ${tabsHtml}
    </div>
  </section>

  <section class="section server-section">
    <div class="container server-grid">${serverItems
      .map(
        (item) => `<article class="server-card">
      <img src="${img(item.img)}" alt="${esc(item.title)}" loading="lazy" decoding="async" />
      <h3>${esc(item.title)}</h3>
      <p>${esc(item.desc)}</p>
    </article>`
      )
      .join("")}</div>
  </section>

  <section class="chart-cta" style="background-image:url('${img("/template/A-70/static/picture/chart-img.webp")}')">
    <div class="container chart-inner">
      <h2>${esc(chart.title)}</h2>
      <a class="btn btn-primary" href="${href("contacts")}">${esc(chart.btn)}</a>
    </div>
  </section>

  <section class="section section-alt adv-section">
    <div class="container">
      ${sectionHead(adv.label, adv.subtitle)}
      <div class="adv-grid">
        <div class="adv-media">
          <img src="${img(adv.img)}" alt="${esc(adv.label)}" loading="lazy" decoding="async" />
        </div>
        <div class="adv-list">${adv.items
          .map(
            (item) => `<article class="adv-item">
          <h3>${esc(item.title)}</h3>
          <p>${esc(item.text)}</p>
        </article>`
          )
          .join("")}</div>
      </div>
    </div>
  </section>

  <section class="section cases-section">
    <div class="container">
      ${sectionHead(cases.label, cases.subtitle)}
    </div>
    <div class="cases-track">${cases.imgs
      .map(
        (src) => `<a class="case-item" href="${img(src)}" target="_blank" rel="noopener">
      <img src="${img(src)}" alt="" loading="lazy" decoding="async" />
    </a>`
      )
      .join("")}</div>
  </section>

  <section class="section section-alt news-section">
    <div class="container">
      ${sectionHead(news.label, news.subtitle)}
      <div class="news-grid">${news.items.slice(0, HOMEPAGE_NEWS_LIMIT)
        .map(
          (item) => {
            const media = item.img
              ? `<a class="news-card-media" href="${href(item.href)}">
          <img src="${img(item.img)}" alt="${esc(item.title)}" loading="lazy" decoding="async" />
        </a>`
              : "";
            return `<article class="news-card">
        ${media}
        <div class="news-card-body">
          <time>${esc(item.date)}</time>
          <h3><a href="${href(item.href)}">${esc(item.title)}</a></h3>
          <p>${esc(item.excerpt)}</p>
        </div>
      </article>`;
          }
        )
        .join("")}</div>
    </div>
  </section>
</main>`,
    meta: { banners, about, productTabs, serverItems, adv, cases, news }
  };
}

export function parsePageMeta(html) {
  const title = decodeHtml((html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || "").trim());
  const description = decodeHtml((html.match(/<meta name=["']description["'] content=["']([^"']*)["']/i)?.[1] || "").trim());
  return { title, description };
}
