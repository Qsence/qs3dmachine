import fs from "node:fs";
import path from "node:path";
import { LANGUAGES } from "./languages.mjs";

const ROOT = process.cwd();
const cache = new Map();

const EN_FALLBACK = {
  nav: {
    home: "Home",
    about: "About Us",
    products: "Products",
    workshops: "Workshops",
    case: "Case",
    news: "News",
    contacts: "Contacts"
  },
  categories: {},
  slaughteringChildren: {},
  headerCta: "Get In Touch",
  cooperate: {
    title: "COOPERATE WITH US!",
    subtitle: "Looking forward to working with you",
    chatOnline: "Chat Online",
    leaveMessage: "Leave message"
  },
  footer: {
    products: "Products",
    quickLinks: "Quick Links",
    contactUs: "Contact Us",
    followTitle: "Follow Us",
    siteMap: "Site Map",
    labels: {
      address: "Address",
      email: "E-mail",
      phone: "Phone",
      website: "Website"
    }
  },
  floatContact: {
    contactUs: "Contact Us",
    email: "Email",
    whatsapp: "WhatsApp"
  },
  common: {
    home: "Home",
    products: "Products",
    followUs: "Follow Us",
    linkedin: "LinkedIn",
    whatsapp: "WhatsApp"
  }
};

export function getUi(lang = "en") {
  if (cache.has(lang)) return cache.get(lang);
  const file = path.join(ROOT, "data/ui", `${lang}.json`);
  let ui = EN_FALLBACK;
  if (fs.existsSync(file)) {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8"));
    ui = {
      ...EN_FALLBACK,
      ...parsed,
      nav: { ...EN_FALLBACK.nav, ...parsed.nav },
      cooperate: { ...EN_FALLBACK.cooperate, ...parsed.cooperate },
      footer: {
        ...EN_FALLBACK.footer,
        ...parsed.footer,
        labels: { ...EN_FALLBACK.footer.labels, ...parsed.footer?.labels }
      },
      common: { ...EN_FALLBACK.common, ...parsed.common },
      floatContact: { ...EN_FALLBACK.floatContact, ...parsed.floatContact },
      categories: parsed.categories || {},
      slaughteringChildren: parsed.slaughteringChildren || {}
    };
  }
  cache.set(lang, ui);
  return ui;
}

export function categoryLabel(ui, slug) {
  return ui.categories?.[slug] || ui.slaughteringChildren?.[slug] || slug.replace(/-/g, " ");
}

export function langFolder(code) {
  if (code === "en") return "";
  return LANGUAGES.find((l) => l.code === code)?.path || `lang_${code}`;
}

export function relPage(page, lang) {
  const file = page === "index.html" ? "index.html" : page;
  if (lang === "en") return `/${file}`;
  return `/${langFolder(lang)}/${file}`;
}

export function categoryPageHref(slug, lang) {
  if (lang === "en") return `/${slug}/index.html`;
  return `/${langFolder(lang)}/${slug}/index.html`;
}

export function langSwitchHref(targetCode, { activePage = "index.html", categorySlug = "" } = {}) {
  if (categorySlug) {
    if (targetCode === "en") return `/${categorySlug}/index.html`;
    return `/${langFolder(targetCode)}/${categorySlug}/index.html`;
  }
  return relPage(activePage, targetCode);
}

export function sourcePageUrl(lang, pageKey) {
  const base = lang === "en" ? "https://qsfoodmach.com" : `https://qsfoodmach.com/lang_${lang}`;
  const map = {
    "index.html": "",
    "about.html": "/aboutus",
    "contact.html": "/contacts",
    "products.html": "/products",
    "workshops.html": "/pictures",
    "case.html": "/Case",
    "news.html": "/articles"
  };
  return base + (map[pageKey] || "");
}
