const html = await fetch("https://qsfoodmach.com/", {
  headers: { "user-agent": "Mozilla/5.0" }
}).then((r) => r.text());

function decode(s) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .trim();
}

// banners
const banners = [];
for (const m of html.matchAll(/<div class="swiper-slide[\s\S]*?<img[^>]+(?:data-src|src)=["']([^"']+)["'][^>]*>[\s\S]*?(?:alt=["']([^"']*)["']|)/gi)) {
  banners.push({ img: m[1], alt: decode(m[2] || "") });
}
if (!banners.length) {
  for (const m of html.matchAll(/<img[^>]+(?:data-src|src)=["'](\/upload\/images[^"']+)["']/gi)) {
    if (banners.length < 4) banners.push({ img: m[1], alt: "" });
  }
}

// product cards in hot product sections
const cards = [];
for (const m of html.matchAll(/<a[^>]+href=["']([^"']+\.html)["'][^>]*>[\s\S]*?<img[^>]+(?:data-src|src)=["']([^"']+)["'][^>]*>[\s\S]*?<h3[^>]*>([\s\S]*?)<\/h3>/gi)) {
  const href = m[1];
  if (href.includes("/articles/") || href.includes("contacts")) continue;
  const title = decode(m[3].replace(/<[^>]+>/g, ""));
  if (!title || title.length < 3) continue;
  cards.push({ href, img: m[2], title });
}

// news
const news = [];
for (const m of html.matchAll(/(\d{1,2}\s+\w{3},\s+\d{4})[\s\S]*?<h3[^>]*>([\s\S]*?)<\/h3>[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>[\s\S]*?href=["'](\/articles\/[^"']+)["']/gi)) {
  news.push({
    date: m[1],
    title: decode(m[2].replace(/<[^>]+>/g, "")),
    excerpt: decode(m[3].replace(/<[^>]+>/g, "")).slice(0, 220),
    href: m[4]
  });
}

import fs from "node:fs";
fs.writeFileSync("data/homepage-parsed.json", JSON.stringify({ banners, cards, news }, null, 2), "utf8");
console.log("banners", banners.length, "cards", cards.length, "news", news.length);
