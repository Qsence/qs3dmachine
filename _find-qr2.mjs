const urls = [
  "https://qsfoodmach.com/",
  "https://qsfoodmach.com/contacts",
  "https://qsfoodmach.com/template/A-70/static/picture/whatsapp-code.webp",
];
for (const url of urls) {
  const h = await fetch(url, { headers: { "user-agent": "Mozilla/5.0" } }).then((r) => r.text());
  const hits = [...h.matchAll(/(?:src|data-original|href)="([^"]*(?:wechat|weixin|zalo|whatsapp|qr|code)[^"]*)"/gi)].map((m) => m[1]);
  console.log("\n", url, hits.length ? hits.join("\n  ") : "no hits");
}
