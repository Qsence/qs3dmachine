#!/usr/bin/env node
/**
 * Article hero images for auto-generated posts.
 * Style matches legacy ChatGPT editorial covers (photorealistic factory/food scenes).
 * Uses OpenAI Images API when OPENAI_API_KEY is set; otherwise legacy editorial pool.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const STYLE_PATH = path.join(ROOT, "data", "article-image-style.json");
const GENERATED_DIR = path.join(ROOT, "assets", "articles", "generated");
const ENV_PATH = path.join(ROOT, "config", "chat.env");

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
  if (k.includes("dry") || k.includes("dehydrat")) return "Dryer";
  if (k.includes("vegetable") || k.includes("cutter") || k.includes("slicer") || k.includes("dicer")) {
    return k.includes("wash") ? "Cleaning-machine" : "Vegetable-slicer";
  }
  if (k.includes("meat")) return "Meat-cutter";
  if (k.includes("poultry") || k.includes("chicken") || k.includes("slaughter") || k.includes("broiler")) {
    return "Slaughtering-equipment";
  }
  if (k.includes("stir") || k.includes("wok")) return "Stir-fry-machine";
  if (k.includes("wash")) return "Cleaning-machine";
  return "Dryer";
}

export function buildImagePrompt({ keyword, title, category }) {
  const style = loadStyle();
  const cat = category || pickCategory(keyword);
  const scene = style.categoryScenes[cat] || style.categoryScenes.Dryer;
  const topic = title || keyword || "commercial food processing equipment";
  return `${scene} Topic context: ${topic}. ${style.styleGuide}`;
}

/** @returns {string} site path like /assets/... */
export function articleImagePath(relativePath) {
  const p = relativePath.startsWith("/") ? relativePath : `/${relativePath}`;
  if (p.startsWith("/assets/")) return p;
  return `/assets/source-images/qsfoodmach_com${p}`;
}

function pickLegacyEditorialImage({ keyword, slug }) {
  const style = loadStyle();
  const cat = pickCategory(keyword);
  let pool = [...(style.legacyArticleCovers || [])];
  if (cat !== "Dryer" && style.genericFactoryScenes?.length) {
    pool = [...style.genericFactoryScenes, ...pool];
  }
  const rel = pool[hash(slug || keyword) % pool.length];
  return articleImagePath(rel);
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
export async function generateArticleImage({ keyword, slug, title }) {
  const existing = generatedImagePaths(slug);
  if (existing) return existing;

  const prompt = buildImagePrompt({ keyword, title, category: pickCategory(keyword) });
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

  const fallback = pickLegacyEditorialImage({ keyword, slug });
  console.log("Using legacy editorial cover (set OPENAI_API_KEY for new AI images):", fallback);
  return fallback;
}

/** Sync helper — legacy editorial pool only (for restore scripts without API calls). */
export function pickArticleImage({ keyword, slug }) {
  const existing = generatedImagePaths(slug);
  if (existing) return existing;
  return pickLegacyEditorialImage({ keyword, slug });
}

export function isGeneratedArticle(filename) {
  return /-buyer-guide-\d{8}\.html$/i.test(filename || "");
}
