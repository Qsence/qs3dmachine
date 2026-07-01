import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const manifestPath = path.join(ROOT, "assets/source-images/manifest.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const map = manifest.map;

const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const urls = new Set();
for (const m of html.matchAll(/(?:src|href)=["'](\.\/assets\/source-images\/[^"']+)["']/g)) {
  urls.add(m[1].replace(/^\.\//, ""));
}
for (const m of html.matchAll(/assets\/source-images\/qsfoodmach_com\/[^"'\s)]+/g)) {
  urls.add(m[0]);
}

const missing = [...urls].filter((p) => !fs.existsSync(path.join(ROOT, p)));
console.log("referenced", urls.size, "missing", missing.length);
missing.forEach((p) => console.log(" -", p));

async function download(rel) {
  const remote = "https://qsfoodmach.com" + rel.replace(/^assets\/source-images\/qsfoodmach_com/, "");
  const dest = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const res = await fetch(remote, { headers: { "user-agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error(`${remote} -> ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
  map[remote] = rel.replace(/\\/g, "/");
  console.log("ok", rel);
}

for (const rel of missing) {
  try {
    await download(rel);
  } catch (e) {
    console.error("fail", rel, e.message);
  }
}

manifest.map = map;
manifest.downloaded = Object.keys(map).length;
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf8");
