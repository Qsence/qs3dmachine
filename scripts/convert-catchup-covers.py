from PIL import Image, ImageEnhance, ImageOps
from pathlib import Path

src_root = Path(r"C:\Users\Administrator\.cursor\projects\d-QSfoodmach\assets")
out_dir = Path(r"D:\QSfoodmach\assets\articles\generated")
pairs = [
    ("shop-floor-jigs-fixtures-fgf-guide-20261112.jpg", "shop-floor-jigs-fixtures-fgf-guide-20261112.webp"),
    ("product-handboard-prototype-industrial-fdm-20261113.jpg", "product-handboard-prototype-industrial-fdm-20261113.webp"),
    ("choose-c6-c9-c12-c16-series-guide-20261114.jpg", "choose-c6-c9-c12-c16-series-guide-20261114.webp"),
    ("hybrid-fdm-fgf-production-cell-20261115.jpg", "hybrid-fdm-fgf-production-cell-20261115.webp"),
]
for src_name, out_name in pairs:
    src = src_root / src_name
    out = out_dir / out_name
    im = Image.open(src).convert("RGB")
    im = ImageOps.autocontrast(im, cutoff=0.5)
    im = ImageEnhance.Brightness(im).enhance(1.05)
    im = ImageEnhance.Contrast(im).enhance(1.08)
    w, h = im.size
    tw, th = 1600, 900
    scale = max(tw / w, th / h)
    im = im.resize((int(w * scale), int(h * scale)), Image.Resampling.LANCZOS)
    nw, nh = im.size
    im = im.crop(((nw - tw) // 2, (nh - th) // 2, (nw - tw) // 2 + tw, (nh - th) // 2 + th))
    im.save(out, "WEBP", quality=85, method=6)
    print(out.name, out.stat().st_size)
