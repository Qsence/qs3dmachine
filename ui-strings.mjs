import fs from "node:fs";
import path from "node:path";
import { LANGUAGES } from "./languages.mjs";
import { SITE_URL } from "./site-config.mjs";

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
  filamentSite: {
    navLabel: "Filament",
    shortLabel: "Filament store",
    relatedLabel: "Related site",
    visitLink: "qs3dprinterfilament.com — 3D printer filament & materials",
    footerLabel: "3D printer filament (qs3dprinterfilament.com)"
  },
  home: {
    heroTitle: "Industrial FDM, FGF & LSAM 3D printing equipment and materials",
    heroSub: "Enclosed production platforms · Pellet & filament · Meter-scale gantry and robot cells",
    heroCtaPrimary: "Learn more",
    heroCtaSecondary: "Request specs",
    solutionsBadge: "3D printers · Materials · Extrusion lines",
    solutionsTitle: "Industrial additive manufacturing solutions",
    panelIndustrial: "Industrial 3D printing platforms",
    panelExtrusion: "3D filament extrusion line",
    itemPrintersTitle: "Enclosed FDM / FGF",
    itemPrintersDesc: "C6–C16 series for production parts, medical, and architecture",
    itemLargeTitle: "LSAM & robot cells",
    itemLargeDesc: "C40 gantry and multi-process robot lines for composite tooling",
    itemMaterialsTitle: "Heads & materials",
    itemMaterialsDesc: "P-series pellet heads and engineering feedstock",
    extrusionDesc: "Turnkey KBL-class lines from extrusion through online gauging to winding.",
    applicationsTitle: "Industry applications",
    app1: "Furniture & interior fixtures",
    app2: "Medical devices & anatomical models",
    app3: "Sculpture & large cultural installations",
    newsTitle: "News & insights",
    resourcesTitle: "Compare, applications & support",
    resourcesDesc: "Compare C6–C40 / robot platforms, browse applications, or review our delivery process. Spec packs are sent on request."
  },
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
      home: { ...EN_FALLBACK.home, ...parsed.home },
      filamentSite: { ...EN_FALLBACK.filamentSite, ...parsed.filamentSite },
      cooperate: { ...EN_FALLBACK.cooperate, ...parsed.cooperate },
      footer: {
        ...EN_FALLBACK.footer,
        ...parsed.footer,
        labels: { ...EN_FALLBACK.footer.labels, ...parsed.footer?.labels }
      },
      common: { ...EN_FALLBACK.common, ...parsed.common },
      floatContact: { ...EN_FALLBACK.floatContact, ...parsed.floatContact },
      categories: { ...EN_FALLBACK.categories, ...(parsed.categories || {}) },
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
  const base = lang === "en" ? SITE_URL : `${SITE_URL}/lang_${lang}`;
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
