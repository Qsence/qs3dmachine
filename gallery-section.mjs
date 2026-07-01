import { esc, imgPath } from "./layout.mjs";

export function galleryGridHtml(items, depth = 0, { showCaption = false } = {}) {
  const img = (src) => imgPath(src, depth);

  return items
    .map((item) => {
      const alt = esc(item.caption || item.title || "Gallery image");
      const full = img(item.img);
      return `<figure class="gallery-item">
        <a href="${full}" target="_blank" rel="noopener">
          <img src="${full}" alt="${alt}" loading="lazy" decoding="async" />
        </a>${showCaption && item.caption ? `<figcaption>${esc(item.caption)}</figcaption>` : ""}
      </figure>`;
    })
    .join("");
}
