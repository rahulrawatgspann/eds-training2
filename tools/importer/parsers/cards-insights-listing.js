/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cards-insights-listing
 * Source: section.all-resources-section div.resources-grid [insights-listing]
 *   article.resource-card > a.resource-card-link:
 *     div.resource-card-image (optional span.featured-pill-badge, Next.js <img>)
 *     div.resource-card-content (span.resource-type-badge, h3, p.resource-card-excerpt,
 *       span.resource-card-readmore "Read More →")
 * Card model fields: image (reference, imageAlt collapses), text (richtext)
 * One row per card: [image | text]
 * Text cell order: badge p ("Featured") -> type tag p -> h3 -> excerpt p -> "Read More" link p.
 * The block treats a short p reading exactly "Featured" as the badge and the
 * other pre-heading p as the content-type tag (data-tag / data-type).
 */
function resolveImageSrc(src) {
  if (!src) return src;
  try {
    const u = new URL(src.replace(/&amp;/g, '&'), 'https://www.gspann.com');
    if (/\/_next\/image$/.test(u.pathname) && u.searchParams.get('url')) {
      return new URL(u.searchParams.get('url'), 'https://www.gspann.com').href;
    }
    return u.href;
  } catch (e) {
    return src;
  }
}

function withHint(document, name, nodes) {
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(` field:${name} `));
  (Array.isArray(nodes) ? nodes : [nodes]).forEach((n) => n && frag.appendChild(n));
  return frag;
}

function para(document, text) {
  const p = document.createElement('p');
  p.textContent = text;
  return p;
}

const clean = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');

export default function parse(element, { document }) {
  const cells = [];

  let cards = [...element.querySelectorAll(':scope > article.resource-card')];
  if (!cards.length) cards = [...element.children];

  cards.forEach((card) => {
    const link = card.matches('a[href]') ? card : card.querySelector('a.resource-card-link, a[href]');

    let imageCell = '';
    const srcImg = card.querySelector('.resource-card-image img, img');
    if (srcImg && srcImg.getAttribute('src')) {
      const img = document.createElement('img');
      img.src = resolveImageSrc(srcImg.getAttribute('src'));
      img.alt = srcImg.getAttribute('alt') || '';
      imageCell = withHint(document, 'image', img);
    }

    const textNodes = [];
    card.querySelectorAll('.featured-pill-badge').forEach((badge) => {
      const t = clean(badge);
      if (t) textNodes.push(para(document, t));
    });
    const typeTag = clean(card.querySelector('.resource-type-badge'));
    if (typeTag) textNodes.push(para(document, typeTag));

    const heading = card.querySelector('.resource-card-title, h1, h2, h3, h4, h5, h6');
    if (clean(heading)) {
      const h3 = document.createElement('h3');
      h3.textContent = clean(heading);
      textNodes.push(h3);
    }

    card.querySelectorAll('p').forEach((p) => {
      const t = clean(p);
      if (t) textNodes.push(para(document, t));
    });

    const href = link && link.getAttribute('href');
    if (href && !/^(javascript:|#$)/i.test(href)) {
      const more = card.querySelector('.resource-card-readmore');
      let label = '';
      if (more) {
        const clone = more.cloneNode(true);
        clone.querySelectorAll('.arrow').forEach((el) => el.remove());
        label = clean(clone).replace(/[\s→]+$/, '');
      }
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = href;
      a.textContent = label || 'Read More';
      p.append(a);
      textNodes.push(p);
    }

    if (!imageCell && !textNodes.length) return;
    cells.push([imageCell, textNodes.length ? withHint(document, 'text', textNodes) : '']);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-insights-listing', cells });
  element.replaceWith(block);
}
