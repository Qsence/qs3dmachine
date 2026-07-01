import { esc, imgPath } from "./layout.mjs";
import { getUi } from "./ui-strings.mjs";

export const CONTACT_IMAGE = "/template/A-70/static/picture/contact-img.webp";

export const ICONS = {
  phone: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
  email: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
  chat: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
  map: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
  web: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`
};

const EN_FORM = {
  infoTitle: "Contact Information",
  formTitle: "Leave a Message",
  formIntro: "If you have more information you would like to know, fill in the form below and our staff will contact you as soon as possible.",
  submit: "Send Message",
  requiredNote: "Fields marked with * are required.",
  success: "Thank you! Your email client will open so you can send the message. We will reply shortly.",
  fields: {
    customer_name: { label: "Name", placeholder: "Your name" },
    email: { label: "E-mail", placeholder: "your@email.com" },
    mobile: { label: "Phone", placeholder: "Phone or mobile" },
    country: { label: "Country", placeholder: "Your country" },
    contents: { label: "Message", placeholder: "Tell us about your project, product interest, or any questions…" }
  }
};

function formStrings(lang, parsed) {
  const ui = getUi(lang);
  const f = parsed?.contactForm || parsed?.form;
  const info = parsed?.contactInfo;
  return {
    infoTitle: info?.infoTitle || EN_FORM.infoTitle,
    formTitle: f?.title || EN_FORM.formTitle,
    formIntro: f?.intro || EN_FORM.formIntro,
    submit: f?.submit || EN_FORM.submit,
    requiredNote: EN_FORM.requiredNote,
    success: EN_FORM.success,
    labels: {
      phone: info?.labels?.phone || ui.footer.labels.phone,
      email: info?.labels?.email || ui.footer.labels.email,
      whatsapp: info?.labels?.whatsapp || ui.common.whatsapp,
      address: info?.labels?.address || ui.footer.labels.address,
      website: info?.labels?.website || ui.footer.labels.website
    },
    fields: {
      customer_name: f?.fields?.customer_name || EN_FORM.fields.customer_name,
      email: f?.fields?.email || EN_FORM.fields.email,
      mobile: f?.fields?.mobile || EN_FORM.fields.mobile,
      country: f?.fields?.country || EN_FORM.fields.country,
      contents: f?.fields?.contents || EN_FORM.fields.contents
    }
  };
}

export function contactGridHtml(depth = 0, { formId = "contactForm", fieldPrefix = "", lang = "en", parsed = null } = {}) {
  const ui = getUi(lang);
  const s = formStrings(lang, parsed);
  const img = (src) => imgPath(src, depth);
  const fid = (name) => `${fieldPrefix}${name}`;

  const fieldLabel = (text, required = false) => {
    const clean = esc(String(text || "").replace(/\*/g, "").trim());
    return required ? `${clean} <span aria-hidden="true">*</span>` : clean;
  };

  return `<div class="contact-grid">
        <aside class="contact-info">
          <div class="contact-info-visual">
            <img src="${img(CONTACT_IMAGE)}" alt="Qianshuo Technology factory" loading="lazy" decoding="async" />
          </div>
          <div class="contact-info-card">
            <h2>${esc(s.infoTitle)}</h2>
            <ul class="contact-info-list">
              <li>
                <span class="contact-info-icon" aria-hidden="true">${ICONS.phone}</span>
                <div>
                  <strong>${esc(s.labels.phone)}</strong>
                  <a href="tel:+8618578391530">+86 18578391530</a>
                </div>
              </li>
              <li>
                <span class="contact-info-icon" aria-hidden="true">${ICONS.email}</span>
                <div>
                  <strong>${esc(s.labels.email)}</strong>
                  <a href="mailto:evans@qsfoodmach.com">evans@qsfoodmach.com</a>
                </div>
              </li>
              <li>
                <span class="contact-info-icon" aria-hidden="true">${ICONS.chat}</span>
                <div>
                  <strong>${esc(s.labels.whatsapp)}</strong>
                  <a href="https://wa.me/8618578391530" target="_blank" rel="nofollow noopener">+86 18578391530</a>
                </div>
              </li>
              <li>
                <span class="contact-info-icon" aria-hidden="true">${ICONS.map}</span>
                <div>
                  <strong>${esc(s.labels.address)}</strong>
                  <span>Danzao Industrial Zone, Foshan City, Guangdong Province, China</span>
                </div>
              </li>
              <li>
                <span class="contact-info-icon" aria-hidden="true">${ICONS.web}</span>
                <div>
                  <strong>${esc(s.labels.website)}</strong>
                  <a href="http://www.qsfoodmach.com" target="_blank" rel="noopener">www.qsfoodmach.com</a>
                </div>
              </li>
            </ul>
            <div class="contact-social">
              <span>${esc(ui.common.followUs)}</span>
              <div class="contact-social-links">
                <a href="https://www.linkedin.com/company/qsfoodmach/" target="_blank" rel="nofollow noopener">${esc(ui.common.linkedin)}</a>
                <a href="https://wa.me/8618578391530" target="_blank" rel="nofollow noopener">${esc(ui.common.whatsapp)}</a>
              </div>
            </div>
          </div>
        </aside>

        <div class="contact-form-panel">
          <h2>${esc(s.formTitle)}</h2>
          <p class="contact-form-intro">${esc(s.formIntro)}</p>
          <form class="contact-form" id="${esc(formId)}" novalidate>
            <div class="contact-form-row">
              <div class="contact-field">
                <label for="${fid("customer_name")}">${fieldLabel(s.fields.customer_name.label, true)}</label>
                <input type="text" id="${fid("customer_name")}" name="customer_name" required placeholder="${esc(s.fields.customer_name.placeholder)}" autocomplete="name" />
              </div>
              <div class="contact-field">
                <label for="${fid("email")}">${fieldLabel(s.fields.email.label, true)}</label>
                <input type="email" id="${fid("email")}" name="email" required placeholder="${esc(s.fields.email.placeholder)}" autocomplete="email" />
              </div>
            </div>
            <div class="contact-form-row">
              <div class="contact-field">
                <label for="${fid("mobile")}">${esc(s.fields.mobile.label)}</label>
                <input type="tel" id="${fid("mobile")}" name="mobile" placeholder="${esc(s.fields.mobile.placeholder)}" autocomplete="tel" />
              </div>
              <div class="contact-field">
                <label for="${fid("country")}">${esc(s.fields.country.label)}</label>
                <input type="text" id="${fid("country")}" name="country" placeholder="${esc(s.fields.country.placeholder)}" autocomplete="country-name" />
              </div>
            </div>
            <div class="contact-field">
              <label for="${fid("contents")}">${fieldLabel(s.fields.contents.label, true)}</label>
              <textarea id="${fid("contents")}" name="contents" required rows="6" placeholder="${esc(s.fields.contents.placeholder)}"></textarea>
            </div>
            <div class="contact-form-actions">
              <button type="submit" class="btn btn-primary">${esc(s.submit)}</button>
              <p class="contact-form-note">${esc(s.requiredNote)}</p>
            </div>
            <p class="contact-form-success" hidden>${esc(s.success)}</p>
          </form>
        </div>
      </div>`;
}

export function contactSectionHtml(depth = 0, options = {}) {
  const embedded = options.embedded ?? false;
  const sectionClass = embedded ? "section contact-page contact-page--embedded" : "section contact-page";

  return `<section class="${sectionClass}">
    <div class="container">
      ${contactGridHtml(depth, options)}
    </div>
  </section>`;
}
