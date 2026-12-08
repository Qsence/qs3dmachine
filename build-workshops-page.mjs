import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { galleryGridHtml } from "./gallery-section.mjs";
import { esc, localHref, pageShell } from "./layout.mjs";
import { getUi, relPage } from "./ui-strings.mjs";

const ROOT = process.cwd();

function loadWorkshops() {
  const file3d = path.join(ROOT, "data/workshops-3d.json");
  if (fs.existsSync(file3d)) return JSON.parse(fs.readFileSync(file3d, "utf8"));
  const file = path.join(ROOT, "data/workshops.json");
  if (!fs.existsSync(file)) throw new Error("Missing data/workshops.json");
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

export function workshopsPageBody(depth = 0, lang = "en", parsed = null) {
  const ui = getUi(lang);
  const items = loadWorkshops();
  const title = parsed?.title || ui.nav.workshops;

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
      <div class="gallery-grid">${galleryGridHtml(items, depth)}</div>
    </div>
  </section>
</main>`;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  const html = pageShell({
    title: "Workshops | Foshan QSence Technology Co., Ltd.",
    description: "Workshop and factory environment photos from QSence Technology food machinery manufacturing facility.",
    active: "workshops.html",
    depth: 0,
    lang: "en",
    body: workshopsPageBody(0)
  });
  fs.writeFileSync(path.join(ROOT, "workshops.html"), html, "utf8");
  console.log("built workshops.html,", loadWorkshops().length, "images");
}
