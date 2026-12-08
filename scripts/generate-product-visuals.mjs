#!/usr/bin/env node
/** SVG fallbacks when product photos are not used (see prepare-product-photos.py). */
import fs from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "assets/product-visuals");
fs.mkdirSync(OUT, { recursive: true });

const palette = {
  bg: "#0a1628",
  panel: "#1e293b",
  accent: "#0d9488",
  accent2: "#38bdf8",
  line: "#64748b",
  text: "#e2e8f0",
  muted: "#94a3b8"
};

function svgWrap(body, w = 800, h = 500) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${palette.bg}"/>
      <stop offset="100%" stop-color="#134e4a"/>
    </linearGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${palette.accent2}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${palette.accent}" stop-opacity="0.08"/>
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" fill="url(#bg)"/>
  ${body}
</svg>`;
}

function enclosedPrinter(label, scale = 1) {
  const cx = 400;
  const bw = 220 * scale;
  const bh = 320 * scale;
  const x = cx - bw / 2;
  const y = 90;
  return `
  <rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="12" fill="${palette.panel}" stroke="${palette.line}" stroke-width="2"/>
  <rect x="${x + 24}" y="${y + 40}" width="${bw - 48}" height="${bh - 100}" rx="6" fill="url(#glass)" stroke="${palette.accent}" stroke-width="2"/>
  <rect x="${x + bw - 36}" y="${y + 60}" width="8" height="${bh - 120}" rx="4" fill="${palette.accent}"/>
  <rect x="${x + 20}" y="${y + 12}" width="${bw - 40}" height="22" rx="4" fill="#0f172a" stroke="${palette.line}"/>
  <circle cx="${x + bw / 2}" cy="${y + bh + 28}" r="14" fill="none" stroke="${palette.muted}" stroke-width="3"/>
  <text x="${cx}" y="48" text-anchor="middle" fill="${palette.text}" font-family="system-ui,sans-serif" font-size="18" font-weight="600">${label}</text>
  <text x="${cx}" y="460" text-anchor="middle" fill="${palette.muted}" font-family="system-ui,sans-serif" font-size="13">Illustration — specifications on page</text>`;
}

function gantry() {
  return `
  <rect x="80" y="280" width="640" height="24" fill="${palette.panel}" stroke="${palette.line}"/>
  <rect x="120" y="120" width="560" height="28" fill="${palette.panel}" stroke="${palette.accent}" stroke-width="2"/>
  <rect x="360" y="148" width="80" height="132" fill="${palette.accent}" fill-opacity="0.25" stroke="${palette.accent}"/>
  <line x1="120" y1="134" x2="680" y2="134" stroke="${palette.accent2}" stroke-width="3"/>
  <text x="400" y="56" text-anchor="middle" fill="${palette.text}" font-family="system-ui,sans-serif" font-size="20" font-weight="600">LSAM gantry platform</text>`;
}

function robotCell() {
  return `
  <circle cx="280" cy="200" r="36" fill="${palette.panel}" stroke="${palette.accent}"/>
  <rect x="260" y="200" width="120" height="16" fill="${palette.line}" transform="rotate(35 320 208)"/>
  <rect x="380" y="260" width="200" height="80" rx="8" fill="${palette.panel}" stroke="${palette.line}"/>
  <path d="M520 180 L580 120 L620 200 Z" fill="none" stroke="${palette.accent2}" stroke-width="2"/>
  <text x="400" y="56" text-anchor="middle" fill="${palette.text}" font-family="system-ui,sans-serif" font-size="20" font-weight="600">Robot additive cell</text>`;
}

function pelletHead() {
  return `
  <rect x="340" y="100" width="120" height="280" rx="20" fill="${palette.panel}" stroke="${palette.line}" stroke-width="2"/>
  <rect x="365" y="130" width="70" height="180" rx="8" fill="${palette.bg}" stroke="${palette.accent}"/>
  <ellipse cx="400" cy="360" rx="28" ry="12" fill="${palette.accent}"/>
  <text x="400" y="56" text-anchor="middle" fill="${palette.text}" font-family="system-ui,sans-serif" font-size="20" font-weight="600">Pellet print head</text>`;
}

function extrusionLine() {
  return `
  <rect x="60" y="220" width="680" height="100" rx="8" fill="${palette.panel}" stroke="${palette.line}"/>
  <rect x="80" y="240" width="100" height="60" rx="6" fill="${palette.bg}" stroke="${palette.accent}"/>
  <rect x="200" y="250" width="400" height="40" rx="4" fill="${palette.bg}" stroke="${palette.accent2}"/>
  <circle cx="640" cy="270" r="36" fill="none" stroke="${palette.accent}" stroke-width="4"/>
  <text x="400" y="56" text-anchor="middle" fill="${palette.text}" font-family="system-ui,sans-serif" font-size="20" font-weight="600">Filament extrusion line</text>`;
}

function materials(type) {
  const label = type === "filament" ? "Engineering filament" : "Industrial pellets";
  return `
  ${type === "filament"
    ? `<circle cx="320" cy="260" r="50" fill="none" stroke="${palette.accent}" stroke-width="8"/><circle cx="420" cy="260" r="50" fill="none" stroke="${palette.accent2}" stroke-width="8"/>`
    : `<circle cx="300" cy="270" r="8" fill="${palette.accent}"/><circle cx="330" cy="250" r="8" fill="${palette.accent2}"/><circle cx="360" cy="280" r="8" fill="${palette.text}"/><circle cx="390" cy="255" r="8" fill="${palette.accent}"/><circle cx="420" cy="275" r="8" fill="${palette.accent2}"/>`}
  <text x="400" y="56" text-anchor="middle" fill="${palette.text}" font-family="system-ui,sans-serif" font-size="20" font-weight="600">${label}</text>`;
}

function heroAdditive() {
  return `
  <rect x="100" y="140" width="90" height="200" rx="8" fill="${palette.panel}" stroke="${palette.line}"/>
  <rect x="210" y="120" width="110" height="230" rx="8" fill="${palette.panel}" stroke="${palette.accent}"/>
  <rect x="340" y="100" width="130" height="260" rx="8" fill="${palette.panel}" stroke="${palette.accent2}"/>
  <rect x="490" y="130" width="150" height="220" rx="8" fill="${palette.panel}" stroke="${palette.line}"/>
  <text x="400" y="52" text-anchor="middle" fill="${palette.text}" font-family="system-ui,sans-serif" font-size="22" font-weight="700">FDM · FGF · LSAM</text>
  <text x="400" y="420" text-anchor="middle" fill="${palette.muted}" font-family="system-ui,sans-serif" font-size="14">Industrial additive manufacturing</text>`;
}

/** Homepage hero — abstract site banner, not brochure product lineup. */
function homeBanner() {
  return `
  <defs>
    <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${palette.accent}" stop-opacity="0"/>
      <stop offset="50%" stop-color="${palette.accent2}" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="${palette.accent}" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.65" cy="0.45" r="0.45">
      <stop offset="0%" stop-color="${palette.accent2}" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="${palette.bg}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="960" height="540" fill="url(#glow)"/>
  <path d="M0 380 L960 320" stroke="${palette.line}" stroke-opacity="0.35" stroke-width="2"/>
  <path d="M80 380 L880 380 L920 540 L40 540 Z" fill="${palette.panel}" fill-opacity="0.85"/>
  <path d="M120 340 L840 300" stroke="url(#beam)" stroke-width="4"/>
  <path d="M200 280 L760 250" stroke="${palette.accent}" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="8 10"/>
  <g opacity="0.9">
    <rect x="140" y="200" width="48" height="140" rx="6" fill="${palette.panel}" stroke="${palette.accent}" stroke-width="1.5"/>
    <rect x="210" y="170" width="56" height="170" rx="6" fill="${palette.panel}" stroke="${palette.accent2}" stroke-width="1.5"/>
    <rect x="290" y="150" width="64" height="190" rx="6" fill="${palette.panel}" stroke="${palette.line}"/>
    <rect x="380" y="130" width="72" height="210" rx="6" fill="${palette.panel}" stroke="${palette.accent}" stroke-width="1.5"/>
    <rect x="480" y="160" width="80" height="180" rx="6" fill="${palette.panel}" stroke="${palette.accent2}" stroke-width="1.5"/>
  </g>
  <text x="480" y="88" text-anchor="middle" fill="${palette.text}" font-family="system-ui,sans-serif" font-size="28" font-weight="700">Industrial additive manufacturing</text>
  <text x="480" y="118" text-anchor="middle" fill="${palette.muted}" font-family="system-ui,sans-serif" font-size="15">FDM · FGF · LSAM · filament extrusion</text>`;
}

const files = {
  "product-default.svg": svgWrap(enclosedPrinter("Industrial 3D printer", 1)),
  "enclosed-printer-c6.svg": svgWrap(enclosedPrinter("C6 series", 0.85)),
  "enclosed-printer-c9.svg": svgWrap(enclosedPrinter("C9 series", 1)),
  "enclosed-printer-c12.svg": svgWrap(enclosedPrinter("C12 series", 1.15)),
  "enclosed-printer-c16.svg": svgWrap(enclosedPrinter("C16 series", 1.35)),
  "lsam-gantry.svg": svgWrap(gantry()),
  "robot-cell.svg": svgWrap(robotCell()),
  "pellet-head.svg": svgWrap(pelletHead()),
  "extrusion-line.svg": svgWrap(extrusionLine()),
  "material-pellets.svg": svgWrap(materials("pellets")),
  "material-filament.svg": svgWrap(materials("filament")),
  "hero-additive.svg": svgWrap(heroAdditive(), 960, 540),
  "home-banner.svg": svgWrap(homeBanner(), 960, 540),
  "facility-abstract.svg": svgWrap(`
  <rect x="120" y="160" width="560" height="200" rx="12" fill="${palette.panel}" stroke="${palette.line}"/>
  <rect x="160" y="200" width="120" height="80" fill="${palette.accent}" fill-opacity="0.2"/>
  <rect x="300" y="180" width="160" height="100" fill="${palette.accent2}" fill-opacity="0.15"/>
  <text x="400" y="130" text-anchor="middle" fill="${palette.text}" font-size="20" font-weight="600">R&amp;D &amp; manufacturing</text>`, 800, 420),
  "applications-grid.svg": svgWrap(`
  <rect x="80" y="100" width="180" height="120" rx="8" fill="${palette.panel}" stroke="${palette.line}"/>
  <rect x="310" y="100" width="180" height="120" rx="8" fill="${palette.panel}" stroke="${palette.line}"/>
  <rect x="540" y="100" width="180" height="120" rx="8" fill="${palette.panel}" stroke="${palette.line}"/>
  <rect x="195" y="260" width="180" height="120" rx="8" fill="${palette.panel}" stroke="${palette.accent}"/>
  <text x="400" y="56" text-anchor="middle" fill="${palette.text}" font-size="18" font-weight="600">Application areas</text>`, 800, 420),
  "factory-floor.svg": svgWrap(`
  <line x1="60" y1="320" x2="740" y2="320" stroke="${palette.line}" stroke-width="2"/>
  <rect x="100" y="240" width="140" height="80" fill="${palette.panel}" stroke="${palette.accent}"/>
  <rect x="280" y="220" width="180" height="100" fill="${palette.panel}" stroke="${palette.accent2}"/>
  <rect x="500" y="250" width="160" height="70" fill="${palette.panel}" stroke="${palette.line}"/>
  <text x="400" y="56" text-anchor="middle" fill="${palette.text}" font-size="18" font-weight="600">Production floor</text>`, 800, 420)
};

for (const [name, content] of Object.entries(files)) {
  fs.writeFileSync(path.join(OUT, name), content, "utf8");
}
console.log("Wrote", Object.keys(files).length, "SVG visuals to", OUT);
