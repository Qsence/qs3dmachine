import re
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
for lang in ["de", "jp", "fra", "ara"]:
    p = Path(rf"D:/QSfoodmach/lang_{lang}/articles/filament-line-qc-acceptance-20261123.html")
    if not p.exists():
        print(lang, "MISSING")
        continue
    t = p.read_text(encoding="utf-8")
    title = re.search(r"<title>([^<]+)</title>", t).group(1)
    print(f"{lang}: {title[:110]}")
