# -*- coding: utf-8 -*-
"""Extract text from docs/*.pdf for 3D printer catalogue."""
import os
from pypdf import PdfReader

docs = r"D:\QSfoodmach\docs"
out = r"D:\QSfoodmach\data\brochure-extract.txt"
lines = []

for name in sorted(os.listdir(docs)):
    if not name.lower().endswith(".pdf"):
        continue
    path = os.path.join(docs, name)
    lines.append(f"\n{'='*60}\nFILE: {name}\n{'='*60}\n")
    reader = PdfReader(path)
    lines.append(f"Pages: {len(reader.pages)}\n\n")
    for i, page in enumerate(reader.pages):
        text = page.extract_text() or ""
        lines.append(f"\n--- Page {i + 1} ---\n{text}\n")

with open(out, "w", encoding="utf-8") as f:
    f.write("".join(lines))
print("Wrote", out)
