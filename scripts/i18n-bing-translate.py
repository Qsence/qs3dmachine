#!/usr/bin/env python3
"""CLI: Bing translate via translators.

Modes:
  1) Single:  python scripts/i18n-bing-translate.py <lang> < text
  2) Batch:   python scripts/i18n-bing-translate.py --batch <lang> < texts.json
              stdin JSON array of strings -> stdout JSON array of strings
"""
from __future__ import annotations

import json
import sys
import time
from pathlib import Path

import translators as ts

import os

ROOT = Path(__file__).resolve().parents[1]
CACHE = Path(os.environ.get("I18N_CACHE_PATH") or (ROOT / "data" / "i18n-translate-cache.json"))

LANG = {
    "jp": "ja",
    "kor": "ko",
    "fra": "fr",
    "spa": "es",
    "th": "th",
    "ara": "ar",
    "ru": "ru",
    "pt": "pt",
    "de": "de",
    "it": "it",
    "el": "el",
    "nl": "nl",
    "pl": "pl",
    "bul": "bg",
    "est": "et",
    "dan": "da",
    "fin": "fi",
    "cs": "cs",
    "rom": "ro",
    "swe": "sv",
    "hu": "hu",
    "vie": "vi",
    "tr": "tr",
    "ben": "bn",
    "id": "id",
    "km": "km",
    "ms": "ms",
    "my": "my",
    "uk": "uk",
}


def load_cache() -> dict:
    if CACHE.exists():
        try:
            return json.loads(CACHE.read_text(encoding="utf-8"))
        except Exception:  # noqa: BLE001
            return {}
    return {}


def save_cache(cache: dict) -> None:
    CACHE.parent.mkdir(parents=True, exist_ok=True)
    CACHE.write_text(json.dumps(cache, ensure_ascii=False), encoding="utf-8")


def translate_one(text: str, target: str, cache: dict) -> str:
    key = f"{target}::{text.strip()}"
    if key in cache:
        return cache[key]
    last = None
    engines = ("bing", "google")
    for engine in engines:
        for i in range(3 if engine == "bing" else 2):
            try:
                time.sleep(0.12 + i * 0.25)
                out = ts.translate_text(
                    text,
                    translator=engine,
                    from_language="en",
                    to_language=target,
                )
                if out and str(out).strip():
                    cache[key] = out
                    return out
            except Exception as e:  # noqa: BLE001
                last = e
                time.sleep(0.8 * (i + 1))
    print(f"BING_FAIL {last}", file=sys.stderr)
    return text


def main() -> int:
    args = sys.argv[1:]
    batch = False
    if args and args[0] == "--batch":
        batch = True
        args = args[1:]
    if not args:
        print("usage: i18n-bing-translate.py [--batch] <siteLangCode>", file=sys.stderr)
        return 2
    site = args[0]
    raw = sys.stdin.read()
    if site == "en" or site not in LANG:
        sys.stdout.write(raw if not batch else raw)
        return 0
    target = LANG[site]
    cache = load_cache()

    if batch:
        try:
            texts = json.loads(raw)
        except Exception as e:  # noqa: BLE001
            print(f"BAD_JSON {e}", file=sys.stderr)
            return 2
        if not isinstance(texts, list):
            print("BAD_JSON need array", file=sys.stderr)
            return 2
        out = []
        dirty = 0
        for t in texts:
            s = "" if t is None else str(t)
            if not s.strip():
                out.append(s)
                continue
            translated = translate_one(s, target, cache)
            out.append(translated)
            dirty += 1
            if dirty % 8 == 0:
                save_cache(cache)
            time.sleep(0.15)
        save_cache(cache)
        sys.stdout.write(json.dumps(out, ensure_ascii=False))
        return 0

    text = raw
    out = translate_one(text, target, cache)
    save_cache(cache)
    sys.stdout.write(out)
    return 0 if out != text or not text.strip() else 0


if __name__ == "__main__":
    raise SystemExit(main())
