const seeds = [
  "https://qsfoodmach.com/products",
  "https://qsfoodmach.com/Chicken-Slaughtering-Equipment",
  "https://qsfoodmach.com/Small-Capacity-Standalone-Equipment",
  "https://qsfoodmach.com/Live-Poultry-Conveying-Equipment",
  "https://qsfoodmach.com/Scalding-Plucking-Equipment",
  "https://qsfoodmach.com/Chicken-Feet-By-product-Processing-Equipment",
  "https://qsfoodmach.com/Cleaning-Pre-cooling-Equipment",
  "https://qsfoodmach.com/Cutting-Weighing-Packaging-Equipment",
  "https://qsfoodmach.com/Spare-Parts-Supporting-Equipment",
  "https://qsfoodmach.com/Internal-Organs-By-product-Treatment-Equipment"
];

const allowedHosts = new Set(["qsfoodmach.com", "www.qsfoodmach.com"]);
const visited = new Set();
const queue = [...seeds];
const found = new Set();

function isProductLike(pathname) {
  const p = pathname.toLowerCase();
  if (!p || p === "/" || p.startsWith("/articles")) return false;
  if (p.includes("/upload/") || p.includes("/template/")) return false;
  if (p === "/aboutus" || p === "/products" || p === "/contacts") return false;
  if (p.includes("equipment") || p.includes("machine") || p.includes("dryer") || p.includes("washer") || p.includes("cutter") || p.includes("slaughtering")) return true;
  if (p.includes("_") && p.length > 12) return true;
  return false;
}

for (let i = 0; i < queue.length && visited.size < 120; i += 1) {
  const page = queue[i];
  if (visited.has(page)) continue;
  visited.add(page);
  try {
    const html = await fetch(page, { headers: { "user-agent": "Mozilla/5.0" } }).then((r) => r.text());
    const matches = [...html.matchAll(/href=["']([^"']+)["']/gi)].map((m) => m[1]);
    for (const href of matches) {
      try {
        const u = new URL(href, page);
        if (!allowedHosts.has(u.hostname)) continue;
        const clean = `${u.origin}${u.pathname}`;
        if (isProductLike(u.pathname)) {
          found.add(clean);
          if (!visited.has(clean)) queue.push(clean);
        }
      } catch {
        // ignore invalid URL
      }
    }
  } catch {
    // ignore page fetch failures
  }
}

const out = [...found].sort();
console.log(`count ${out.length}`);
for (const u of out) console.log(u);
