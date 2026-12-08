import { SITE_URL } from "./site-config.mjs";

export const LANGUAGES = [
  { code: "en", flag: "en", label: "English", short: "en", path: "" },
  { code: "jp", flag: "jp", label: "日本語", short: "jp", path: "lang_jp" },
  { code: "kor", flag: "kor", label: "한국", short: "kor", path: "lang_kor" },
  { code: "fra", flag: "fra", label: "Français", short: "fra", path: "lang_fra" },
  { code: "spa", flag: "spa", label: "Español", short: "spa", path: "lang_spa" },
  { code: "th", flag: "th", label: "ภาษาไทย", short: "th", path: "lang_th" },
  { code: "ara", flag: "ara", label: "اللغة العربية", short: "ara", path: "lang_ara" },
  { code: "ru", flag: "ru", label: "Россия", short: "ru", path: "lang_ru" },
  { code: "pt", flag: "pt", label: "Português", short: "pt", path: "lang_pt" },
  { code: "de", flag: "de", label: "Deutsch", short: "de", path: "lang_de" },
  { code: "it", flag: "it", label: "Italiano", short: "it", path: "lang_it" },
  { code: "el", flag: "el", label: "Ελλάδα", short: "el", path: "lang_el" },
  { code: "nl", flag: "nl", label: "Nederlands", short: "nl", path: "lang_nl" },
  { code: "pl", flag: "pl", label: "Polska", short: "pl", path: "lang_pl" },
  { code: "bul", flag: "bul", label: "български", short: "bul", path: "lang_bul" },
  { code: "est", flag: "est", label: "Eesti", short: "est", path: "lang_est" },
  { code: "dan", flag: "dan", label: "Danmark", short: "dan", path: "lang_dan" },
  { code: "fin", flag: "fin", label: "Suomen tasavalta", short: "fin", path: "lang_fin" },
  { code: "cs", flag: "cs", label: "Česká republika", short: "cs", path: "lang_cs" },
  { code: "rom", flag: "rom", label: "România", short: "rom", path: "lang_rom" },
  { code: "swe", flag: "swe", label: "Sverige", short: "swe", path: "lang_swe" },
  { code: "hu", flag: "hu", label: "Magyarország", short: "hu", path: "lang_hu" },
  { code: "vie", flag: "vie", label: "tiếng Việt", short: "vie", path: "lang_vie" },
  { code: "tr", flag: "tr", label: "Türkçe", short: "tr", path: "lang_tr" },
  { code: "ben", flag: "ben", label: "বাংলা", short: "ben", path: "lang_ben" },
  { code: "id", flag: "id", label: "Indonesia", short: "id", path: "lang_id" },
  { code: "km", flag: "km", label: "ខ្មែរ", short: "km", path: "lang_km" },
  { code: "ms", flag: "ms", label: "Melayu", short: "ms", path: "lang_ms" },
  { code: "my", flag: "my", label: "မြန်မာ", short: "my", path: "lang_my" },
  { code: "uk", flag: "uk", label: "українська", short: "uk", path: "lang_uk" }
];

export function langHomeHref(code, currentLang = "en", depth = 0) {
  if (code === currentLang) return "./index.html";
  if (code === "en") return depth ? "../index.html" : "./index.html";
  const lang = LANGUAGES.find((l) => l.code === code);
  const folder = lang?.path || `lang_${code}`;
  return depth ? `../${folder}/index.html` : `./${folder}/index.html`;
}

export function sourceLangUrl(code) {
  if (code === "en") return `${SITE_URL}/`;
  return `${SITE_URL}/lang_${code}`;
}
