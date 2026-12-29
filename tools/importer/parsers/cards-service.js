/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-service (custom cards, service tiles).
 * Source: https://www.gspann.com/  Selector: section#services div.services-grid
 * Model (_cards-service.json, cards-service-card): image (reference), text (richtext)
 * One row per a.service-card: [icon/image, text (h3 title, optional description, link)].
 * Source icons are inline SVG sprite references (<use href="#icon-...">) with no image URL,
 * so the image cell is only filled when the tile carries a real <img>; otherwise the sprite icon
 * becomes an icon (/icons/gspann-<name>.svg) in the first paragraph of the text cell.
 */
const ORIGIN = 'https://www.gspann.com';

function resolveImageSrc(src) {
  if (!src) return src;
  try {
    const url = new URL(src, ORIGIN);
    if (url.pathname.startsWith('/_next/image')) {
      const inner = url.searchParams.get('url');
      if (inner) return new URL(inner, ORIGIN).href;
    }
    return url.href;
  } catch (e) {
    return src;
  }
}

export default function parse(element, { document }) {
  const cards = Array.from(element.querySelectorAll(':scope > a.service-card, :scope > .service-card'));
  const cells = [];

  cards.forEach((card) => {
    // Image / icon cell
    let imageCell = '';
    const srcImg = card.querySelector('.service-icon img, img');
    if (srcImg && srcImg.getAttribute('src')) {
      const img = document.createElement('img');
      img.src = resolveImageSrc(srcImg.getAttribute('src'));
      img.alt = srcImg.getAttribute('alt') || '';
      const frag = document.createDocumentFragment();
      frag.appendChild(document.createComment(' field:image '));
      frag.appendChild(img);
      imageCell = frag;
    }

    // Text cell
    const nodes = [];
    // Sprite icon (<use href="#icon-data-analytics">) → project icon /icons/gspann-data-analytics.svg,
    // authored as icon notation in the first paragraph of the text.
    if (!imageCell) {
      const use = card.querySelector('svg use');
      const ref = use && (use.getAttribute('href') || use.getAttribute('xlink:href') || '');
      const iconId = ref.startsWith('#icon-') ? ref.slice(6).replace(/[^a-z0-9-]/gi, '').toLowerCase() : '';
      if (iconId) {
        const p = document.createElement('p');
        p.textContent = `:gspann-${iconId}:`;
        nodes.push(p);
      }
    }
    const titleEl = card.querySelector('.service-title, h3, h2, h4');
    const title = titleEl ? titleEl.textContent.trim() : '';
    if (title) {
      const h = document.createElement('h3');
      h.textContent = title;
      nodes.push(h);
    }
    const desc = card.querySelector('.service-description, p');
    if (desc && desc.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = desc.textContent.trim();
      nodes.push(p);
    }
    const href = card.matches('a[href]') ? card.getAttribute('href') : (card.querySelector('a[href]') || {}).getAttribute?.('href');
    if (href) {
      const a = document.createElement('a');
      a.href = href;
      // Source tile link text is the title plus the arrow affordance (span.service-link);
      // keep the arrow as the CTA text so the title is not duplicated.
      const arrow = card.querySelector('.service-link');
      a.textContent = (arrow && arrow.textContent.trim()) || title || href;
      if (title) a.title = title;
      const p = document.createElement('p');
      p.append(a);
      nodes.push(p);
    }

    let textCell = '';
    if (nodes.length) {
      const frag = document.createDocumentFragment();
      frag.appendChild(document.createComment(' field:text '));
      nodes.forEach((n) => frag.appendChild(n));
      textCell = frag;
    }

    cells.push([imageCell, textCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-service', cells });
  element.replaceWith(block);
}
