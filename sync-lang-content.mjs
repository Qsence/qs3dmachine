import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseNewsList } from "./homepage-builder.mjs";
import { LANGUAGES } from "./languages.mjs";
import { sourcePageUrl } from "./ui-strings.mjs";
import { parseGalleryPage } from "./fetch-gallery-pages.mjs";

const ROOT = process.cwd();
const headers = { "user-agent": "Mozilla/5.0" };

async function fetchHtml(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
}

async function syncLangContent() {
  fs.mkdirSync(path.join(ROOT, "data"), { recursive: true });

  for (const lang of LANGUAGES) {
    const code = lang.code;
    try {
      const newsRaw = await fetchHtml(sourcePageUrl(code, "news.html"));
      const newsItems = parseNewsList(newsRaw);
      fs.writeFileSync(path.join(ROOT, "data", `news-${code}.json`), JSON.stringify(newsItems, null, 2), "utf8");
      console.log("news", code, newsItems.length);
    } catch (e) {
      console.warn("news fail", code, e.message);
    }

    try {
      const caseRaw = await fetchHtml(sourcePageUrl(code, "case.html"));
      const caseItems = parseGalleryPage(caseRaw);
      fs.writeFileSync(path.join(ROOT, "data", `case-${code}.json`), JSON.stringify(caseItems, null, 2), "utf8");
      if (code === "en") {
        fs.writeFileSync(path.join(ROOT, "data", "case.json"), JSON.stringify(caseItems, null, 2), "utf8");
      }
      console.log("case", code, caseItems.length);
    } catch (e) {
      console.warn("case fail", code, e.message);
    }

    try {
      const workshopsRaw = await fetchHtml(sourcePageUrl(code, "workshops.html"));
      const workshopItems = parseGalleryPage(workshopsRaw);
      fs.writeFileSync(path.join(ROOT, "data", `workshops-${code}.json`), JSON.stringify(workshopItems, null, 2), "utf8");
      if (code === "en") {
        fs.writeFileSync(path.join(ROOT, "data", "workshops.json"), JSON.stringify(workshopItems, null, 2), "utf8");
      }
      console.log("workshops", code, workshopItems.length);
    } catch (e) {
      console.warn("workshops fail", code, e.message);
    }
  }

  console.log("lang content synced for", LANGUAGES.length, "languages");
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  await syncLangContent();
}

export { syncLangContent };
