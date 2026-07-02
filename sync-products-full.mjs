import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "products");
fs.mkdirSync(OUT_DIR, { recursive: true });

const seeds = [
  "https://qsfoodmach.com/products",
  "https://qsfoodmach.com/Chicken-Slaughtering-Equipment",
  "https://qsfoodmach.com/Small-Capacity-Standalone-Equipment",
  "https://qsfoodmach.com/Live-Poultry-Conveying-Equipment",
  "https://qsfoodmach.com/Scalding-Plucking-Equipment",
  "https://qsfoodmach.com/Chicken-Feet-By-product-Processing-Equipment",
  "https://qsfoodmach.com/Cleaning-Pre-cooling-Equipment",
  "https://qsfoodmach.com/Cutting-Weighing-Packaging-Equipment",
  "https://qsfoodmach.com/Spare-Parts-Supporting-Equipment",
  "https://qsfoodmach.com/Internal-Organs-By-product-Treatment-Equipment"
];

const allowedHosts = new Set(["qsfoodmach.com", "www.qsfoodmach.com"]);

function normalize(href, base) {
  try {
    const u = new URL(href, base);
    if (!allowedHosts.has(u.hostname)) return null;
    u.hash = "";
    u.search = "";
    return u;
  } catch {
    return null;
  }
}

function isEnglishProductPath(pathname) {
  const p = pathname.toLowerCase();
  if (!p || p === "/" || p.startsWith("/lang_")) return false;
  if (p.startsWith("/articles")) return false;
  if (p.includes("/upload/") || p.includes("/template/")) return false;
  if (p === "/aboutus" || p === "/contacts" || p === "/case" || p === "/workshops" || p === "/news") return false;
  if (p === "/products" || p === "/stir-fry-machine" || p === "/dryer" || p === "/vegetable-slicer" || p === "/meat-cutter" || p === "/cleaning-machine" || p === "/slaughtering-equipment") return true;
  if (p.includes("equipment") || p.includes("machine") || p.includes("dryer") || p.includes("washer") || p.includes("cutter") || /_\d+\.html$/.test(p)) return true;
  return false;
}

function toLocalFilename(pathname) {
  let name = pathname.replace(/^\/+/, "");
  if (!name) name = "products-home";
  name = name.replace(/\//g, "__");
  if (!name.endsWith(".html")) name += ".html";
  return name;
}

function rewriteAssetUrls(html) {
  return html
    .replace(/https?:\/\/(?:www\.)?qsfoodmach\.com\/upload\//gi, "../assets/source-images/qsfoodmach_com/upload/")
    .replace(/https?:\/\/(?:www\.)?qsfoodmach\.com\/template\//gi, "../assets/source-images/qsfoodmach_com/template/")
    .replace(/(["'(])\/upload\//gi, "$1../assets/source-images/qsfoodmach_com/upload/")
    .replace(/(["'(])\/template\//gi, "$1../assets/source-images/qsfoodmach_com/template/");
}

function stripText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function esc(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function layout({ title, excerpt, contentHtml }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)} | QSFOODMACH</title>
  <meta name="description" content="${esc(excerpt)}" />
  <link rel="stylesheet" href="../styles.css" />
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <div class="brand"><img class="brand-logo" src="../assets/source-images/qsfoodmach_com/upload/images/company/6105/baseset/2026/05/27/1779855468357628.webp" alt="QS Foodmach logo" loading="eager" decoding="async" /><small>Foshan QSence Technology Co., Ltd.</small></div>
      <nav class="nav">
        <a href="../index.html">Home</a>
        <a href="../about.html">About Us</a>
        <a href="../products.html">Products</a>
        <a href="../workshops.html">Workshops</a>
        <a href="../case.html">Case</a>
        <a href="../news.html">News</a>
        <a href="../contact.html">Contacts</a>
      </nav>
    </div>
  </header>
  <main>
    <section class="hero">
      <div class="container">
        <span class="eyebrow">Product Details</span>
        <h1>${esc(title)}</h1>
      </div>
    </section>
    <section class="section">
      <div class="container">
        <article class="card article-content">
${contentHtml}
          <div class="hero-cta" style="margin-top:20px">
            <a class="btn btn-primary" href="../contact.html">Get Quote</a>
            <a class="btn" href="../products.html">Back to Products</a>
          </div>
        </article>
      </div>
    </section>
  </main>
  <footer class="footer"><div class="container">© 2026 Foshan QSence Technology Co., Ltd.</div></footer>
  <script src="/assets/lead-config.js"></script>
  <script src="/inquiry-form.js"></script>
  <script src="/app.js"></script>
</body>
</html>`;
}

const discovered = new Map();
const visited = new Set();
const queue = [...seeds];

for (let i = 0; i < queue.length && visited.size < 150; i += 1) {
  const page = queue[i];
  if (visited.has(page)) continue;
  visited.add(page);
  try {
    const html = await fetch(page, { headers: { "user-agent": "Mozilla/5.0" } }).then((r) => r.text());
    for (const m of html.matchAll(/href=["']([^"']+)["']/gi)) {
      const u = normalize(m[1], page);
      if (!u) continue;
      if (!isEnglishProductPath(u.pathname)) continue;
      const abs = `${u.origin}${u.pathname}`;
      discovered.set(abs, u.pathname);
      if (!visited.has(abs)) queue.push(abs);
    }
  } catch {
    // ignore page failures
  }
}

const items = [];

for (const [abs, pathname] of discovered) {
  try {
    const source = await fetch(abs, { headers: { "user-agent": "Mozilla/5.0" } }).then((r) => r.text());
    const title =
      (source.match(/<h1 class=["']sk-content-show-title[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || "")
        .replace(/<[^>]+>/g, "")
        .trim() ||
      (source.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || pathname.replace(/\//g, " ").trim());

    let content =
      source.match(/<div class=["']sk-content-page-main[^>]*>([\s\S]*?)<\/div>\s*<div class=["']sk-next-prev/i)?.[1] ||
      source.match(/<div class=["']sk-content-page-main[^>]*>([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>\s*<\/div>/i)?.[1];

    if (!content) continue;
    content = rewriteAssetUrls(content)
      .replace(/\sdata-[a-z0-9-]+="[^"]*"/gi, "")
      .replace(/\sclass="[^"]*"/gi, "")
      .replace(/\sstyle="[^"]*"/gi, "");

    const excerpt = stripText(content).slice(0, 220);
    const filename = toLocalFilename(pathname);
    const localPath = path.join(OUT_DIR, filename);
    fs.writeFileSync(localPath, layout({ title, excerpt, contentHtml: content }), "utf8");
    items.push({ title, sourcePath: pathname, localFile: `products/${filename}` });
  } catch {
    // ignore fetch/parse failures
  }
}

items.sort((a, b) => a.title.localeCompare(b.title));
fs.writeFileSync(path.join(ROOT, "products", "index.json"), JSON.stringify(items, null, 2), "utf8");
console.log(`Generated ${items.length} full product pages.`);
