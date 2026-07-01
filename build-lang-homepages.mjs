import fs from "node:fs";
import path from "node:path";
import { buildHomepageBody, parsePageMeta } from "./homepage-builder.mjs";
import { LANGUAGES, sourceLangUrl } from "./languages.mjs";
import { pageShell } from "./layout.mjs";

const ROOT = process.cwd();
const headers = { "user-agent": "Mozilla/5.0" };

async function buildLang(lang) {
  const url = sourceLangUrl(lang.code);
  console.log("fetch", lang.code, url);
  const raw = await fetch(url, { headers }).then((r) => r.text());
  const dataDir = path.join(ROOT, "data/lang");
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(path.join(dataDir, `${lang.code}-raw.html`), raw, "utf8");

  const pageDepth = lang.path ? 1 : 0;
  const { body } = buildHomepageBody(raw, pageDepth, lang.code);
  const { title, description } = parsePageMeta(raw);
  const outDir = lang.path ? path.join(ROOT, lang.path) : ROOT;
  fs.mkdirSync(outDir, { recursive: true });

  const html = pageShell({
    title,
    description,
    active: "index.html",
    depth: pageDepth,
    lang: lang.code,
    body
  });

  const outFile = lang.path ? path.join(outDir, "index.html") : path.join(ROOT, "index.html");
  fs.writeFileSync(outFile, html, "utf8");
  console.log("built", outFile);
}

for (const lang of LANGUAGES) {
  try {
    await buildLang(lang);
  } catch (e) {
    console.error("fail", lang.code, e.message);
  }
}

console.log("language homepages done:", LANGUAGES.length);
