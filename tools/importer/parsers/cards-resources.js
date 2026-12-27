/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-resources. Base: cards.
 * Source: https://www.gspann.com/services/application-services-and-modernization
 * Selector: section.resource-carousel-section .rc-track
 * Model (xwalk): container of cards-resources-card items:
 *   image (reference), text (richtext: tag, heading, excerpt, link).
 * One row per .rc-slide: [image cell, text cell].
 * Images: Next.js /_next/image URLs are unwrapped to the original cdn.sanity.io asset.
 */

/** Unwrap Next.js image optimizer URLs to the original asset URL. */
function originalImageUrl(src) {
  if (!src) return src;
  try {
    const u = new URL(src, 'https://www.gspann.com');
    if (u.pathname.startsWith('/_next/image')) {
      const orig = u.searchParams.get('url');
      if (orig) return new URL(orig, 'https://www.gspann.com').href;
    }
  } catch (e) {
    // keep original src
  }
  return src;
}

/** Pick the original asset from src, falling back to the largest srcset candidate. */
function bestImageUrl(img) {
  const src = img.getAttribute('src');
  if (src && !src.startsWith('data:')) return originalImageUrl(src);
  const srcset = img.getAttribute('srcset') || '';
  const last = srcset.split(',').map((c) => c.trim().split(/\s+/)[0]).filter(Boolean).pop();
  return originalImageUrl(last || src);
}

export default function parse(element, { document }) {
  const slides = Array.from(element.querySelectorAll(':scope > .rc-slide'));
  const cells = [];

  slides.forEach((slide) => {
    const card = slide.querySelector('.resource-card') || slide;
    const link = card.querySelector('a.resource-card-link, a[href]');
    const href = link ? link.getAttribute('href') : null;

    // Image cell
    const imageFrag = document.createDocumentFragment();
    const srcImg = card.querySelector('.resource-card-image img, img');
    if (srcImg) {
      const img = document.createElement('img');
      img.setAttribute('src', bestImageUrl(srcImg));
      img.setAttribute('alt', srcImg.getAttribute('alt') || '');
      imageFrag.appendChild(document.createComment(' field:image '));
      imageFrag.appendChild(img);
    }

    // Text cell
    const textFrag = document.createDocumentFragment();
    textFrag.appendChild(document.createComment(' field:text '));
    const badge = card.querySelector('.resource-type-badge');
    if (badge && badge.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = badge.textContent.trim();
      textFrag.appendChild(p);
    }
    const title = card.querySelector('.resource-card-title, h3, h2, h4');
    if (title) {
      const h = document.createElement('h3');
      h.textContent = title.textContent.trim();
      textFrag.appendChild(h);
    }
    const excerpt = card.querySelector('.resource-card-excerpt');
    if (excerpt && excerpt.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = excerpt.textContent.trim();
      textFrag.appendChild(p);
    }
    const readMore = card.querySelector('.resource-card-readmore');
    if (href) {
      let label = 'Read More';
      if (readMore) {
        const clone = readMore.cloneNode(true);
        clone.querySelectorAll('.arrow').forEach((a) => a.remove());
        label = clone.textContent.trim() || label;
      }
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.setAttribute('href', href);
      a.textContent = label;
      p.appendChild(a);
      textFrag.appendChild(p);
    }

    cells.push([imageFrag, textFrag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-resources', cells });
  element.replaceWith(block);
}
