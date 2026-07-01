# QSfoodmach Website

Static rebuild of [qsfoodmach.com](https://qsfoodmach.com/) with modern B2B layout and 30-language support.

## Quick start

```bash
cd D:\QSfoodmach
npm start          # preview at http://127.0.0.1:4180
npm run build      # full rebuild from source site
```

## Project structure

| Path | Purpose |
|------|---------|
| `layout.mjs`, `styles.css`, `app.js` | Shared shell, styles, interactions |
| `ui-strings.mjs`, `data/ui/*.json` | Nav/footer labels per language |
| `build-*.mjs`, `sync-*.mjs` | Page builders and sync scripts |
| `index.html`, `about.html`, … | English root pages |
| `lang_xx/` | Localized home + static pages + category pages |
| `products/` | Product detail pages (English) |
| `articles/` | News article pages (English) |
| `data/news-{lang}.json`, `data/case-{lang}.json` | Per-language news & case content |

## Build pipeline

1. `extract-ui-strings.mjs` — menu/footer strings (30 langs)
2. `sync-lang-content.mjs` — news, case, workshops JSON per language
3. `build-lang-homepages.mjs` — 30 language homepages
4. `build-lang-static-pages.mjs` — about, contact, products, workshops, case, news
5. `sync-category-pages.mjs` — 15 categories × 30 languages
6. `fetch-gallery-pages.mjs` — download gallery images
7. `rebuild-sitemap.mjs` — sitemap.xml

## Completed

- 30-language nav, footer, static pages, category listings
- Language switcher with root-absolute URLs (`/lang_jp/about.html`)
- Localized news list and case image captions per language
- Contact forms with translated labels

## Next (optional)

- Product detail pages (`products/*.html`) per language
- Article detail pages (`articles/*.html`) per language
- Top tagline localization

## Original site

Content fetched from `https://qsfoodmach.com/` — site owner authorized copy/rebuild.
