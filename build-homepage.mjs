import fs from "node:fs";
import path from "node:path";
import { buildHomepageBody, parsePageMeta } from "./homepage-builder.mjs";
import { pageShell } from "./layout.mjs";

const ROOT = process.cwd();
const raw = fs.readFileSync(path.join(ROOT, "data/homepage-raw.html"), "utf8");
const { body, meta } = buildHomepageBody(raw, 0);
const { title, description } = parsePageMeta(raw);

const html = pageShell({
  title,
  description,
  active: "index.html",
  lang: "en",
  body
});

fs.writeFileSync(path.join(ROOT, "index.html"), html, "utf8");
fs.writeFileSync(path.join(ROOT, "data/homepage-parsed.json"), JSON.stringify(meta, null, 2), "utf8");

console.log("index.html rebuilt");
console.log({
  banners: meta.banners.length,
  productTabs: meta.productTabs.length,
  products: meta.productTabs.reduce((n, t) => n + t.products.length, 0),
  news: meta.news.items.length,
  cases: meta.cases.imgs.length
});
