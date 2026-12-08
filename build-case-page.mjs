import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { galleryGridHtml } from "./gallery-section.mjs";
import { esc, pageShell } from "./layout.mjs";
import { getUi, relPage } from "./ui-strings.mjs";

const ROOT = process.cwd();

export const CASE_FAQS = [
  {
    q: "Are these customer references or application examples?",
    a: "Gallery items show typical application setups on QS platforms. Named customer case studies with metrics are published when customers authorize public use — contact us for private references in your industry.",
  },
  {
    q: "Which series appears most in medical and fixture work?",
    a: "Enclosed C6–C9 cells are common for braces, models, and jigs; C12–C16 and robot/LSAM appear when envelopes grow.",
  },
];

function loadCases(lang = "en") {
  const case3d = path.join(ROOT, "data/case-3d.json");
  if (fs.existsSync(case3d)) {
    return JSON.parse(fs.readFileSync(case3d, "utf8"));
  }
  const langFile = path.join(ROOT, "data", `case-${lang}.json`);
  if (fs.existsSync(langFile)) {
    return JSON.parse(fs.readFileSync(langFile, "utf8"));
  }
  const file = path.join(ROOT, "data/case.json");
  if (!fs.existsSync(file)) throw new Error("Missing data/case.json");
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

export function casePageBody(depth = 0, lang = "en", parsed = null) {
  const ui = getUi(lang);
  const items = loadCases(lang);
  const title = parsed?.title || ui.nav.case;
  const faqHtml = CASE_FAQS.map(
    (f) => `<details class="seo-faq-item"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`
  ).join("");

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
        <h1>${esc(title)} — application gallery</h1>
        <p class="category-intro">Real workshop and platform examples across medical braces, furniture, prototypes, fixtures, models, FGF pellet printing, robot cells, LSAM tooling, and filament extrusion. For scenario guides see <a href="${relPage("applications.html", lang)}">Applications</a>.</p>
      </div>
      <div class="gallery-grid gallery-grid--captions">${galleryGridHtml(items, depth, { showCaption: true })}</div>
      <div class="seo-faq" style="margin-top:40px">
        <h2>Case FAQ</h2>
        ${faqHtml}
      </div>
    </div>
  </section>
</main>`;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  const html = pageShell({
    title: "Case | Industrial 3D Printing Applications | QS3Dmachine",
    description: "Application gallery — medical braces, furniture, prototypes, fixtures, FGF, FDM, LSAM and robot additive manufacturing.",
    active: "case.html",
    depth: 0,
    lang: "en",
    body: casePageBody(0),
    faqs: CASE_FAQS,
  });
  fs.writeFileSync(path.join(ROOT, "case.html"), html, "utf8");
  console.log("built case.html,", loadCases().length, "images");
}
