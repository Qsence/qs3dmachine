from pathlib import Path

p = Path(r"D:/QSfoodmach/seo.mjs")
t = p.read_text(encoding="utf-8")
old = """/** Pages that exist only in English (no lang_* mirrors). */
function isEnglishOnlyPath(canonicalPath) {
  const p = (canonicalPath || \"\").replace(/^\\//, \"\");
  return p.startsWith(\"articles/\") || p.startsWith(\"products/\");
}"""
new = """/** Pages that exist only in English (no lang_* mirrors). Products stay EN until localized. */
function isEnglishOnlyPath(canonicalPath) {
  const p = (canonicalPath || \"\").replace(/^\\//, \"\");
  // Articles may exist under lang_*/articles/ — hreflang uses localizedPageExists.
  return p.startsWith(\"products/\");
}"""
if old not in t:
    raise SystemExit("OLD BLOCK NOT FOUND")
p.write_text(t.replace(old, new), encoding="utf-8")
print("seo.mjs patched")
