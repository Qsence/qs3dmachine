#!/usr/bin/env node
/** Set each article's og:image / twitter:image to its cover from articles/index.json */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE_URL } from "../site-config.mjs";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const index = JSON.parse(fs.readFileSync(path.join(ROOT, "articles/index.json"), "utf8"));
let n = 0;
for (const a of index) {
  if (!a.filename || !a.img) continue;
  const file = path.join(ROOT, "articles", a.filename);
  if (!fs.existsSync(file)) continue;
  let html = fs.readFileSync(file, "utf8");
  const abs = a.img.startsWith("http") ? a.img : `${SITE_URL}${a.img.startsWith("/") ? a.img : `/${a.img}`}`;
  const next = html
    .replace(/<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${abs}" />`)
    .replace(/<meta name="twitter:image" content="[^"]*" \/>/, `<meta name="twitter:image" content="${abs}" />`);
  // Fix article hreflang spam → en + x-default only
  const hreflangBlock = `  <link rel="alternate" hreflang="en" href="${SITE_URL}/articles/${a.filename}" />\n  <link rel="alternate" hreflang="x-default" href="${SITE_URL}/articles/${a.filename}" />`;
  const stripped = next.replace(/(?:\s*<link rel="alternate" hreflang="[^"]+" href="[^"]+" \/>)+/g, `\n${hreflangBlock}`);
  if (stripped !== html) {
    fs.writeFileSync(file, stripped, "utf8");
    n += 1;
  }
}
console.log("patched articles", n);
