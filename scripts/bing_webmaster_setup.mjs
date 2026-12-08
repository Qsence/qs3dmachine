#!/usr/bin/env node
/**
 * Bing Webmaster: add site, deploy verification, verify, submit sitemap.
 * Usage:
 *   node scripts/bing_webmaster_setup.mjs --api-key KEY --auto
 *   node scripts/bing_webmaster_setup.mjs --token MSVALIDATE --deploy
 *   node scripts/bing_webmaster_setup.mjs --xml-file BingSiteAuth.xml --deploy
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const ENV_PATH = path.join(ROOT, "config", "bing-webmaster.env");
const SITE_URL = "https://qsfoodmach.com";
const SITEMAP_URL = `${SITE_URL}/sitemap.xml`;
const API_BASE = "https://ssl.bing.com/webmaster/api.svc/json";

function loadEnv() {
  const out = { SITE_URL };
  if (!fs.existsSync(ENV_PATH)) return out;
  for (const line of fs.readFileSync(ENV_PATH, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const [k, ...rest] = trimmed.split("=");
    out[k.trim()] = rest.join("=").trim();
  }
  return out;
}

function parseArgs() {
  const args = process.argv.slice(2);
  const get = (name) => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : "";
  };
  return {
    apiKey: get("--api-key"),
    token: get("--token"),
    xmlFile: get("--xml-file"),
    auto: args.includes("--auto"),
    deploy: args.includes("--deploy"),
    checkLive: args.includes("--check-live"),
  };
}

async function bingApi(method, apiKey, body = null) {
  const url = `${API_BASE}/${method}?apikey=${encodeURIComponent(apiKey)}`;
  const init = {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json; charset=utf-8" },
  };
  if (body) init.body = JSON.stringify(body);
  const res = await fetch(url, init);
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} HTTP ${res.status}: ${text.slice(0, 300)}`);
  if (!text.trim()) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function authXmlFromCode(code) {
  return `<?xml version="1.0"?>\n<users>\n\t<user>${code}</user>\n</users>\n`;
}

function writeAuthXml(content) {
  const target = path.join(ROOT, "BingSiteAuth.xml");
  fs.writeFileSync(target, content.endsWith("\n") ? content : `${content}\n`, "utf8");
  console.log("wrote BingSiteAuth.xml");
}

function applyMetaToken(token) {
  const seoPath = path.join(ROOT, "seo.mjs");
  let src = fs.readFileSync(seoPath, "utf8");
  const marker = "export function verificationHeadHtml()";
  const block = `export function verificationHeadHtml() {
  const tags = [];
  const bing = process.env.BING_MSVALIDATE || ${JSON.stringify(token)};
  if (bing) tags.push(\`  <meta name="msvalidate.01" content="\${bing}" />\`);
  return tags.length ? tags.join("\\n") + "\\n" : "";
}
`;
  if (src.includes(marker)) {
    src = src.replace(/export function verificationHeadHtml\(\) \{[\s\S]*?\n\}\n/, block);
  } else {
    src = src.replace(
      "export function faviconHeadHtml()",
      `${block}\nexport function faviconHeadHtml()`
    );
  }
  fs.writeFileSync(seoPath, src, "utf8");

  const layoutPath = path.join(ROOT, "layout.mjs");
  let layout = fs.readFileSync(layoutPath, "utf8");
  if (!layout.includes("verificationHeadHtml")) {
    layout = layout.replace(
      'import { faviconHeadHtml, seoHeadHtml, jsonLdArticle, jsonLdProduct } from "./seo.mjs";',
      'import { faviconHeadHtml, seoHeadHtml, verificationHeadHtml, jsonLdArticle, jsonLdProduct } from "./seo.mjs";'
    );
    layout = layout.replace(
      "${faviconHeadHtml()}",
      "${verificationHeadHtml()}${faviconHeadHtml()}"
    );
    fs.writeFileSync(layoutPath, layout, "utf8");
  }

  const envExample = path.join(ROOT, "config", "bing-webmaster.env.example");
  if (fs.existsSync(ENV_PATH)) {
    let env = fs.readFileSync(ENV_PATH, "utf8");
    if (/^BING_MSVALIDATE=/m.test(env)) {
      env = env.replace(/^BING_MSVALIDATE=.*/m, `BING_MSVALIDATE=${token}`);
    } else {
      env += `\nBING_MSVALIDATE=${token}\n`;
    }
    fs.writeFileSync(ENV_PATH, env, "utf8");
  }
  console.log(`seo.mjs: msvalidate.01 configured (${token.slice(0, 8)}…)`);
}

function deploy() {
  console.log("\n==> npx vercel --prod --yes");
  const r = spawnSync("npx", ["vercel", "--prod", "--yes"], { cwd: ROOT, stdio: "inherit", shell: true });
  if (r.status !== 0) throw new Error("vercel deploy failed");
}

async function checkLiveXml() {
  const res = await fetch(`${SITE_URL}/BingSiteAuth.xml`, { headers: { "User-Agent": "QSfoodmachBingVerify/1.0" } });
  const body = await res.text();
  console.log(`live BingSiteAuth.xml: HTTP ${res.status}, ${body.trim().slice(0, 80)}`);
  return res.ok && body.includes("<user>");
}

async function runAuto(apiKey) {
  console.log("Adding site to Bing Webmaster…");
  await bingApi("AddSite", apiKey, { siteUrl: SITE_URL });

  const sites = await bingApi("GetUserSites", apiKey);
  const list = sites?.d || sites || [];
  const site = list.find((s) => (s.Url || s.url || "").replace(/\/$/, "") === SITE_URL);
  if (!site) throw new Error(`Site not found after AddSite: ${SITE_URL}`);

  if (site.IsVerified || site.isVerified) {
    console.log("Site already verified in Bing Webmaster.");
    return true;
  }

  const code = site.AuthenticationCode || site.authenticationCode;
  if (!code) throw new Error("No AuthenticationCode from GetUserSites");
  console.log(`Authentication code: ${code.slice(0, 8)}…`);

  writeAuthXml(authXmlFromCode(code));
  deploy();

  await new Promise((r) => setTimeout(r, 8000));
  if (!(await checkLiveXml())) throw new Error("BingSiteAuth.xml not reachable after deploy");

  console.log("Calling VerifySite…");
  const verified = await bingApi("VerifySite", apiKey, { siteUrl: SITE_URL });
  const ok = verified?.d === true || verified === true;
  console.log(`VerifySite: ${ok ? "OK" : JSON.stringify(verified)}`);
  if (!ok) throw new Error("VerifySite returned false");

  try {
    await bingApi("SubmitFeed", apiKey, { siteUrl: SITE_URL, feedUrl: SITEMAP_URL });
    console.log(`Submitted sitemap: ${SITEMAP_URL}`);
  } catch (e) {
    console.warn("SubmitFeed:", e.message);
  }
  return true;
}

async function main() {
  const args = parseArgs();
  const cfg = loadEnv();
  const apiKey = (args.apiKey || cfg.BING_API_KEY || "").trim();
  const token = (args.token || cfg.BING_MSVALIDATE || "").trim();
  const xml = (cfg.BING_SITE_AUTH_XML || "").trim();

  if (args.xmlFile) {
    const content = fs.readFileSync(path.resolve(args.xmlFile), "utf8");
    writeAuthXml(content);
    if (args.deploy) deploy();
    return;
  }

  if (token) {
    applyMetaToken(token);
    if (args.deploy) {
      spawnSync("node", ["build-homepage.mjs"], { cwd: ROOT, stdio: "inherit", shell: true });
      deploy();
    }
    console.log("\nNext: Bing Webmaster → Verify (meta tag method)");
    return;
  }

  if (xml) {
    writeAuthXml(xml);
    if (args.deploy) deploy();
    console.log("\nNext: Bing Webmaster → Verify (XML method)");
    return;
  }

  if ((args.auto || args.deploy) && apiKey) {
    await runAuto(apiKey);
    console.log("\nBing Webmaster verification complete for qsfoodmach.com");
    return;
  }

  console.log("Bing Webmaster setup for qsfoodmach.com\n");
  console.log("Option A (fastest): Bing Webmaster → Import from Google Search Console");
  console.log("Option B (API auto):  copy config/bing-webmaster.env.example → bing-webmaster.env");
  console.log("                      set BING_API_KEY, then:");
  console.log("  node scripts/bing_webmaster_setup.mjs --auto --deploy");
  console.log("Option C (manual):    add site in Bing → download BingSiteAuth.xml →");
  console.log("  node scripts/bing_webmaster_setup.mjs --xml-file BingSiteAuth.xml --deploy");
  process.exit(1);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
