import { esc, imgPath, footerFollowQrHtml, contactEmailLinksHtml } from "./layout.mjs";
import {
  PRIMARY_PHONE_DISPLAY,
  PRIMARY_PHONE_TEL,
  WHATSAPP_PHONE_DISPLAY,
  WHATSAPP_PHONE_E164,
} from "./seo.mjs";
import { SITE_HOST, SITE_URL } from "./site-config.mjs";
import { getUi } from "./ui-strings.mjs";

export const CONTACT_IMAGE = "/template/A-70/static/picture/contact-img.webp";
/** Primary sales phone (China) — matches top bar / footer NAP. */
export const CONTACT_PHONE_DISPLAY = PRIMARY_PHONE_DISPLAY;
export const CONTACT_PHONE_TEL = `tel:${PRIMARY_PHONE_TEL}`;
/** WhatsApp line (HK). */
export const CONTACT_WHATSAPP_DISPLAY = WHATSAPP_PHONE_DISPLAY;
export const CONTACT_WHATSAPP_URL = `https://wa.me/${WHATSAPP_PHONE_E164}`;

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
  success: "Thank you! Your message has been sent. We will reply shortly.",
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
                  <a href="${CONTACT_PHONE_TEL}">${CONTACT_PHONE_DISPLAY}</a>
                </div>
              </li>
              <li>
                <span class="contact-info-icon" aria-hidden="true">${ICONS.email}</span>
                <div>
                  <strong>${esc(s.labels.email)}</strong>
                  ${contactEmailLinksHtml({ sep: "<br />" })}
                </div>
              </li>
              <li>
                <span class="contact-info-icon" aria-hidden="true">${ICONS.chat}</span>
                <div>
                  <strong>${esc(s.labels.whatsapp)}</strong>
                  <a href="${CONTACT_WHATSAPP_URL}" target="_blank" rel="nofollow noopener">${CONTACT_WHATSAPP_DISPLAY}</a>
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
                  <a href="${SITE_URL}" target="_blank" rel="noopener">www.${SITE_HOST}</a>
                </div>
              </li>
            </ul>
            <div class="contact-social">
              <span>${esc(ui.common.followUs)}</span>
              ${footerFollowQrHtml(ui)}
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

/** Compact WhatsApp + inquiry form block for product detail pages. */
export function productInquiryHtml(product, lang = "en", { formId = "productInquiryForm" } = {}) {
  const ui = getUi(lang);
  const s = formStrings(lang, null);
  const title = product?.title || "this product";
  const waText = encodeURIComponent(`Hi QS3Dmachine, I'm interested in ${title}. Please send specs and a quote.`);
  const waHref = `${CONTACT_WHATSAPP_URL}?text=${waText}`;
  const defaultMsg = `I am interested in ${title}. Please share pricing, lead time, and recommended configuration.`;

  return `<section class="section product-inquiry" id="inquire">
    <div class="container product-inquiry-grid">
      <div class="product-inquiry-cta">
        <p class="eyebrow">${esc(s.labels.whatsapp)}</p>
        <h2>Chat on WhatsApp</h2>
        <p>Message our sales team about <strong>${esc(title)}</strong> — specs, samples, and factory quotes.</p>
        <a class="btn btn-whatsapp" href="${waHref}" target="_blank" rel="nofollow noopener">
          <span class="btn-whatsapp-icon" aria-hidden="true">${ICONS.chat}</span>
          WhatsApp ${CONTACT_WHATSAPP_DISPLAY}
        </a>
        <p class="product-inquiry-note">${esc(ui.common?.followUs || "Follow Us")}: scan footer QR or tap the floating WhatsApp button.</p>
      </div>
      <div class="contact-form-panel product-inquiry-form">
        <h2>${esc(s.formTitle)}</h2>
        <p class="contact-form-intro">Request a quote for <strong>${esc(title)}</strong>. Our team will reply shortly.</p>
        <form class="contact-form" id="${esc(formId)}" novalidate>
          <input type="hidden" name="product" value="${esc(title)}" />
          <input type="hidden" name="product_id" value="${esc(product?.id || "")}" />
          <div class="contact-form-row">
            <div class="contact-field">
              <label for="${formId}_customer_name">${esc(s.fields.customer_name.label)} <span aria-hidden="true">*</span></label>
              <input type="text" id="${formId}_customer_name" name="customer_name" required placeholder="${esc(s.fields.customer_name.placeholder)}" autocomplete="name" />
            </div>
            <div class="contact-field">
              <label for="${formId}_email">${esc(s.fields.email.label)} <span aria-hidden="true">*</span></label>
              <input type="email" id="${formId}_email" name="email" required placeholder="${esc(s.fields.email.placeholder)}" autocomplete="email" />
            </div>
          </div>
          <div class="contact-form-row">
            <div class="contact-field">
              <label for="${formId}_mobile">${esc(s.fields.mobile.label)}</label>
              <input type="tel" id="${formId}_mobile" name="mobile" placeholder="${esc(s.fields.mobile.placeholder)}" autocomplete="tel" />
            </div>
            <div class="contact-field">
              <label for="${formId}_country">${esc(s.fields.country.label)}</label>
              <input type="text" id="${formId}_country" name="country" placeholder="${esc(s.fields.country.placeholder)}" autocomplete="country-name" />
            </div>
          </div>
          <div class="contact-field">
            <label for="${formId}_contents">${esc(s.fields.contents.label)} <span aria-hidden="true">*</span></label>
            <textarea id="${formId}_contents" name="contents" required rows="5" placeholder="${esc(s.fields.contents.placeholder)}">${esc(defaultMsg)}</textarea>
          </div>
          <div class="contact-form-actions">
            <button type="submit" class="btn btn-primary">${esc(s.submit)}</button>
            <a class="btn btn-ghost" href="${waHref}" target="_blank" rel="nofollow noopener">WhatsApp</a>
            <p class="contact-form-note">${esc(s.requiredNote)}</p>
          </div>
          <p class="contact-form-success" hidden>${esc(s.success)}</p>
        </form>
      </div>
    </div>
  </section>`;
}
