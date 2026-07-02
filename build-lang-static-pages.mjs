import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { aboutPageBody } from "./build-about-page.mjs";
import { casePageBody } from "./build-case-page.mjs";
import { contactPageBody } from "./build-contact-page.mjs";
import { buildAllNewsPages } from "./build-news-page.mjs";
import { productsHubBody } from "./build-products-page.mjs";
import { workshopsPageBody } from "./build-workshops-page.mjs";
import { parseNews, parseNewsList, parsePageMeta } from "./homepage-builder.mjs";
import { pageShell } from "./layout.mjs";
import { LANGUAGES } from "./languages.mjs";
import { getUi, sourcePageUrl } from "./ui-strings.mjs";
import {
  parseAboutPage,
  parseContactPage,
  parseGalleryPage,
  parseProductsIntro
} from "./static-page-parser.mjs";

const ROOT = process.cwd();
const headers = { "user-agent": "Mozilla/5.0" };

const STATIC_PAGES = [
  {
    file: "about.html",
    active: "about.html",
    body: aboutPageBody,
    key: "about.html",
    parse: parseAboutPage
  },
  {
    file: "contact.html",
    active: "contact.html",
    body: contactPageBody,
    key: "contact.html",
    parse: parseContactPage
  },
  {
    file: "products.html",
    active: "products.html",
    body: productsHubBody,
    key: "products.html",
    parse: parseProductsIntro
  },
  {
    file: "workshops.html",
    active: "workshops.html",
    body: workshopsPageBody,
    key: "workshops.html",
    parse: parseGalleryPage
  },
  {
    file: "case.html",
    active: "case.html",
    body: casePageBody,
    key: "case.html",
    parse: parseGalleryPage
  }
];

async function fetchHtml(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
}

function saveNewsItems(lang, items) {
  fs.writeFileSync(path.join(ROOT, "data", `news-${lang}.json`), JSON.stringify(items, null, 2), "utf8");
}

async function buildLangPages(lang) {
  const code = lang.code;
  const depth = code === "en" ? 0 : 1;
  const outDir = code === "en" ? ROOT : path.join(ROOT, lang.path);
  fs.mkdirSync(outDir, { recursive: true });

  let newsTitle = "";
  let newsDescription = "";

  try {
    const url = sourcePageUrl(code, "news.html");
    const raw = await fetchHtml(url);
    const meta = parsePageMeta(raw);
    newsTitle = meta.title;
    newsDescription = meta.description;
    saveNewsItems(code, parseNewsList(raw));
  } catch (e) {
    console.warn("news fetch fail", code, e.message);
  }

  for (const page of STATIC_PAGES) {
    let title = "";
    let description = "";
    let body;
    let parsed = null;

    try {
      const url = sourcePageUrl(code, page.key);
      const raw = await fetchHtml(url);
      const meta = parsePageMeta(raw);
      title = meta.title;
      description = meta.description;
      if (page.parse) {
        parsed = page.parse(raw);
      }
    } catch (e) {
      console.warn("page fetch fail", code, page.file, e.message);
      const ui = getUi(code);
      const navKey = page.active.replace(".html", "");
      title = `${ui.nav[navKey] || page.file} | Foshan QSence Technology Co., Ltd.`;
    }

    body = page.body(depth, code, parsed);

    const html = pageShell({
      title: title || page.file,
      description: description || "",
      active: page.active,
      depth,
      lang: code,
      pageKey: page.key,
      canonicalPath: page.file,
      body
    });

    fs.writeFileSync(path.join(outDir, page.file), html, "utf8");
    console.log("built", code, page.file);
  }

  const newsResult = buildAllNewsPages({
    lang: code,
    depth,
    outDir,
    title: newsTitle,
    description: newsDescription
  });
  console.log("built", code, newsResult.written.join(", "));
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  for (const lang of LANGUAGES) {
    try {
      await buildLangPages(lang);
    } catch (e) {
      console.error("fail lang pages", lang.code, e.message);
    }
  }
  console.log("lang static pages done");
}
