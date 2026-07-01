import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "assets", "source-images");
fs.mkdirSync(OUT_DIR, { recursive: true });

const allowedHosts = new Set(["qsfoodmach.com", "www.qsfoodmach.com"]);
const imageSrcRegex = /<img[^>]+src\s*=\s*["']([^"']+)["']/gi;
const ogImageRegex = /<meta[^>]+(?:property|name)\s*=\s*["'](?:og:image|image|twitter:image)["'][^>]+content\s*=\s*["']([^"']+)["']/gi;
const pageLinkRegex = /href\s*=\s*["']([^"']+)["']/gi;
const anyImagePathRegex = /(?:https?:\/\/[^"'()\s]+|\/[^"'()\s]+)\.(?:png|jpe?g|webp|gif|svg)/gi;

const seedPages = [
  "https://qsfoodmach.com/",
  "https://qsfoodmach.com/aboutus",
  "https://qsfoodmach.com/products",
  "https://qsfoodmach.com/articles",
  "https://qsfoodmach.com/Chicken-Slaughtering-Equipment",
  "https://qsfoodmach.com/Small-Capacity-Standalone-Equipment"
];

function normalizeUrl(raw, base) {
  try {
    if (!raw) return null;
    const cleaned = raw.trim();
    if (!cleaned || cleaned.startsWith("data:") || cleaned.startsWith("javascript:")) return null;
    const full = new URL(cleaned, base);
    if (!allowedHosts.has(full.hostname)) return null;
    return full;
  } catch {
    return null;
  }
}

function toLocalPath(urlObj) {
  const hostDir = urlObj.hostname.replace(/\./g, "_");
  let filePath = decodeURIComponent(urlObj.pathname);
  if (!path.extname(filePath)) filePath = `${filePath.replace(/\/$/, "")}.bin`;
  if (filePath.startsWith("/")) filePath = filePath.slice(1);
  return path.join(OUT_DIR, hostDir, filePath);
}

async function fetchWithTimeout(url, asBinary = false) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 25000);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { "user-agent": "Mozilla/5.0 QS Migration Bot" }
    });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    return asBinary ? Buffer.from(await res.arrayBuffer()) : await res.text();
  } finally {
    clearTimeout(timer);
  }
}

const pagesToFetch = new Set(seedPages);

try {
  const articleList = await fetchWithTimeout("https://qsfoodmach.com/articles");
  let lm;
  while ((lm = pageLinkRegex.exec(articleList)) !== null) {
    const u = normalizeUrl(lm[1], "https://qsfoodmach.com/articles");
    if (u && u.pathname.startsWith("/articles/") && u.pathname.endsWith(".html")) {
      pagesToFetch.add(u.toString());
    }
  }
} catch (err) {
  console.warn(`article list parse failed: ${err.message}`);
}

const pages = Array.from(pagesToFetch).slice(0, 80);
const imageUrls = new Set();
let pagesCrawled = 0;

for (const pageUrl of pages) {
  try {
    const html = await fetchWithTimeout(pageUrl);
    pagesCrawled += 1;
    let m;
    while ((m = imageSrcRegex.exec(html)) !== null) {
      const u = normalizeUrl(m[1], pageUrl);
      if (u) imageUrls.add(u.toString());
    }
    while ((m = ogImageRegex.exec(html)) !== null) {
      const u = normalizeUrl(m[1], pageUrl);
      if (u) imageUrls.add(u.toString());
    }
    while ((m = anyImagePathRegex.exec(html)) !== null) {
      const u = normalizeUrl(m[0], pageUrl);
      if (u) imageUrls.add(u.toString());
    }
  } catch (err) {
    console.warn(`skip page ${pageUrl}: ${err.message}`);
  }
}

const targets = Array.from(imageUrls).slice(0, 300);
let ok = 0;
let fail = 0;
const map = {};

for (const img of targets) {
  try {
    const u = new URL(img);
    const out = toLocalPath(u);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const data = await fetchWithTimeout(u.toString(), true);
    fs.writeFileSync(out, data);
    ok += 1;
    map[img] = path.relative(ROOT, out).replace(/\\/g, "/");
  } catch (err) {
    fail += 1;
    console.warn(`image failed ${img}: ${err.message}`);
  }
}

const manifestPath = path.join(OUT_DIR, "manifest.json");
fs.writeFileSync(
  manifestPath,
  JSON.stringify(
    {
      fetchedAt: new Date().toISOString(),
      pagesCrawled,
      imagesFound: imageUrls.size,
      downloaded: ok,
      failed: fail,
      map
    },
    null,
    2
  ),
  "utf8"
);

console.log(`Pages crawled: ${pagesCrawled}`);
console.log(`Images found: ${imageUrls.size}`);
console.log(`Downloaded: ${ok}`);
console.log(`Failed: ${fail}`);
console.log(`Manifest: ${manifestPath}`);
