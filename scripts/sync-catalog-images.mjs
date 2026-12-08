#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { applyProductImages } from "../product-images.mjs";

const ROOT = process.cwd();
const catalogPath = path.join(ROOT, "data/industrial-3d-catalog.json");
const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
applyProductImages(catalog);
fs.writeFileSync(catalogPath, JSON.stringify(catalog, null, 2) + "\n", "utf8");
console.log("Updated product images in catalog (", catalog.products.length, "products)");
