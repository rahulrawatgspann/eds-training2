/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-feature (custom cards).
 * Source: https://www.gspann.com/
 * Variants (detected by element class):
 *  - div.agentic-ai-grid  (v_1744c137f7b0): navy text-only cards  -> 'cards-feature'
 *  - div.industries-grid  (v_752249e0e90a): white tiles with photo -> 'cards-feature (light)'
 * Model (_cards-feature.json, cards-feature-card): image (reference), text (richtext)
 * One row per card: [image, text (heading, description, optional CTA link)].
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
  const isLight = element.classList.contains('industries-grid');
  const cards = Array.from(element.querySelectorAll(
    ':scope > .agentic-ai-card, :scope > .industry-card',
  ));
  const cells = [];

  cards.forEach((card) => {
    // Image cell
    let imageCell = '';
    const srcImg = card.querySelector('.industry-image img, img');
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
    const titleEl = card.querySelector('.agentic-ai-card-title, .industry-content h4, h3, h4, h2');
    if (titleEl && titleEl.textContent.trim()) {
      const h = document.createElement(isLight ? 'h4' : 'h3');
      h.textContent = titleEl.textContent.trim();
      nodes.push(h);
    }
    const descEl = card.querySelector('.agentic-ai-card-desc, .industry-content p, p');
    if (descEl && descEl.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = descEl.textContent.trim();
      nodes.push(p);
    }
    // The industry tile itself is the link; its visible CTA text is span.industry-link.
    const href = card.matches('a[href]')
      ? card.getAttribute('href')
      : (card.querySelector('a[href]') ? card.querySelector('a[href]').getAttribute('href') : '');
    if (href) {
      const ctaEl = card.querySelector('.industry-link');
      const a = document.createElement('a');
      a.href = href;
      a.textContent = (ctaEl && ctaEl.textContent.trim()) || (titleEl ? titleEl.textContent.trim() : href);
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

  const name = isLight ? 'cards-feature (light)' : 'cards-feature';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
