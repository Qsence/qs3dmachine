import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { galleryGridHtml } from "./gallery-section.mjs";
import { esc, pageShell } from "./layout.mjs";
import { getUi, relPage } from "./ui-strings.mjs";

const ROOT = process.cwd();

function loadCases(lang = "en") {
  const langFile = path.join(ROOT, "data", `case-${lang}.json`);
  if (fs.existsSync(langFile)) {
    return JSON.parse(fs.readFileSync(langFile, "utf8"));
  }
  const file = path.join(ROOT, "data/case.json");
  if (!fs.existsSync(file)) throw new Error("Missing data/case.json — run node sync-lang-content.mjs");
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

export function casePageBody(depth = 0, lang = "en", parsed = null) {
  const ui = getUi(lang);
  const items = loadCases(lang);
  const title = parsed?.title || ui.nav.case;

  return `<main>
  <section class="section gallery-page">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="${relPage("index.html", lang)}">${esc(ui.common.home)}</a>
        <span>/</span>
        <span>${esc(title)}</span>
      </nav>
      <div class="gallery-page-header">
        <p class="section-label">${esc(title)}</p>
        <h1>${esc(title)}</h1>
      </div>
      <div class="gallery-grid gallery-grid--captions">${galleryGridHtml(items, depth, { showCaption: true })}</div>
    </div>
  </section>
</main>`;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  const html = pageShell({
    title: "Case | Foshan Qianshuo Technology Co., Ltd",
    description: "Food drying and processing case studies from Qianshuo Technology customers around the world.",
    active: "case.html",
    depth: 0,
    lang: "en",
    body: casePageBody(0)
  });
  fs.writeFileSync(path.join(ROOT, "case.html"), html, "utf8");
  console.log("built case.html,", loadCases().length, "images");
}
