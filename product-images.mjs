/** Product photos: AI-generated from brochure references (assets/product-photos). Homepage uses separate banner. */

import fs from "node:fs";

import path from "node:path";



const ROOT = process.cwd();



const PHOTO = {

  c6: "/assets/product-photos/c6-enclosure.webp",

  c9: "/assets/product-photos/c9-enclosure.webp",

  c12: "/assets/product-photos/c12-enclosure.webp",

  c16: "/assets/product-photos/c16-enclosure.webp",

  c40: "/assets/product-photos/c40-lsam.webp",

  robot: "/assets/product-photos/robot-cell.webp",

  pellet: "/assets/product-photos/pellet-heads.webp",

  pellets: "/assets/product-photos/materials-pellets.webp",

  filament: "/assets/product-photos/materials-filament.webp",

  extrusion: "/assets/product-photos/extrusion-line-overview.webp"

};



const SVG = {

  default: "/assets/product-visuals/product-default.svg",

  banner: "/assets/product-visuals/home-banner.svg",

  about: "/assets/product-visuals/facility-abstract.svg",

  extrusion: "/assets/product-visuals/extrusion-line.svg",

  pellet: "/assets/product-visuals/pellet-head.svg",

  pellets: "/assets/product-visuals/material-pellets.svg",

  filament: "/assets/product-visuals/material-filament.svg",

  c6: "/assets/product-visuals/enclosed-printer-c6.svg",

  c9: "/assets/product-visuals/enclosed-printer-c9.svg",

  c12: "/assets/product-visuals/enclosed-printer-c12.svg",

  c16: "/assets/product-visuals/enclosed-printer-c16.svg",

  c40: "/assets/product-visuals/lsam-gantry.svg",

  robot: "/assets/product-visuals/robot-cell.svg",

  case: "/assets/product-visuals/applications-grid.svg",

  workshop: "/assets/product-visuals/factory-floor.svg"

};



function photoOrSvg(photoPath, svgPath) {

  const rel = photoPath.replace(/^\//, "");

  if (fs.existsSync(path.join(ROOT, rel))) return photoPath;

  return svgPath;

}



const BANNER = photoOrSvg("/assets/product-visuals/home-banner.jpg", SVG.banner);



export const CATEGORY_VISUALS = {

  hero: BANNER,

  about: SVG.about,

  hubPrinters: BANNER,

  hubExtruder: photoOrSvg(PHOTO.extrusion, SVG.extrusion),

  case: SVG.case,

  workshop: SVG.workshop,

  news: BANNER

};



const BY_ID = {

  "c6-ht": photoOrSvg(PHOTO.c6, SVG.c6),

  "c6-fgf": photoOrSvg(PHOTO.c6, SVG.c6),

  "c6-fgf-med": photoOrSvg(PHOTO.c6, SVG.c6),

  "c6-fdm": photoOrSvg(PHOTO.c6, SVG.c6),

  "c9-ht": photoOrSvg(PHOTO.c9, SVG.c9),

  "c9-fgf": photoOrSvg(PHOTO.c9, SVG.c9),

  "c9-fdm": photoOrSvg(PHOTO.c9, SVG.c9),

  "c12-fgf": photoOrSvg(PHOTO.c12, SVG.c12),

  "c12-fdm": photoOrSvg(PHOTO.c12, SVG.c12),

  "c16-fgf": photoOrSvg(PHOTO.c16, SVG.c16),

  "c40-lsam": photoOrSvg(PHOTO.c40, SVG.c40),

  "robot-series": photoOrSvg(PHOTO.robot, SVG.robot),

  "pellet-print-heads": photoOrSvg(PHOTO.pellet, SVG.pellet),

  "p18-p20": photoOrSvg(PHOTO.pellet, SVG.pellet),

  "p26-p36": photoOrSvg(PHOTO.pellet, SVG.pellet),

  "p45-p55": photoOrSvg(PHOTO.pellet, SVG.pellet),

  "materials-pellets": photoOrSvg(PHOTO.pellets, SVG.pellets),

  "materials-filament": photoOrSvg(PHOTO.filament, SVG.filament),

  "filament-extrusion-line-kbl45-28": photoOrSvg(PHOTO.extrusion, SVG.extrusion)

};



export function productImage(id) {

  return BY_ID[id] || SVG.default;

}



export function applyProductImages(catalog) {

  for (const p of catalog.products) {

    p.image = productImage(p.id);

  }

  return catalog;

}

