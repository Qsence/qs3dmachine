import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "articles");
fs.mkdirSync(OUT_DIR, { recursive: true });

function stripTags(html) {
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

function esc(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function rewriteAssetUrls(html) {
  return html
    .replace(/https?:\/\/(?:www\.)?qsfoodmach\.com\/upload\//gi, "../assets/source-images/qsfoodmach_com/upload/")
    .replace(/https?:\/\/(?:www\.)?qsfoodmach\.com\/template\//gi, "../assets/source-images/qsfoodmach_com/template/")
    .replace(/(["'(])\/upload\//gi, "$1../assets/source-images/qsfoodmach_com/upload/")
    .replace(/(["'(])\/template\//gi, "$1../assets/source-images/qsfoodmach_com/template/");
}

function articleLayout({ title, date, contentHtml, excerpt }) {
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
      <div class="brand"><img class="brand-logo" src="../assets/source-images/qsfoodmach_com/upload/images/company/6105/baseset/2026/05/27/1779855468357628.webp" alt="QS Foodmach logo" loading="eager" decoding="async" /><small>Foshan Qianshuo Technology Co., Ltd</small></div>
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
        <span class="eyebrow">News & Knowledge</span>
        <h1>${esc(title)}</h1>
        <p class="lead">${esc(date)}</p>
      </div>
    </section>
    <section class="section">
      <div class="container">
        <article class="card article-content">
${contentHtml}
          <div class="hero-cta" style="margin-top:20px">
            <a class="btn btn-primary" href="../contact.html">Get Technical Advice</a>
            <a class="btn" href="../news.html">Back to News</a>
          </div>
        </article>
      </div>
    </section>
  </main>
  <footer class="footer"><div class="container">© 2026 Foshan Qianshuo Technology Co., Ltd</div></footer>
  <script src="../app.js"></script>
</body>
</html>`;
}

const listHtml = await fetch("https://qsfoodmach.com/articles").then((r) => r.text());
const linkMatches = [...listHtml.matchAll(/href=["'](\/articles\/[^"']+?\.html)["']/gi)].map((m) => m[1]);
const links = [...new Set(linkMatches)];

const summary = [];

for (const rel of links) {
  const url = `https://qsfoodmach.com${rel}`;
  const source = await fetch(url).then((r) => r.text());

  const title = (source.match(/<h1 class=["']sk-content-show-title[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || "").replace(/<[^>]+>/g, "").trim();
  const date = (source.match(/<div class=["']sk-content-show-resource[\s\S]*?<span>([\s\S]*?)<\/span>/i)?.[1] || "").replace(/<[^>]+>/g, "").trim();

  let content = source.match(/<div class=["']sk-content-page-main[^>]*>([\s\S]*?)<\/div>\s*<div class=["']sk-next-prev/i)?.[1];
  if (!content) {
    content = source.match(/<div class=["']sk-content-page-main[^>]*>([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>\s*<\/div>/i)?.[1];
  }
  if (!content) continue;

  content = rewriteAssetUrls(content)
    .replace(/\sdata-[a-z0-9-]+="[^"]*"/gi, "")
    .replace(/\sclass="[^"]*"/gi, "")
    .replace(/\sstyle="[^"]*"/gi, "");

  const firstParagraph = content.match(/<p[^>]*>([\s\S]*?)<\/p>/i)?.[1] || content;
  const excerpt = stripTags(firstParagraph).slice(0, 220);

  const filename = path.basename(rel);
  const out = path.join(OUT_DIR, filename);
  fs.writeFileSync(out, articleLayout({ title, date, contentHtml: content, excerpt }), "utf8");

  summary.push({ title, date, filename, excerpt });
}

const jsonPath = path.join(ROOT, "articles", "index.json");
fs.writeFileSync(jsonPath, JSON.stringify(summary, null, 2), "utf8");
console.log(`Generated ${summary.length} full article pages.`);
