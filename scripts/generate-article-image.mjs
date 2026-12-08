#!/usr/bin/env node
/**
 * Article hero images for auto-generated posts.
 * Photorealistic industrial 3D / additive manufacturing covers.
 * Uses OpenAI Images API when OPENAI_API_KEY is set; otherwise unique
 * topic-seeded synthesis (never catalog product photos).
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const STYLE_PATH = path.join(ROOT, "data", "article-image-style.json");
const GENERATED_DIR = path.join(ROOT, "assets", "articles", "generated");
const ENV_PATH = path.join(ROOT, "config", "chat.env");
const ARTICLES_INDEX = path.join(ROOT, "articles", "index.json");
const PY = process.env.PYTHON || "python";

loadEnvFile();

function loadEnvFile() {
  if (!fs.existsSync(ENV_PATH)) return;
  for (const line of fs.readFileSync(ENV_PATH, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

function loadStyle() {
  return JSON.parse(fs.readFileSync(STYLE_PATH, "utf8"));
}

function hash(s) {
  let h = 0;
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function pickCategory(keyword) {
  const k = (keyword || "").toLowerCase();
  if (/(fgf|pellet|granule)/.test(k)) return "FGF";
  if (/(filament|extrusion|extruder|kbl|spool)/.test(k)) return "Filament";
  if (/(lsam|gantry|meter-scale|large-format)/.test(k)) return "LSAM";
  if (/(furniture|chair|seating|interior)/.test(k)) return "Furniture";
  if (/(medical|anatomical|surgical|dental|clinic)/.test(k)) return "Medical";
  if (/(sculpture|art|cultural|monument|maquette)/.test(k)) return "Sculpture";
  if (/(fdm|enclosed)/.test(k)) return "FDM";
  return "FDM";
}

export function buildImagePrompt({ keyword, title, category }) {
  const style = loadStyle();
  const cat = category || pickCategory(keyword);
  const scene = style.categoryScenes[cat] || style.categoryScenes.FDM;
  const topic = title || keyword || "industrial 3D printing equipment";
  return `${scene} Topic context: ${topic}. ${style.styleGuide}`;
}

/** @returns {string} site path like /assets/... */
export function articleImagePath(relativePath) {
  const p = relativePath.startsWith("/") ? relativePath : `/${relativePath}`;
  if (p.startsWith("/assets/")) return p;
  return `/assets/source-images/qsfoodmach_com${p}`;
}

function collectUsedArticleImages(excludeSlug = "") {
  const used = new Set();
  const excludeFile = excludeSlug ? `${excludeSlug}.html` : "";

  if (fs.existsSync(ARTICLES_INDEX)) {
    for (const item of JSON.parse(fs.readFileSync(ARTICLES_INDEX, "utf8"))) {
      if (excludeFile && item.filename === excludeFile) continue;
      if (item.img) used.add(item.img);
    }
  }

  const articlesDir = path.join(ROOT, "articles");
  if (fs.existsSync(articlesDir)) {
    for (const name of fs.readdirSync(articlesDir)) {
      if (!name.endsWith(".html") || name === excludeFile) continue;
      const html = fs.readFileSync(path.join(articlesDir, name), "utf8");
      const m = html.match(/article-hero-image[\s\S]*?src="([^"]+)"/);
      if (m) used.add(m[1]);
    }
  }
  return used;
}

function pickLegacyEditorialImage({ keyword, slug, used = new Set() }) {
  const style = loadStyle();
  const cat = pickCategory(keyword);
  let pool = [...(style.legacyArticleCovers || [])];
  if (cat !== "Dryer" && style.genericFactoryScenes?.length) {
    pool = [...style.genericFactoryScenes, ...pool];
  }
  const candidates = pool.map((rel) => articleImagePath(rel));
  const unused = candidates.filter((p) => !used.has(p));
  if (unused.length) {
    return unused[hash(slug || keyword) % unused.length];
  }
  return candidates[hash(slug || keyword) % candidates.length];
}

async function generateCompositeHero({ keyword, slug, force = false }) {
  const script = path.join(ROOT, "scripts", "generate-article-hero.py");
  const args = [
    script,
    "--slug",
    slug,
    "--keyword",
    keyword || "",
  ];
  if (force) args.push("--force");
  const r = spawnSync(PY, args, { cwd: ROOT, encoding: "utf8" });
  const out = (r.stdout || "").trim().split("\n").pop();
  if (r.status === 0 && out?.startsWith("/assets/")) {
    console.log("Generated unique cropped cover:", out);
    return out;
  }
  console.warn("Composite hero generation failed:", r.stderr?.slice(0, 300) || r.status);
  return null;
}

function generatedImagePaths(slug) {
  const base = `/assets/articles/generated/${slug}`;
  for (const ext of [".webp", ".png", ".jpg"]) {
    const rel = `${base}${ext}`;
    if (fs.existsSync(path.join(ROOT, rel.replace(/^\//, "")))) return rel;
  }
  return null;
}

async function generateWithOpenAI(prompt) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.OPENAI_IMAGE_MODEL || "dall-e-3";
  const body =
    model.startsWith("dall-e")
      ? {
          model,
          prompt,
          n: 1,
          size: "1792x1024",
          response_format: "b64_json",
          quality: "standard",
        }
      : {
          model,
          prompt,
          n: 1,
          size: "1536x1024",
          quality: "medium",
          output_format: "webp",
        };
  const res = await fetch("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.text();
    console.warn("OpenAI image generation failed:", res.status, err.slice(0, 300));
    return null;
  }

  const data = await res.json();
  const item = data.data?.[0];
  if (!item) return null;

  if (item.b64_json) {
    return Buffer.from(item.b64_json, "base64");
  }
  if (item.url) {
    const imgRes = await fetch(item.url);
    if (!imgRes.ok) return null;
    return Buffer.from(await imgRes.arrayBuffer());
  }
  return null;
}

/**
 * Generate or resolve hero image for a new auto-generated article.
 * @returns {Promise<string>} public site path
 */
export async function generateArticleImage({ keyword, slug, title, force = false }) {
  if (!force) {
    const existing = generatedImagePaths(slug);
    if (existing) return existing;
  }

  const used = collectUsedArticleImages(force ? slug : "");
  const prompt = buildImagePrompt({ keyword, title, category: pickCategory(keyword) });
  const model = process.env.OPENAI_IMAGE_MODEL || "dall-e-3";
  const buf = await generateWithOpenAI(prompt);

  if (buf) {
    fs.mkdirSync(GENERATED_DIR, { recursive: true });
    const ext = model.startsWith("dall-e") ? ".png" : ".webp";
    const outRel = `/assets/articles/generated/${slug}${ext}`;
    const outAbs = path.join(ROOT, outRel.replace(/^\//, ""));
    fs.writeFileSync(outAbs, buf);
    console.log("Generated ChatGPT-style cover:", outRel);
    return outRel;
  }

  // Unique topic-based synthesis — never fall back to product catalog photos.
  const composite = await generateCompositeHero({ keyword, slug, force: true });
  if (composite) return composite;

  throw new Error(
    `Failed to generate article cover for slug=${slug}. Set OPENAI_API_KEY or fix generate-article-hero.py.`
  );
}

/** Sync helper — legacy editorial pool only (for restore scripts without API calls). */
export function pickArticleImage({ keyword, slug }) {
  const existing = generatedImagePaths(slug);
  if (existing) return existing;
  const used = collectUsedArticleImages(slug);
  const legacy = pickLegacyEditorialImage({ keyword, slug, used });
  if (!used.has(legacy)) return legacy;
  const composite = spawnSync(
    PY,
    [path.join(ROOT, "scripts", "generate-article-hero.py"), "--slug", slug, "--keyword", keyword || "", "--force"],
    { cwd: ROOT, encoding: "utf8" }
  );
  const out = (composite.stdout || "").trim().split("\n").pop();
  if (composite.status === 0 && out?.startsWith("/assets/")) return out;
  return legacy;
}

export function isGeneratedArticle(filename) {
  return /-buyer-guide-\d{8}\.html$/i.test(filename || "");
}
