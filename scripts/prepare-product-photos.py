#!/usr/bin/env python3
"""Synthesize product photos from brochure product renders — full frame on studio background."""
from __future__ import annotations

import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / "data" / "product-photo-crops.json"
OUT_DIR = ROOT / "assets" / "product-photos"

TEAL = (13, 148, 136)
BG_TOP = (10, 22, 40)
BG_BOTTOM = (19, 78, 74)


def crop_norm(im: Image.Image, box: list[float]) -> Image.Image:
    x, y, w, h = box
    iw, ih = im.size
    left = int(x * iw)
    top = int(y * ih)
    right = int(min(iw, (x + w) * iw))
    bottom = int(min(ih, (y + h) * ih))
    return im.crop((left, top, right, bottom))


def gradient_bg(size: tuple[int, int]) -> Image.Image:
    w, h = size
    base = Image.new("RGB", size, BG_TOP)
    draw = ImageDraw.Draw(base)
    for y in range(h):
        t = y / max(h - 1, 1)
        r = int(BG_TOP[0] * (1 - t) + BG_BOTTOM[0] * t)
        g = int(BG_TOP[1] * (1 - t) + BG_BOTTOM[1] * t)
        b = int(BG_TOP[2] * (1 - t) + BG_BOTTOM[2] * t)
        draw.line([(0, y), (w, y)], fill=(r, g, b))
    return base


def stylize_subject(im: Image.Image) -> Image.Image:
    im = ImageOps.exif_transpose(im).convert("RGB")
    im = ImageEnhance.Contrast(im).enhance(1.05)
    im = ImageEnhance.Color(im).enhance(1.06)
    im = ImageEnhance.Brightness(im).enhance(1.03)
    overlay = Image.new("RGB", im.size, TEAL)
    im = Image.blend(im, overlay, 0.06)
    return im


def studio_composite(subject: Image.Image, size: tuple[int, int]) -> Image.Image:
    tw, th = size
    canvas = gradient_bg((tw, th))
    subject = stylize_subject(subject)
    max_w, max_h = int(tw * 0.92), int(th * 0.88)
    subject.thumbnail((max_w, max_h), Image.Resampling.LANCZOS)
    sw, sh = subject.size
    x = (tw - sw) // 2
    y = (th - sh) // 2 - int(th * 0.02)
    shadow = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(shadow)
    sdraw.ellipse(
        (x + sw * 0.12, y + sh - 8, x + sw * 0.88, y + sh + 28),
        fill=(0, 0, 0, 70),
    )
    shadow = shadow.filter(ImageFilter.GaussianBlur(radius=12))
    canvas = canvas.convert("RGBA")
    canvas = Image.alpha_composite(canvas, shadow)
    canvas.paste(subject, (x, y))
    floor = Image.new("RGBA", (tw, th), (0, 0, 0, 0))
    fdraw = ImageDraw.Draw(floor)
    fdraw.line([(0, th - 1), (tw, th - 1)], fill=(TEAL[0], TEAL[1], TEAL[2], 40), width=2)
    canvas = Image.alpha_composite(canvas, floor)
    return canvas.convert("RGB")


def main() -> None:
    spec = json.loads(CONFIG.read_text(encoding="utf-8"))
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    written = 0
    for item in spec["outputs"]:
        src = ROOT / item["source"]
        if not src.is_file():
            raise SystemExit(f"Missing source: {src}")
        im = Image.open(src)
        cropped = crop_norm(im, item["crop"])
        out_size = tuple(item.get("size", [900, 630]))
        final = studio_composite(cropped, out_size)
        out = OUT_DIR / item["file"]
        final.save(out, "WEBP", quality=90, method=6)
        written += 1
        print("Wrote", out.relative_to(ROOT))
    print(f"Synthesized {written} product photos in {OUT_DIR.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
