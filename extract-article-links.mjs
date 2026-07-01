const html = await fetch("https://qsfoodmach.com/articles").then((r) => r.text());
const matches = [...html.matchAll(/href=["'](\/articles\/[^"']+?\.html)["']/gi)].map((m) => m[1]);
const uniq = [...new Set(matches)];
console.log("count", uniq.length);
for (const u of uniq) console.log(u);
