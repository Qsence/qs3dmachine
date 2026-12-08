/**
 * Translator with on-disk cache. Prefers Bing via Python `translators`,
 * falls back to MyMemory.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CACHE_PATH =
  process.env.I18N_CACHE_PATH || path.join(ROOT, "data", "i18n-translate-cache.json");
const BING_PY = path.join(ROOT, "scripts", "i18n-bing-translate.py");

export const MYMEMORY_TARGET = {
  en: null,
  jp: "ja",
  kor: "ko",
  fra: "fr",
  spa: "es",
  th: "th",
  ara: "ar",
  ru: "ru",
  pt: "pt",
  de: "de",
  it: "it",
  el: "el",
  nl: "nl",
  pl: "pl",
  bul: "bg",
  est: "et",
  dan: "da",
  fin: "fi",
  cs: "cs",
  rom: "ro",
  swe: "sv",
  hu: "hu",
  vie: "vi",
  tr: "tr",
  ben: "bn",
  id: "id",
  km: "km",
  ms: "ms",
  my: "my",
  uk: "uk",
};

let cache = fs.existsSync(CACHE_PATH)
  ? JSON.parse(fs.readFileSync(CACHE_PATH, "utf8"))
  : {};
let dirty = 0;

function saveCache(force = false) {
  if (!force && dirty < 5) return;
  fs.mkdirSync(path.dirname(CACHE_PATH), { recursive: true });
  fs.writeFileSync(CACHE_PATH, JSON.stringify(cache), "utf8");
  dirty = 0;
}

function cacheKey(target, text) {
  return `${target}::${text}`;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function translateViaBing(text, langCode) {
  const r = spawnSync("python", [BING_PY, langCode], {
    input: text,
    encoding: "utf8",
    maxBuffer: 8 * 1024 * 1024,
    cwd: ROOT,
    env: {
      ...process.env,
      PYTHONIOENCODING: "utf-8",
      PYTHONUTF8: "1",
    },
    windowsHide: true,
  });
  if (r.error) throw r.error;
  if (r.status !== 0 && !(r.stdout || "").trim()) {
    throw new Error((r.stderr || "bing failed").toString().slice(0, 200));
  }
  const out = (r.stdout || "").toString();
  if (!out.trim()) throw new Error((r.stderr || "bing empty").toString().slice(0, 200));
  return out;
}

async function mymemoryOnce(text, target) {
  const url =
    "https://api.mymemory.translated.net/get?q=" +
    encodeURIComponent(text) +
    "&langpair=" +
    encodeURIComponent(`en|${target}`);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`MyMemory HTTP ${res.status}`);
  const data = await res.json();
  const out = data?.responseData?.translatedText;
  if (!out || /INVALID SOURCE LANGUAGE|MYMEMORY WARNING/i.test(out)) {
    throw new Error(`MyMemory bad response: ${out || "empty"}`);
  }
  return out;
}

export async function translateText(text, langCode, { retries = 4 } = {}) {
  const t = String(text || "").trim();
  if (!t) return "";
  const target = MYMEMORY_TARGET[langCode];
  if (!target || langCode === "en") return t;

  const key = cacheKey(target, t);
  if (cache[key]) return cache[key];

  if (t.length > 1200) {
    const parts = splitChunks(t, 1000);
    const out = [];
    for (const part of parts) {
      out.push(await translateText(part, langCode, { retries }));
      await sleep(200);
    }
    const joined = out.join(t.includes("\n") ? "\n" : " ");
    cache[key] = joined;
    dirty += 1;
    saveCache();
    return joined;
  }

  // 1) Bing
  try {
    const translated = translateViaBing(t, langCode);
    if (translated && translated.trim() && translated.trim() !== t) {
      cache[key] = translated;
      dirty += 1;
      saveCache();
      return translated;
    }
  } catch (err) {
    console.warn("bing fail:", langCode, String(err.message || err).slice(0, 80));
  }

  // 2) MyMemory fallback (fewer retries — Bing is preferred)
  let lastErr;
  const mmRetries = Math.min(retries, 2);
  for (let i = 0; i < mmRetries; i += 1) {
    try {
      await sleep(800 + i * 1000);
      const translated = await mymemoryOnce(t, target);
      cache[key] = translated;
      dirty += 1;
      saveCache();
      return translated;
    } catch (err) {
      lastErr = err;
      await sleep(/429/.test(String(err.message || "")) ? 6000 * (i + 1) : 1500 * (i + 1));
    }
  }

  console.warn("translate fallback EN:", langCode, t.slice(0, 50), lastErr?.message || lastErr);
  return t;
}

function translateViaBingBatch(texts, langCode) {
  const r = spawnSync("python", [BING_PY, "--batch", langCode], {
    input: JSON.stringify(texts),
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
    cwd: ROOT,
    env: {
      ...process.env,
      PYTHONIOENCODING: "utf-8",
      PYTHONUTF8: "1",
    },
    windowsHide: true,
  });
  if (r.error) throw r.error;
  const out = (r.stdout || "").toString().trim();
  if (!out) throw new Error((r.stderr || "bing batch empty").toString().slice(0, 200));
  const parsed = JSON.parse(out);
  if (!Array.isArray(parsed) || parsed.length !== texts.length) {
    throw new Error("bing batch length mismatch");
  }
  return parsed;
}

function splitChunks(text, max) {
  const chunks = [];
  let rest = text;
  while (rest.length > max) {
    let cut = rest.lastIndexOf(" ", max);
    if (cut < max * 0.4) cut = max;
    chunks.push(rest.slice(0, cut));
    rest = rest.slice(cut).trimStart();
  }
  if (rest) chunks.push(rest);
  return chunks;
}

const HTML_DELIM = " ⟦§⟧ ";

export async function translateHtml(html, langCode) {
  if (!html || langCode === "en" || !MYMEMORY_TARGET[langCode]) return html;
  const parts = html.split(/(<[^>]+>)/g);
  const jobs = []; // { index, leading, trailing, core }
  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i];
    if (!part || part.startsWith("<")) continue;
    if (!/[A-Za-z\u00C0-\u024F]/.test(part)) continue;
    const leading = part.match(/^\s*/)?.[0] || "";
    const trailing = part.match(/\s*$/)?.[0] || "";
    const core = part.trim();
    if (!core) continue;
    jobs.push({ index: i, leading, trailing, core });
  }
  if (!jobs.length) return html;

  const target = MYMEMORY_TARGET[langCode];
  const resolved = new Array(jobs.length);

  // Prefer packed translation: few API calls for the whole article body
  const uncachedIdx = [];
  for (let j = 0; j < jobs.length; j += 1) {
    const key = cacheKey(target, jobs[j].core);
    if (cache[key]) resolved[j] = cache[key];
    else uncachedIdx.push(j);
  }

  if (uncachedIdx.length) {
    const packs = [];
    let buf = [];
    let bufLen = 0;
    for (const j of uncachedIdx) {
      const c = jobs[j].core;
      if (buf.length && bufLen + c.length + HTML_DELIM.length > 900) {
        packs.push(buf);
        buf = [];
        bufLen = 0;
      }
      buf.push(j);
      bufLen += c.length + HTML_DELIM.length;
    }
    if (buf.length) packs.push(buf);

    for (const pack of packs) {
      const joined = pack.map((j) => jobs[j].core).join(HTML_DELIM);
      let bits = null;
      try {
        const translated = await translateText(joined, langCode);
        const split = translated.split(HTML_DELIM);
        if (split.length === pack.length) bits = split;
        else {
          // tolerate whitespace around delimiter
          const soft = translated.split(/\s*⟦§⟧\s*/);
          if (soft.length === pack.length) bits = soft;
        }
      } catch (err) {
        console.warn("pack translate fail:", langCode, String(err.message || err).slice(0, 60));
      }

      if (bits) {
        for (let k = 0; k < pack.length; k += 1) {
          const j = pack[k];
          const src = jobs[j].core;
          const out = (bits[k] || "").trim() || src;
          cache[cacheKey(target, src)] = out;
          dirty += 1;
          resolved[j] = out;
        }
        saveCache();
      } else {
        // Fallback: JSON batch in one Python process
        try {
          const slice = pack.map((j) => jobs[j].core);
          const translated = translateViaBingBatch(slice, langCode);
          for (let k = 0; k < pack.length; k += 1) {
            const j = pack[k];
            const src = slice[k];
            const out = translated[k] || src;
            cache[cacheKey(target, src)] = out;
            dirty += 1;
            resolved[j] = out;
          }
          saveCache();
        } catch (err) {
          console.warn("bing batch fail:", langCode, String(err.message || err).slice(0, 80));
          for (const j of pack) {
            resolved[j] = await translateText(jobs[j].core, langCode);
          }
        }
      }
      await sleep(150);
    }
  }

  for (let j = 0; j < jobs.length; j += 1) {
    const { index, leading, trailing } = jobs[j];
    parts[index] = leading + (resolved[j] || jobs[j].core) + trailing;
  }
  return parts.join("");
}

export function flushTranslateCache() {
  saveCache(true);
}
