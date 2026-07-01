import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

const dirs = [path.join(root, "products"), path.join(root, "articles")];
const files = [];
for (const dir of dirs) {
  if (!fs.existsSync(dir)) continue;
  for (const name of fs.readdirSync(dir)) {
    if (name.endsWith(".html")) files.push(path.join(dir, name));
  }
}

for (const file of files) {
  let html = fs.readFileSync(file, "utf8");
  html = html.replace(
    /<div class="brand">[\s\S]*?<small>Foshan Qianshuo Technology Co\., Ltd<\/small><\/div>/i,
    '<div class="brand"><img class="brand-logo" src="../assets/source-images/qsfoodmach_com/upload/images/company/6105/baseset/2026/05/27/1779855468357628.webp" alt="QS Foodmach logo" loading="eager" decoding="async" /><small>Foshan Qianshuo Technology Co., Ltd</small></div>'
  );
  html = html.replace(
    /<nav class="nav">[\s\S]*?<\/nav>/i,
    `<nav class="nav">
        <a href="../index.html">Home</a>
        <a href="../about.html">About Us</a>
        <a href="../products.html">Products</a>
        <a href="../workshops.html">Workshops</a>
        <a href="../case.html">Case</a>
        <a href="../news.html">News</a>
        <a href="../contact.html">Contacts</a>
      </nav>`
  );
  fs.writeFileSync(file, html, "utf8");
}

console.log(`Patched ${files.length} detail pages.`);
