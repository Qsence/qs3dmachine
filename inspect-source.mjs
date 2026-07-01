const html = await fetch("https://qsfoodmach.com/").then((r) => r.text());

const srcCandidates = [...html.matchAll(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi)].map((m) => m[1]);
const dataSrcCandidates = [...html.matchAll(/<img[^>]+data-src=["']([^"']+)["'][^>]*>/gi)].map((m) => m[1]);
const bgCandidates = [...html.matchAll(/(?:url\(|["'])(\/upload\/images\/[^"')]+\.(?:webp|png|jpg|jpeg|svg))/gi)].map((m) => m[1]);
const candidates = [...new Set([...srcCandidates, ...dataSrcCandidates, ...bgCandidates])];
console.log("image_count", candidates.length);
for (const src of candidates) {
  if (/logo|upload|template|base|picture/i.test(src)) {
    console.log(src);
  }
}

const logoBlock = html.match(/<a[^>]*class=["'][^"']*logo[^"']*["'][^>]*>[\s\S]*?<\/a>/i);
if (logoBlock) {
  console.log("\nlogo_block:\n");
  console.log(logoBlock[0]);
}

const logoData = html.match(/<img[^>]+class=["'][^"']*logo[^"']*["'][^>]*>/i);
if (logoData) {
  console.log("\nlogo_img_tag:\n");
  console.log(logoData[0]);
}
