import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const site = "https://qsfoodmach.com";
const includeDirs = ["", "articles", "products"];
const langDirs = fs.readdirSync(root).filter((d) => d.startsWith("lang_") && fs.statSync(path.join(root, d)).isDirectory());
for (const d of langDirs) includeDirs.push(d);

const categoryDirs = fs
  .readdirSync(root)
  .filter((d) => fs.statSync(path.join(root, d)).isDirectory() && fs.existsSync(path.join(root, d, "index.html")))
  .filter((d) => !d.startsWith("lang_") && !["articles", "products", "assets", "data", "node_modules"].includes(d));
for (const d of categoryDirs) includeDirs.push(d);
const pages = [];

for (const d of includeDirs) {
  const dir = path.join(root, d);
  if (!fs.existsSync(dir)) continue;
  for (const name of fs.readdirSync(dir)) {
    if (!name.endsWith(".html")) continue;
    const rel = path.join(d, name).replace(/\\/g, "/");
    pages.push(rel);
  }
}

const priorityOrder = [
  "index.html",
  "about.html",
  "products.html",
  "news.html",
  "contact.html",
  "workshops.html",
  "case.html"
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

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
  .map((p) => {
    const loc = p === "index.html" ? `${site}/` : `${site}/${p}`;
    return `  <url><loc>${loc}</loc></url>`;
  })
  .join("\n")}\n</urlset>\n`;

fs.writeFileSync(path.join(root, "sitemap.xml"), xml, "utf8");
console.log(`Sitemap entries: ${pages.length}`);
