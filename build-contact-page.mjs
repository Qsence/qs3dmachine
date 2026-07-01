import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { contactGridHtml } from "./contact-section.mjs";
import { esc, pageShell } from "./layout.mjs";
import { getUi, relPage } from "./ui-strings.mjs";

const ROOT = process.cwd();

export function contactPageBody(depth = 0, lang = "en", parsed = null) {
  const ui = getUi(lang);
  const form = parsed?.contactForm;

  return `<main>
  <section class="section contact-page">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="${relPage("index.html", lang)}">${esc(ui.common.home)}</a>
        <span>/</span>
        <span>${esc(ui.nav.contacts)}</span>
      </nav>

      <div class="contact-page-header">
        <p class="section-label">${esc(ui.nav.contacts)}</p>
        <h1>${esc(form?.title || ui.nav.contacts)}</h1>
        <p class="contact-page-lead">${esc(form?.intro || "Have a question about our food processing equipment? Send us a message and our team will respond as soon as possible.")}</p>
      </div>

      ${contactGridHtml(depth, { formId: "contactForm", lang, parsed })}
    </div>
  </section>
</main>`;
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  const html = pageShell({
    title: "Contacts | Foshan Qianshuo Technology Co., Ltd",
    description: "Contact Qianshuo Technology for food processing machinery inquiries. Phone, email, WhatsApp and inquiry form.",
    active: "contact.html",
    depth: 0,
    lang: "en",
    body: contactPageBody(0)
  });
  fs.writeFileSync(path.join(ROOT, "contact.html"), html, "utf8");
  console.log("built contact.html");
}
