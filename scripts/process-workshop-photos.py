"""Light-adjust and export About Us workshop photos to webp/jpg."""
from pathlib import Path
from PIL import Image, ImageEnhance, ImageOps

src_dir = Path(r"C:\Users\Administrator\.cursor\projects\d-QSfoodmach\assets")
out_dir = Path(r"D:\QSfoodmach\assets\about\workshop")
out_dir.mkdir(parents=True, exist_ok=True)

ordered = [
    "0dbf6be3-ddf7-4c12-a708-524dd3d7f9e5",
    "8ed48ac5-e81f-469d-aa41-16c59e3801c4",
    "61de9d7d-206c-446d-98ea-fe4dd61e5b83",
    "306c9ed9-0028-488c-8718-a2b556590d25",
    "f13cbf3f-6ee7-43ac-b46c-2217a5e289e3",
    "664cf5ab-5296-42ae-8824-bfec22c2812a",
    "04f9b6ba-6725-4cfb-a1ac-14d06a0f25c2",
    "76f732ef-173c-4f73-adf7-f12034cd9cd1",
]


def warm(img, amount=0.07):
    r, g, b = img.split()
    r = r.point(lambda x: min(255, int(x * (1 + amount * 0.6))))
    b = b.point(lambda x: max(0, int(x * (1 - amount))))
    return Image.merge("RGB", (r, g, b))


def process(src: Path, dest: Path, max_side=1800):
    im = Image.open(src).convert("RGB")
    im = ImageOps.autocontrast(im, cutoff=1)
    im = ImageEnhance.Brightness(im).enhance(1.12)
    im = ImageEnhance.Contrast(im).enhance(1.14)
    im = ImageEnhance.Color(im).enhance(1.08)
    im = ImageEnhance.Sharpness(im).enhance(1.08)
    im = warm(im, 0.07)
    w, h = im.size
    scale = min(1.0, max_side / max(w, h))
    if scale < 1:
        im = im.resize((int(w * scale), int(h * scale)), Image.Resampling.LANCZOS)
    im.save(dest, "WEBP", quality=82, method=6)
    im.save(dest.with_suffix(".jpg"), "JPEG", quality=88, optimize=True)
    print(f"{dest.name} {im.size}")


ok = 0
for i, uid in enumerate(ordered, 1):
    matches = list(src_dir.glob(f"*{uid}*.png"))
    if not matches:
        print(f"MISSING {uid}")
        continue
    process(matches[0], out_dir / f"workshop-{i:02d}.webp")
    ok += 1

print(f"done {ok}/8")
