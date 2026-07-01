import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const rawItems = JSON.parse(fs.readFileSync(path.join(root, "products", "index.json"), "utf8"));
const byFile = new Map();
for (const item of rawItems) {
  if (!byFile.has(item.localFile)) byFile.set(item.localFile, item);
}
const items = [...byFile.values()].sort((a, b) => a.title.localeCompare(b.title));

const rows = items
  .map((item) => `<li><a href="./${item.localFile}">${item.title}</a></li>`)
  .join("\n          ");

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>All Product Pages | QSFOODMACH</title>
  <meta name="description" content="Complete migrated product page index for QSFOODMACH." />
  <link rel="stylesheet" href="./styles.css" />
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <div class="brand"><img class="brand-logo" src="./assets/source-images/qsfoodmach_com/upload/images/company/6105/baseset/2026/05/27/1779855468357628.webp" alt="QS Foodmach logo" loading="eager" decoding="async" /><small>Foshan Qianshuo Technology Co., Ltd</small></div>
      <nav class="nav">
        <a href="./index.html">Home</a>
        <a href="./about.html">About Us</a>
        <a href="./products.html">Products</a>
        <a href="./workshops.html">Workshops</a>
        <a href="./case.html">Case</a>
        <a href="./news.html">News</a>
        <a href="./contact.html">Contacts</a>
      </nav>
    </div>
  </header>
  <main>
    <section class="hero">
      <div class="container">
        <span class="eyebrow">Complete Product Migration</span>
        <h1>All Migrated Product Detail Pages</h1>
        <p class="lead">Total pages: ${items.length}</p>
      </div>
    </section>
    <section class="section">
      <div class="container card">
        <ul class="list">
          ${rows}
        </ul>
      </div>
    </section>
  </main>
  <footer class="footer"><div class="container">© 2026 Foshan Qianshuo Technology Co., Ltd</div></footer>
  <script src="./app.js"></script>
</body>
</html>`;

fs.writeFileSync(path.join(root, "products-library.html"), html, "utf8");
console.log(`products-library.html generated with ${items.length} links.`);
