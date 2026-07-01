import { decodeHtml } from "./layout.mjs";

function clean(s) {
  return decodeHtml(String(s || "").replace(/\s+/g, " ").trim());
}

function stripTags(s) {
  return clean(String(s || "").replace(/<[^>]+>/g, " "));
}

export function parseContactForm(html) {
  const block = html.match(/sk-content-message-form[\s\S]*?(?=<div class="sk-content-map|<div class="sk-footer-contact|<\/form>)/)?.[0] || html;
  const title = clean(block.match(/sk-message-title-item[\s\S]*?>([^<]+)/i)?.[1] || "");
  const intro = clean(block.match(/sk-message-title-text[\s\S]*?>([^<]+)/i)?.[1] || "");
  const fields = {};
  for (const m of block.matchAll(/sk-content-message-form-(?:input|textarea)[\s\S]*?<label>([^<]*)<\/label>[\s\S]*?(?:name="([^"]+)"|id="([^"]+)")[\s\S]*?placeholder="([^"]*)"/gi)) {
    const key = m[2] || m[3];
    if (!key) continue;
    fields[key] = {
      label: clean(m[1]),
      placeholder: clean(m[4])
    };
  }
  const submit = clean(block.match(/sk-content-message-form-submit[\s\S]*?value="([^"]+)"/i)?.[1] || "Send Message");
  return { title, intro, fields, submit };
}

export function parseContactInfo(html) {
  const block = html.match(/sk-content-contact-list[\s\S]*?(?=<div class="sk-follow-box|<\/div>\s*<\/div>\s*<div class="col-xl-7)/)?.[0] || "";
  const labels = {};
  for (const m of block.matchAll(/sk-content-contact-item[\s\S]*?<span>([^<]+)<\/span>/gi)) {
    const label = clean(m[1]);
    const key = label.toLowerCase();
    if (key.includes("phone") || key.includes("电话") || key.includes("電話") || key.includes("tel")) labels.phone = label;
    else if (key.includes("mail") || key.includes("邮") || key.includes("郵")) labels.email = label;
    else if (key.includes("whatsapp")) labels.whatsapp = label;
    else if (key.includes("address") || key.includes("住所") || key.includes("地址")) labels.address = label;
    else if (key.includes("website") || key.includes("web") || key.includes("网站")) labels.website = label;
  }
  const infoTitle = clean(html.match(/sk-content-contact-box[\s\S]*?<h2>([^<]+)/i)?.[1] || "Contact Information");
  return { infoTitle, labels };
}

export function parseAboutPage(html) {
  const aboutImg = html.match(/sk-content-about-img[\s\S]*?data-original="([^"]+)"/i)?.[1] || "";
  const aboutAlt = clean(html.match(/sk-content-about-img[\s\S]*?alt="([^"]*)"/i)?.[1] || "");
  const mainBlock = html.match(/sk-content-settitle[\s\S]*?(?=<\/div>\s*<\/div>\s*<\/div>\s*<\/div>\s*\n\s*<\/div>)/)?.[0] || "";
  const paragraphs = [];
  for (const m of mainBlock.matchAll(/<p>([\s\S]*?)<\/p>/gi)) {
    const text = stripTags(m[1]);
    if (!text || /^&nbsp;?$/.test(text)) continue;
    if (m[1].includes("<img")) continue;
    paragraphs.push(text);
  }
  const honorTitle = clean(mainBlock.match(/needke-template-title[\s\S]*?<h2>([^<]+)/i)?.[1] || "");
  const honorLabel = clean(html.match(/sk-index-case[\s\S]*?sk-index-title-item[\s\S]*?<span>([^<]+)/i)?.[1] || "Credentials");
  const honorSubtitle = clean(html.match(/sk-index-case[\s\S]*?sk-index-title-text[\s\S]*?>([^<]+)/i)?.[1] || "");
  const certificates = [...html.matchAll(/sk-index-case-item[\s\S]*?data-original="([^"]+)"/gi)].map((m) => m[1]);
  const contactForm = parseContactForm(html);
  const contactInfo = parseContactInfo(html);
  return {
    image: aboutImg,
    imageAlt: aboutAlt,
    paragraphs,
    honorTitle,
    honorLabel,
    honorSubtitle,
    certificates,
    contactForm,
    contactInfo
  };
}

export function parseContactPage(html) {
  const contactForm = parseContactForm(html);
  const contactInfo = parseContactInfo(html);
  const headerLabel = clean(html.match(/sk-content-inquiry[\s\S]*?section-label|sk-page-crumb[\s\S]*?<a[^>]*contacts[^>]*>([^<]+)/i)?.[1] || "");
  return { contactForm, contactInfo, headerLabel };
}

export function parseGalleryPage(html) {
  const title = clean(html.match(/sk-page-crumb[\s\S]*?<\/a>\s*<\/p>/)?.[0]?.match(/<a[^>]*>([^<]+)<\/a>\s*$/i)?.[1] || "");
  const bannerAlt = clean(html.match(/sk-banner-img[\s\S]*?alt="([^"]*)"/i)?.[1] || "");
  return { title, bannerAlt };
}

export function parseProductsIntro(html) {
  const intro = clean(html.match(/sk-content-right[\s\S]*?sk-page-desc[^>]*>([^<]+)/i)?.[1] || "");
  const viewProducts = clean(html.match(/sk-product-more[\s\S]*?<span>([^<]+)/i)?.[1] || "View products →");
  return { intro, viewProducts };
}
