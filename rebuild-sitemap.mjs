import fs from "node:fs";
import path from "node:path";
import { SITE_URL } from "./site-config.mjs";

const root = process.cwd();
const site = SITE_URL;

/** Redirect / alias HTML that should not be indexed via sitemap. */
const EXCLUDE_NAMES = new Set([
  "aboutus.html",
  "contacts.html",
  "articles.html",
  "products-library.html",
]);

const includeDirs = ["", "articles", "products"];
const langDirs = fs
  .readdirSync(root)
  .filter((d) => d.startsWith("lang_") && fs.statSync(path.join(root, d)).isDirectory());
for (const d of langDirs) {
  includeDirs.push(d);
  // Localized article mirrors for SEO/GEO
  const art = path.join(d, "articles");
  if (fs.existsSync(path.join(root, art))) includeDirs.push(art);
}

const categoryDirs = fs
  .readdirSync(root)
  .filter((d) => fs.statSync(path.join(root, d)).isDirectory() && fs.existsSync(path.join(root, d, "index.html")))
  .filter(
    (d) =>
      !d.startsWith("lang_") &&
      !["articles", "products", "assets", "data", "node_modules", "api", "scripts", "deploy", "config", "docs"].includes(d)
  );
for (const d of categoryDirs) includeDirs.push(d);

const pages = [];

for (const d of includeDirs) {
  const dir = path.join(root, d);
  if (!fs.existsSync(dir)) continue;
  for (const name of fs.readdirSync(dir)) {
    if (!name.endsWith(".html")) continue;
    if (EXCLUDE_NAMES.has(name)) continue;
    const rel = path.join(d, name).replace(/\\/g, "/");
    // Skip lang mirrors of English-only article/product HTML if somehow present empty
    pages.push(rel);
  }
}

const priorityOrder = [
  "index.html",
  "about.html",
  "products.html",
  "news.html",
  "contact.html",
  "applications.html",
  "compare.html",
  "support.html",
  "workshops.html",
  "case.html",
];

pages.sort((a, b) => {
  const ia = priorityOrder.indexOf(a);
  const ib = priorityOrder.indexOf(b);
  if (ia !== -1 || ib !== -1) {
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  }
  return a.localeCompare(b);
});

const today = new Date().toISOString().slice(0, 10);

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
  .map((p) => {
    const loc = p === "index.html" ? `${site}/` : `${site}/${p}`;
    const priority =
      p === "index.html" ? "1.0" : p.includes("articles/") ? "0.7" : p.includes("products/") ? "0.8" : "0.6";
    return `  <url><loc>${loc}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>${priority}</priority></url>`;
  })
  .join("\n")}\n</urlset>\n`;

fs.writeFileSync(path.join(root, "sitemap.xml"), xml, "utf8");
console.log(`Sitemap entries: ${pages.length}`);
