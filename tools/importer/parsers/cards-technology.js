/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-technology. Base: cards.
 * Source: https://www.gspann.com/services/application-services-and-modernization
 * Selector: .platforms-categories-wrapper
 * Model (xwalk): container of cards-technology-card items:
 *   text (richtext: heading + description), logos (reference, multi).
 * One row per category card: [text cell, logos cell]. All logos from every
 * carousel page of the card are imported (the block JS re-pages them).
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

/**
 * html2md's convertIcons rule turns any <img> whose src ends in ".svg" into an
 * EDS ":icon:" token, which would drop these logos. A no-op query keeps them
 * as real images (cdn.sanity.io serves the SVG unchanged).
 */
function keepSvgAsImage(src) {
  if (src && /\.svg$/i.test(src)) return `${src}?auto=format`;
  return src;
}

export default function parse(element, { document }) {
  const cards = Array.from(element.querySelectorAll(':scope > .platform-category-card'));
  const cells = [];

  cards.forEach((card) => {
    const textFrag = document.createDocumentFragment();
    const title = card.querySelector('.platform-category-title, h3, h4');
    const desc = card.querySelector('.platform-category-desc');
    if (title || desc) {
      textFrag.appendChild(document.createComment(' field:text '));
      if (title) {
        const h = document.createElement('h3');
        h.textContent = title.textContent.trim();
        textFrag.appendChild(h);
      }
      if (desc) {
        const p = document.createElement('p');
        p.innerHTML = desc.innerHTML;
        textFrag.appendChild(p);
      }
    }

    const logosFrag = document.createDocumentFragment();
    const imgs = Array.from(card.querySelectorAll('.platform-card img'));
    if (imgs.length) {
      logosFrag.appendChild(document.createComment(' field:logos '));
      imgs.forEach((src) => {
        const img = document.createElement('img');
        img.setAttribute('src', keepSvgAsImage(originalImageUrl(src.getAttribute('src'))));
        img.setAttribute('alt', src.getAttribute('alt') || '');
        logosFrag.appendChild(img);
      });
    }

    cells.push([textFrag, logosFrag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-technology', cells });
  element.replaceWith(block);
}
