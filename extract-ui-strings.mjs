import fs from "node:fs";
import path from "node:path";
import { CATEGORY_SLUGS } from "./categories.mjs";
import { decodeHtml } from "./layout.mjs";
import { LANGUAGES } from "./languages.mjs";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "data/ui");

function cleanLabel(s) {
  return decodeHtml(String(s || "").replace(/\s+/g, " ").trim());
}

function parseNav(html) {
  const nav = {};
  const navBlock = html.match(/sk-navigation-box[\s\S]*?<div class="sk-header-right"/)?.[0] || "";

  const mainLinks = [...navBlock.matchAll(/sk-navigation-link[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)];
  for (const m of mainLinks) {
    const href = m[1];
    const label = cleanLabel(m[2].replace(/<[^>]+>/g, " "));
    if (href.endsWith("/aboutus") || href.includes("/aboutus")) nav.about = label;
    else if (href.endsWith("/products") || href.includes("/products")) nav.products = label;
    else if (href.endsWith("/pictures") || href.includes("/pictures")) nav.workshops = label;
    else if (href.endsWith("/Case") || href.includes("/Case")) nav.case = label;
    else if (href.endsWith("/articles") || href.includes("/articles")) nav.news = label;
    else if (href.endsWith("/contacts") || href.includes("/contacts")) nav.contacts = label;
    else if (/\/lang_[^/]+$/.test(href) || href === "/" || href.endsWith("/lang_en")) nav.home = label;
    else if (!nav.home && (href === "/" || !href.includes("/"))) nav.home = label;
  }

  if (!nav.home) nav.home = cleanLabel(mainLinks[0]?.[2] || "Home");

  const categories = {};
  for (const m of navBlock.matchAll(/sk-navigation-sub-link[^>]*href="[^"]*\/([^"/]+)"[^>]*>([^<]+)/gi)) {
    categories[m[1]] = cleanLabel(m[2]);
  }

  const slaughteringChildren = {};
  for (const m of navBlock.matchAll(/sk-navigation-child-link[^>]*href="[^"]*\/([^"/]+)"[^>]*>([^<]+)/gi)) {
    slaughteringChildren[m[1]] = cleanLabel(m[2]);
  }

  return { nav, categories, slaughteringChildren };
}

function parseCooperate(html) {
  const block = html.match(/sk-footer-contact-info[\s\S]*?<\/div>\s*<\/div>\s*<div class="col-md-6 sk-footer-contact-link/)?.[0] || "";
  const title = cleanLabel(block.match(/<h4>([^<]+)/i)?.[1] || "COOPERATE WITH US!");
  const subtitle = cleanLabel(block.match(/<p>([^<]+)/i)?.[1] || "Looking forward to working with you");
  const actionsBlock = html.match(/sk-footer-contact-link[\s\S]*?<\/div>\s*<\/div>\s*<\/div>\s*<\/div>\s*<div class="sk-footer"/)?.[0] || "";
  const actionSpans = [...actionsBlock.matchAll(/<span>([^<]+)<\/span>/gi)].map((m) => cleanLabel(m[1]));
  return {
    title,
    subtitle,
    chatOnline: actionSpans[0] || "Chat Online",
    leaveMessage: actionSpans[1] || "Leave message"
  };
}

function parseFooter(html) {
  const footer = html.match(/<div class="sk-footer[\s\S]*$/i)?.[0] || html;
  const titles = [...footer.matchAll(/sk-footer-box-title[^>]*>([^<]+)/gi)].map((m) => cleanLabel(m[1]));
  const followTitle = cleanLabel(footer.match(/sk-follow-title[^>]*>([^<]+)/i)?.[1] || "Follow Us");
  const siteMap = cleanLabel(footer.match(/Site Map/i)?.[0] || "Site Map");

  const labels = {};
  for (const m of footer.matchAll(/sk-footer-box-contact-info[\s\S]*?<p>([^<:]+):/gi)) {
    const key = cleanLabel(m[1]).toLowerCase();
    if (key.includes("address") || key.includes("住所") || key.includes("dirección")) labels.address = cleanLabel(m[1]);
    else if (key.includes("mail") || key.includes("邮") || key.includes("郵")) labels.email = cleanLabel(m[1]);
    else if (key.includes("phone") || key.includes("电话") || key.includes("電話") || key.includes("tel")) labels.phone = cleanLabel(m[1]);
    else if (key.includes("website") || key.includes("网站") || key.includes("web")) labels.website = cleanLabel(m[1]);
  }

  return {
    products: titles[0] || "Products",
    quickLinks: titles[1] || "Quick Links",
    contactUs: titles[2] || "Contact Us",
    followTitle,
    siteMap,
    labels: {
      address: labels.address || "Address",
      email: labels.email || "E-mail",
      phone: labels.phone || "Phone",
      website: labels.website || "Website"
    }
  };
}

function parseHeaderCta(html) {
  return cleanLabel(
    html.match(/sk-gettouch[\s\S]*?<span>([^<]+)/i)?.[1] ||
      html.match(/sk-header-right[\s\S]*?href="[^"]*contacts[^"]*"[^>]*>([\s\S]*?)<\/a>/i)?.[1]?.replace(/<[^>]+>/g, " ") ||
      html.match(/Get In Touch/i)?.[0] ||
      "Get In Touch"
  );
}

export function parseUiFromHtml(html) {
  const { nav, categories, slaughteringChildren } = parseNav(html);
  const cooperate = parseCooperate(html);
  const footer = parseFooter(html);

  return {
    nav: {
      home: nav.home || "Home",
      about: nav.about || "About Us",
      products: nav.products || "Products",
      workshops: nav.workshops || "Workshops",
      case: nav.case || "Case",
      news: nav.news || "News",
      contacts: nav.contacts || "Contacts"
    },
    categories,
    slaughteringChildren,
    headerCta: parseHeaderCta(html),
    cooperate,
    footer,
    floatContact: {
      contactUs: footer.contactUs,
      email: "Email",
      whatsapp: "WhatsApp"
    },
    common: {
      home: nav.home || "Home",
      products: nav.products || "Products",
      followUs: footer.followTitle,
      linkedin: "LinkedIn",
      whatsapp: "WhatsApp"
    }
  };
}

function extractFromFile(filePath) {
  if (!fs.existsSync(filePath)) return null;
  return parseUiFromHtml(fs.readFileSync(filePath, "utf8"));
}

fs.mkdirSync(OUT_DIR, { recursive: true });

const enUi = extractFromFile(path.join(ROOT, "data/homepage-raw.html"));
if (enUi) {
  fs.writeFileSync(path.join(OUT_DIR, "en.json"), JSON.stringify(enUi, null, 2), "utf8");
  console.log("ui en");
}

for (const lang of LANGUAGES) {
  if (lang.code === "en") continue;
  const raw = path.join(ROOT, "data/lang", `${lang.code}-raw.html`);
  let ui = extractFromFile(raw);
  if (!ui && enUi) {
    ui = structuredClone(enUi);
  }
  if (ui) {
    for (const slug of CATEGORY_SLUGS) {
      if (!ui.categories[slug] && enUi?.categories[slug]) ui.categories[slug] = enUi.categories[slug];
    }
    fs.writeFileSync(path.join(OUT_DIR, `${lang.code}.json`), JSON.stringify(ui, null, 2), "utf8");
    console.log("ui", lang.code);
  }
}

console.log("ui strings extracted");
