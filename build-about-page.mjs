import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { contactSectionHtml } from "./contact-section.mjs";
import { esc, imgPath, localHref, pageShell } from "./layout.mjs";
import { getUi, relPage } from "./ui-strings.mjs";

const ROOT = process.cwd();

const ABOUT_IMAGE = "/upload/images/company/6105/baseset/2025/07/17/1752723787272853.webp";
const BANNER_IMAGE = "/upload/images/company/6105/other/2025/07/23/1753265994403516.webp";

const CERTIFICATES = [
  "/upload/images/company/6105/certificate/2025/07/17/1752737643604128.webp",
  "/upload/images/company/6105/certificate/2025/07/17/1752724145238253.webp",
  "/upload/images/company/6105/certificate/2025/07/17/1752724122997994.webp",
  "/upload/images/company/6105/certificate/2025/07/17/1752724077430962.webp",
  "/upload/images/company/6105/certificate/2025/07/17/1752724066120258.webp",
  "/upload/images/company/6105/certificate/2025/07/17/1752724040440376.webp",
  "/upload/images/company/6105/certificate/2025/07/17/1752724024817446.webp",
  "/upload/images/company/6105/certificate/2025/07/17/1752723998761155.webp"
];

const EN_DEFAULTS = {
  h1: "Foshan Qianshuo Technology Co., Ltd",
  label: "About Us",
  paragraphs: [
    'Foshan Qianshuo Intelligent Technology Co. Ltd (hereinafter referred to as "Qianshuo Technology") is an innovative technology enterprise located in Shunde, Foshan, focusing on the research and development of intelligent machinery and equipment and industrial applications.',
    "The company is deeply engaged in the field of food processing, focusing on meat, fruit and vegetable processing equipment, central kitchen pre-treatment system innovation and research and development. The main products are fruit and vegetable cleaning and peeling machine, vegetable cutting machine, meat cutting machine, food dryer, stir-frying machine and so on.",
    "As a specialized supplier of intelligent machinery, Qianshuo Technology has gathered senior engineers and technical teams in the fields of mechanical design, electrical automation, etc. Through the establishment of an intelligent technology database to continuously iterate product technology, it has formed a complete industrial chain covering R&D and design, precision manufacturing, sales and service in one. The company's products are widely used in modern food factories, restaurant chains, intelligent central kitchen and other fields."
  ],
  honorLabel: "Credentials",
  honorTitle: "Honors and Qualifications",
  honorSubtitle: "Automatic cooking robot and kitchen equipment"
};

export function aboutPageBody(depth = 0, lang = "en", parsed = null) {
  const ui = getUi(lang);
  const img = (src) => imgPath(src, depth);
  const content = parsed || EN_DEFAULTS;
  const paragraphs = content.paragraphs?.length ? content.paragraphs : EN_DEFAULTS.paragraphs;
  const certificates = content.certificates?.length ? content.certificates : CERTIFICATES;
  const aboutImage = content.image || ABOUT_IMAGE;

  const certificateGrid = certificates.map(
    (src) =>
      `<a class="about-certificate" href="${img(src)}" target="_blank" rel="noopener">
        <img src="${img(src)}" alt="Certificate" loading="lazy" decoding="async" />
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
          <h1>${esc(parsed ? ui.nav.about : EN_DEFAULTS.h1)}</h1>
          ${paraHtml}
        </div>
      </div>

      <div class="about-honors">
        <div class="section-head">
          <p class="section-label">${esc(content.honorTitle || EN_DEFAULTS.honorLabel)}</p>
          <h2>${esc(content.honorTitle || EN_DEFAULTS.honorTitle)}</h2>
          <p>${esc(content.honorSubtitle || EN_DEFAULTS.honorSubtitle)}</p>
        </div>
        <div class="about-certificate-grid">${certificateGrid}</div>
      </div>
    </div>
  </section>
  ${contactSectionHtml(depth, { embedded: true, formId: "aboutContactForm", fieldPrefix: "about_", lang, parsed })}
</main>`;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  const html = pageShell({
    title: "About Us | Foshan Qianshuo Technology Co., Ltd",
    description: "Qianshuo Technology is an innovative food machinery enterprise in Foshan, China, specializing in vegetable washers, cutters, dryers and slaughtering equipment.",
    active: "about.html",
    depth: 0,
    lang: "en",
    body: aboutPageBody(0)
  });
  fs.writeFileSync(path.join(ROOT, "about.html"), html, "utf8");
  console.log("built about.html");
}
