#!/usr/bin/env python3
"""Convert AI-generated product JPGs (reference-based) into assets/product-photos/*.webp."""
from __future__ import annotations

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC_DIRS = [
    ROOT / "assets" / "ai-generated",
    Path(r"C:\Users\Administrator\.cursor\projects\d-QSfoodmach\assets"),
]
OUT = ROOT / "assets" / "product-photos"

MAP = {
    "c6-enclosure-gen.jpg": "c6-enclosure.webp",
    "c9-enclosure-gen.jpg": "c9-enclosure.webp",
    "c12-enclosure-gen.jpg": "c12-enclosure.webp",
    "c16-enclosure-gen.jpg": "c16-enclosure.webp",
    "c40-lsam-gen.jpg": "c40-lsam.webp",
    "robot-cell-gen.jpg": "robot-cell.webp",
    "pellet-heads-gen.jpg": "pellet-heads.webp",
    "materials-pellets-gen.jpg": "materials-pellets.webp",
    "materials-filament-gen.jpg": "materials-filament.webp",
    "extrusion-line-gen.jpg": "extrusion-line-overview.webp",
}


def find_src(name: str) -> Path | None:
    for d in SRC_DIRS:
        p = d / name
        if p.is_file():
            return p
    return None


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    n = 0
    for src_name, out_name in MAP.items():
        src = find_src(src_name)
        if not src:
            print("Skip (missing):", src_name)
            continue
        im = Image.open(src).convert("RGB")
        im.save(OUT / out_name, "WEBP", quality=90, method=6)
        print("Imported", out_name, "from", src)
        n += 1
    if not n:
        print("No AI product sources found; keeping existing assets/product-photos if present")
        return
    print("Imported", n, "AI product photos")


if __name__ == "__main__":
    main()
