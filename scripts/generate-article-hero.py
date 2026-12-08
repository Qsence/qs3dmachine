#!/usr/bin/env python3
"""
Generate a unique 1600x900 article hero from article topic — NOT catalog product photos.

Strategy:
1) Prefer an existing AI-generated file for the slug (already written by agent/OpenAI).
2) Otherwise synthesize a unique editorial-style cover from varied factory/workshop
   photos + category palette, seeded by the slug so every article looks distinct.
"""
from __future__ import annotations

import argparse
import hashlib
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
GENERATED_DIR = ROOT / "assets" / "articles" / "generated"

W, H = 1600, 900

PALETTES = {
    "FGF": [(13, 33, 55), (30, 136, 229), (226, 232, 240)],
    "FDM": [(15, 23, 42), (14, 116, 144), (241, 245, 249)],
    "LSAM": [(10, 22, 40), (67, 56, 202), (226, 232, 240)],
    "Filament": [(12, 40, 60), (8, 145, 178), (236, 254, 255)],
    "Furniture": [(28, 25, 23), (180, 83, 9), (250, 250, 249)],
    "Medical": [(15, 23, 42), (13, 148, 136), (240, 253, 250)],
    "Sculpture": [(24, 24, 27), (113, 113, 122), (250, 250, 250)],
    "Robot": [(12, 28, 48), (2, 132, 199), (224, 242, 254)],
    "Chamber": [(30, 20, 15), (234, 88, 12), (255, 247, 237)],
}


def pick_category(keyword: str) -> str:
    k = (keyword or "").lower()
    if any(x in k for x in ("robot", "tcp", "flange", "six-axis")):
        return "Robot"
    if any(x in k for x in ("chamber", "thermal", "heat zone", "warp")):
        return "Chamber"
    if any(x in k for x in ("fgf", "pellet", "granule")):
        return "FGF"
    if any(x in k for x in ("filament", "extrusion", "extruder", "kbl", "spool", "screw", "barrel")):
        return "Filament"
    if any(x in k for x in ("lsam", "gantry", "meter-scale", "large-format")):
        return "LSAM"
    if any(x in k for x in ("furniture", "chair", "seating", "interior")):
        return "Furniture"
    if any(x in k for x in ("medical", "anatomical", "surgical", "dental", "clinic")):
        return "Medical"
    if any(x in k for x in ("sculpture", "art", "cultural", "monument", "maquette")):
        return "Sculpture"
    if any(x in k for x in ("fdm", "enclosed", "filament printer")):
        return "FDM"
    return "FDM"


def seed_rng(slug: str) -> random.Random:
    return random.Random(int(hashlib.md5(slug.encode()).hexdigest()[:8], 16))


def photo_pool() -> list[Path]:
    roots = [
        ROOT / "assets" / "about",
        ROOT / "assets" / "ai-generated",
        ROOT / "assets" / "articles" / "generated",
    ]
    files: list[Path] = []
    for r in roots:
        if not r.is_dir():
            continue
        for p in r.rglob("*"):
            if p.suffix.lower() in {".webp", ".jpg", ".jpeg", ".png"} and p.is_file():
                # Avoid recycling the same tiny synthetic covers as sources when possible
                if "articles" in p.parts and "generated" in p.parts and p.stat().st_size < 60000:
                    continue
                files.append(p)
    return files


def motif(draw: ImageDraw.ImageDraw, rng: random.Random, cat: str, c1: tuple, c2: tuple) -> None:
    """Category-specific geometric motif so covers diverge even with similar photos."""
    if cat == "Filament":
        for i in range(7):
            y = 180 + i * 90 + rng.randint(-20, 20)
            draw.arc([120, y - 40, 1480, y + 40], 0, 180, fill=c1 + (70,), width=6)
        draw.ellipse([1180, 320, 1420, 560], outline=c1 + (110,), width=8)
    elif cat == "Robot":
        # Arm-like polyline
        pts = [(180, 700)]
        x, y = 180, 700
        for _ in range(5):
            x += rng.randint(160, 260)
            y += rng.randint(-180, 80)
            pts.append((x, y))
        draw.line(pts, fill=c1 + (120,), width=14)
        ex, ey = pts[-1]
        draw.ellipse([ex - 36, ey - 36, ex + 36, ey + 36], fill=c2 + (50,), outline=c1 + (140,), width=4)
    elif cat == "Chamber":
        draw.rectangle([420, 140, 1180, 760], outline=c1 + (130,), width=10)
        draw.rectangle([460, 180, 1140, 720], fill=c1 + (28,))
        for i in range(5):
            yy = 220 + i * 90
            draw.line([(500, yy), (1100, yy)], fill=c1 + (50,), width=3)
    elif cat == "LSAM":
        draw.rectangle([200, 200, 1400, 280], fill=c1 + (60,))
        for x in range(260, 1400, 160):
            draw.line([(x, 280), (x, 720)], fill=c1 + (70,), width=5)
    else:
        cx, cy = W * 0.62 + rng.randint(-100, 100), H * 0.48 + rng.randint(-50, 50)
        scale = rng.uniform(0.8, 1.2)
        pts = []
        for a in range(6):
            ang = math.radians(a * 60 + rng.randint(-6, 6))
            pts.append((cx + math.cos(ang) * 200 * scale, cy + math.sin(ang) * 200 * scale))
        draw.polygon(pts, fill=c2 + (30,), outline=c1 + (90,))


def synth_cover(slug: str, keyword: str) -> Image.Image:
    rng = seed_rng(slug + "|v2")
    cat = pick_category(keyword)
    c0, c1, c2 = PALETTES.get(cat, PALETTES["FDM"])

    img = Image.new("RGB", (W, H), c0)
    draw = ImageDraw.Draw(img, "RGBA")

    # Directional wash — angle varies by slug
    step = rng.choice([14, 18, 22, 28])
    for i in range(0, W + H, step):
        t = i / (W + H)
        col = tuple(int(c0[j] * (1 - t) + c1[j] * t) for j in range(3)) + (36,)
        if rng.random() < 0.5:
            draw.line([(i, 0), (i - H, H)], fill=col, width=12)
        else:
            draw.line([(0, i), (W, i - W)], fill=col, width=12)

    for _ in range(rng.randint(3, 7)):
        r = rng.randint(100, 320)
        x = rng.randint(-120, W)
        y = rng.randint(-100, H)
        draw.ellipse([x, y, x + r, y + r], fill=c1 + (22,))

    motif(draw, rng, cat, c1, c2)

    pool = photo_pool()
    if pool:
        # Pick a photo by slug hash so different articles get different bases
        base_path = pool[int(hashlib.md5((slug + cat).encode()).hexdigest(), 16) % len(pool)]
        try:
            base = Image.open(base_path).convert("RGB")
            bw, bh = base.size
            # Unique crop window per slug
            zoom = rng.uniform(0.55, 0.85)
            crop_w, crop_h = max(200, int(bw * zoom)), max(200, int(bh * zoom))
            left = rng.randint(0, max(0, bw - crop_w))
            top = rng.randint(0, max(0, bh - crop_h))
            crop = base.crop((left, top, left + crop_w, top + crop_h)).resize((W, H), Image.Resampling.LANCZOS)
            if rng.random() < 0.35:
                crop = ImageOps.mirror(crop)
            crop = ImageEnhance.Color(crop).enhance(0.75 + rng.random() * 0.45)
            crop = ImageEnhance.Contrast(crop).enhance(0.95 + rng.random() * 0.35)
            crop = ImageEnhance.Brightness(crop).enhance(0.9 + rng.random() * 0.25)
            img = Image.blend(img, crop, alpha=0.42 + rng.random() * 0.35)
        except OSError:
            pass

    # Soft vignette
    overlay = Image.new("RGB", (W, H), c0)
    img = Image.blend(img, overlay, 0.12)
    img = img.filter(ImageFilter.SMOOTH_MORE)
    return img


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--slug", required=True)
    ap.add_argument("--keyword", default="")
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()

    GENERATED_DIR.mkdir(parents=True, exist_ok=True)
    out = GENERATED_DIR / f"{args.slug}.webp"
    if out.exists() and not args.force:
        print(f"/assets/articles/generated/{args.slug}.webp")
        return

    cover = synth_cover(args.slug, args.keyword)
    cover.save(out, "WEBP", quality=86, method=6)
    print(f"/assets/articles/generated/{args.slug}.webp")


if __name__ == "__main__":
    main()
