import fs from "node:fs";
import path from "node:path";
import { decodeHtml, esc, imgPath, localHref, pageShell } from "./layout.mjs";

const ROOT = process.cwd();

function rewriteAssetUrls(html, depth = 0) {
  const prefix = depth ? "../".repeat(depth) : "./";
  return html
    .replace(/https?:\/\/(?:www\.)?qsfoodmach\.com\/upload\//gi, `${prefix}assets/source-images/qsfoodmach_com/upload/`)
    .replace(/https?:\/\/(?:www\.)?qsfoodmach\.com\/template\//gi, `${prefix}assets/source-images/qsfoodmach_com/template/`)
    .replace(/(["'(])\/upload\//gi, `$1${prefix}assets/source-images/qsfoodmach_com/upload/`)
    .replace(/(["'(])\/template\//gi, `$1${prefix}assets/source-images/qsfoodmach_com/template/`);
}

function extractMain(html) {
  const patterns = [
    /<div class=["']sk-content-main["'][\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*<!-- Main Footer/i,
    /<div class=["']sk-content-page-main[^"']*["'][\s\S]*?<\/div>\s*<div class=["']sk-next-prev/i,
    /<div class=["']sk-content-page-main[^"']*["'][\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*<\/div>/i
  ];

  for (const re of patterns) {
    const m = html.match(re);
    if (m) {
      let block = m[0]
        .replace(/<!-- Main Footer[\s\S]*/i, "")
        .replace(/<div class=["']sk-next-prev[\s\S]*/i, "");
      const inner = block.match(/<div class=["']sk-content-page-main[^"']*["'][\s\S]*/i)?.[0] || block;
      return inner.replace(/<\/div>\s*$/i, "");
    }
  }

  const right = html.match(/<div class=["']sk-content-right["'][\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*<!-- Main Footer/i)?.[0];
  if (right) return right.replace(/<!-- Main Footer[\s\S]*/i, "").replace(/<\/div>\s*$/i, "");

  return "";
}

function extractTitle(html, fallback) {
  const t =
    html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ||
    html.match(/<h1 class=["']sk-content-show-title[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ||
    fallback;
  return decodeHtml(t.replace(/<[^>]+>/g, "").trim());
}

function extractDescription(html) {
  return decodeHtml((html.match(/<meta name=["']description["'] content=["']([^"']*)["']/i)?.[1] || "").trim());
}

async function syncPage({ url, outFile, active, wrapClass = "article-content" }) {
  const source = await fetch(url, { headers: { "user-agent": "Mozilla/5.0" } }).then((r) => r.text());
  const title = extractTitle(source, outFile);
  const description = extractDescription(source);
  let content = rewriteAssetUrls(extractMain(source));
  content = content
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/\sdata-[a-z0-9-]+="[^"]*"/gi, "")
    .replace(/href=["'](\/[^"']+)["']/gi, (_, p) => `href="${localHref(p)}"`)
    .replace(/src=["']https:\/\/cdn-public\.needke\.com\/static\/images\/lazyload\.png["']/gi, "")
    .replace(/<img([^>]*?)data-original=["']([^"']+)["']([^>]*)>/gi, (_, a, src, b) => {
      const attrs = `${a}${b}`.replace(/\ssrc=["'][^"']*["']/gi, "");
      return `<img${attrs} src="${imgPath(src)}" loading="lazy" decoding="async">`;
    })
    .replace(/style=["']background-image:\s*url\(([^)]+)\)["']/gi, (_, src) => {
      const clean = src.replace(/["']/g, "");
      return `style="background-image:url('${imgPath(clean)}')"`;
    })
    .replace(/class=["'][^"']*wow[^"']*["']/gi, "")
    .replace(/class=["'][^"']*lazy[^"']*["']/gi, "");
  content = content.replace(/<img(?![^>]*\ssrc=)/gi, "<img");

  const body = `<main>
  <section class="section page-content">
    <div class="container ${wrapClass}">
      ${content}
    </div>
  </section>
</main>`;

  fs.writeFileSync(
    path.join(ROOT, outFile),
    pageShell({ title, description, active, body }),
    "utf8"
  );
  console.log("synced", outFile);
}

async function syncNewsList() {
  console.log("skipped news.html sync — use build-news-page.mjs");
}

const pages = [];

for (const page of pages) {
  await syncPage(page);
}
await syncNewsList();
