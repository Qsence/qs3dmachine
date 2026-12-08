import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const data = JSON.parse(fs.readFileSync(path.join(root, "site-data.json"), "utf8"));

const productDir = path.join(root, "products");
const articleDir = path.join(root, "articles");
fs.mkdirSync(productDir, { recursive: true });
fs.mkdirSync(articleDir, { recursive: true });

function layout({ title, description, body }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <meta name="description" content="${description}" />
  <link rel="stylesheet" href="../styles.css" />
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <div class="brand">QSFOODMACH<small>${data.company.name}</small></div>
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
${body}
  </main>
  <footer class="footer">
    <div class="container">
      <strong>${data.company.name}</strong><br/>
      ${data.company.address} · ${(data.company.emails || [data.company.email]).map((e) => `<a href="mailto:${e}">${e}</a>`).join(", ")} · <a href="tel:+8618578391530">${data.company.phone}</a>
    </div>
  </footer>
  <script src="../app.js"></script>
</body>
</html>`;
}

for (const category of data.productCategories) {
  const body = `    <section class="hero">
      <div class="container">
        <span class="eyebrow">Product Category</span>
        <h1>${category.title}</h1>
        <p class="lead">${category.intro}</p>
        <div class="hero-cta">
          <a class="btn btn-primary" href="../contact.html">Request Solution</a>
          <a class="btn" href="../products.html">Back to Categories</a>
        </div>
      </div>
    </section>
    <section class="section">
      <div class="container">
        <h2>Application Highlights</h2>
        <div class="card">
          <ul class="list">
            ${category.highlights.map((item) => `<li>${item}</li>`).join("\n            ")}
          </ul>
        </div>
      </div>
    </section>`;
  const html = layout({
    title: `${category.title} | QSFOODMACH`,
    description: category.intro,
    body
  });
  fs.writeFileSync(path.join(productDir, `${category.slug}.html`), html, "utf8");
}

for (const post of data.blogPosts) {
  const body = `    <section class="hero">
      <div class="container">
        <span class="eyebrow">News & Knowledge</span>
        <h1>${post.title}</h1>
        <p class="lead">${post.date}</p>
      </div>
    </section>
    <section class="section">
      <div class="container">
        <div class="card">
          <p>${post.excerpt}</p>
          <h3 style="margin-top:18px">Key Takeaways</h3>
          <ul class="list">
            <li>Define product quality targets before selecting equipment configuration.</li>
            <li>Evaluate energy efficiency and throughput as a combined profitability metric.</li>
            <li>Use process consistency to reduce defects and rework costs.</li>
            <li>Plan capacity with growth in mind to avoid repeated reinvestment.</li>
          </ul>
          <p style="margin-top:16px">For model selection and production matching, contact the QSence team for a tailored recommendation.</p>
          <div class="hero-cta" style="margin-top:16px">
            <a class="btn btn-primary" href="../contact.html">Get Technical Advice</a>
            <a class="btn" href="../news.html">Back to News</a>
          </div>
        </div>
      </div>
    </section>`;
  const html = layout({
    title: `${post.title} | QSFOODMACH`,
    description: post.excerpt,
    body
  });
  fs.writeFileSync(path.join(articleDir, `${post.slug}.html`), html, "utf8");
}

const urls = [
  "/",
  "/about.html",
  "/products.html",
  "/news.html",
  "/contact.html",
  "/workshops.html",
  "/case.html",
  "/contacts.html",
  ...data.productCategories.map((c) => `/products/${c.slug}.html`),
  ...data.blogPosts.map((p) => `/articles/${p.slug}.html`)
];

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${data.company.site}${u}</loc></url>`).join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(root, "sitemap.xml"), sitemap, "utf8");

console.log(`Generated ${data.productCategories.length} product pages and ${data.blogPosts.length} article pages.`);
