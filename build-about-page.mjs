import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { contactSectionHtml } from "./contact-section.mjs";
import { esc, imgPath, localHref, pageShell } from "./layout.mjs";
import { getUi, relPage } from "./ui-strings.mjs";

const ROOT = process.cwd();

const ABOUT_IMAGE = "/assets/about/factory-floor.webp";
const BANNER_IMAGE = "/assets/about/factory-floor.webp";

const WORKSHOP_IMAGES = [
  "/assets/about/workshop/workshop-01.webp",
  "/assets/about/workshop/workshop-02.webp",
  "/assets/about/workshop/workshop-03.webp",
  "/assets/about/workshop/workshop-04.webp",
  "/assets/about/workshop/workshop-05.webp",
  "/assets/about/workshop/workshop-06.webp",
  "/assets/about/workshop/workshop-07.webp",
  "/assets/about/workshop/workshop-08.webp"
];

const ABOUT_3D_PATH = path.join(ROOT, "data/about-3d.json");
const EN_DEFAULTS = fs.existsSync(ABOUT_3D_PATH)
  ? JSON.parse(fs.readFileSync(ABOUT_3D_PATH, "utf8"))
  : {
      h1: "Industrial additive manufacturing",
      paragraphs: [
        "Foshan Qianshuo Technology Co., Ltd. develops industrial FDM, FGF, and LSAM 3D printing platforms for global export."
      ],
      honorLabel: "Factory",
      honorTitle: "Workshop environment",
      honorSubtitle: "Assembly, testing, and production floor for enclosed FDM/FGF platforms",
      workshopImages: WORKSHOP_IMAGES
    };

export function aboutPageBody(depth = 0, lang = "en", parsed = null) {
  const ui = getUi(lang);
  const img = (src) => imgPath(src, depth);
  const content = parsed || EN_DEFAULTS;
  const paragraphs = content.paragraphs?.length ? content.paragraphs : EN_DEFAULTS.paragraphs;
  const workshopImages = content.workshopImages?.length ? content.workshopImages : WORKSHOP_IMAGES;
  const aboutImage = content.image || ABOUT_IMAGE;
  const honorTitle = content.honorTitle || EN_DEFAULTS.honorTitle;
  const honorSubtitle = content.honorSubtitle || EN_DEFAULTS.honorSubtitle;
  const honorLabel = content.honorLabel || EN_DEFAULTS.honorLabel;

  const workshopGrid = workshopImages.map(
    (src, i) =>
      `<a class="about-workshop" href="${img(src)}" target="_blank" rel="noopener">
        <img src="${img(src)}" alt="${esc(honorTitle)} ${i + 1}" loading="lazy" decoding="async" />
      </a>`
  ).join("");

  const paraHtml = paragraphs.map((p) => `<p>${esc(p)}</p>`).join("");

  return `<main>
  <section class="section about-page">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="${relPage("index.html", lang)}">${esc(ui.common.home)}</a>
        <span>/</span>
        <span>${esc(ui.nav.about)}</span>
      </nav>

      <div class="about-page-banner">
        <img src="${img(BANNER_IMAGE)}" alt="${esc(ui.nav.about)}" loading="eager" decoding="async" />
      </div>

      <div class="about-grid about-page-intro">
        <div class="about-media">
          <img src="${img(aboutImage)}" alt="${esc(content.imageAlt || ui.nav.about)}" loading="lazy" decoding="async" />
        </div>
        <div class="about-copy">
          <p class="section-label">${esc(ui.nav.about)}</p>
          <h1>${esc(content.h1 || EN_DEFAULTS.h1 || ui.nav.about)}</h1>
          ${paraHtml}
        </div>
      </div>

      <div class="about-honors">
        <div class="section-head">
          <p class="section-label">${esc(honorLabel)}</p>
          <h2>${esc(honorTitle)}</h2>
          <p>${esc(honorSubtitle)}</p>
        </div>
        <div class="about-workshop-grid">${workshopGrid}</div>
      </div>
    </div>
  </section>
  ${contactSectionHtml(depth, { embedded: true, formId: "aboutContactForm", fieldPrefix: "about_", lang, parsed })}
</main>`;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  const html = pageShell({
    title: "About Us | Foshan QSence Technology Co., Ltd.",
    description: "Industrial FDM, FGF, and LSAM 3D printing equipment manufacturer in Foshan, China.",
    active: "about.html",
    depth: 0,
    lang: "en",
    body: aboutPageBody(0)
  });
  fs.writeFileSync(path.join(ROOT, "about.html"), html, "utf8");
  console.log("built about.html");
}
