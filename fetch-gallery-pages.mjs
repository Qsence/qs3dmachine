import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { LANGUAGES } from "./languages.mjs";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "assets", "source-images");
const headers = { "user-agent": "Mozilla/5.0" };

export function parseGalleryPage(html) {
  const items = [];
  const block = html.match(/sk-list-images[\s\S]*?(?=<div class="sk-page|<\/div>\s*<\/div>\s*<!-- Main Footer|<div class="sk-content-inquiry")/)?.[0] || html;
  for (const m of block.matchAll(/<div class="sk-list-images-box[\s\S]*?<\/div>\s*<\/div>/gi)) {
    const chunk = m[0];
    const img = chunk.match(/data-original="([^"]+)"/)?.[1];
    if (!img) continue;
    const title = chunk.match(/\btitle="([^"]*)"/)?.[1]?.trim() || "";
    const caption = chunk.match(/<p>([^<]+)<\/p>/)?.[1]?.trim() || title;
    items.push({ img, title: caption || title, caption: caption || title });
  }
  return items;
}

async function downloadImage(src) {
  const url = src.startsWith("http") ? src : `https://qsfoodmach.com${src.startsWith("/") ? src : `/${src}`}`;
  const filePath = decodeURIComponent(new URL(url).pathname).replace(/^\//, "");
  const out = path.join(OUT_DIR, "qsfoodmach_com", filePath);
  if (fs.existsSync(out)) return out;
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  return out;
}

function collectGalleryItems() {
  const seen = new Set();
  const items = [];
  const dataDir = path.join(ROOT, "data");
  for (const file of fs.readdirSync(dataDir)) {
    if (!/^(case|workshops)(-[a-z]+)?\.json$/.test(file)) continue;
    for (const entry of JSON.parse(fs.readFileSync(path.join(dataDir, file), "utf8"))) {
      if (!entry.img || seen.has(entry.img)) continue;
      seen.add(entry.img);
      items.push(entry);
    }
  }
  return items;
}

async function main() {
  const items = collectGalleryItems();
  let ok = 0;
  let fail = 0;
  const manifestPath = path.join(OUT_DIR, "manifest.json");
  const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, "utf8")) : { map: {} };
  if (!manifest.map) manifest.map = {};

  for (const item of items) {
    const full = item.img.startsWith("http") ? item.img : `https://qsfoodmach.com${item.img}`;
    try {
      await downloadImage(item.img);
      manifest.map[full] = path
        .relative(ROOT, path.join(OUT_DIR, "qsfoodmach_com", decodeURIComponent(new URL(full).pathname).replace(/^\//, "")))
        .replace(/\\/g, "/");
      ok += 1;
    } catch (e) {
      fail += 1;
      console.warn("download fail", full, e.message);
    }
  }

  manifest.fetchedAt = new Date().toISOString();
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf8");
  console.log("gallery images:", items.length, "downloaded:", ok, "failed:", fail);
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  await main();
}
