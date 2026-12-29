/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cards-certifications
 * Source: section.certifications-section div.certifications-grid (child divs: logo img, h3, p)
 * Card model fields: image (reference, imageAlt collapses), text (richtext)
 * One row per card: [image | text]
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

export default function parse(element, { document }) {
  const cells = [];

  [...element.children].forEach((card) => {
    let imageCell = '';
    const srcImg = card.querySelector('img');
    if (srcImg && srcImg.getAttribute('src')) {
      const img = document.createElement('img');
      img.src = resolveImageSrc(srcImg.getAttribute('src'));
      img.alt = srcImg.getAttribute('alt') || '';
      imageCell = withHint(document, 'image', img);
    }

    const textNodes = [];
    const heading = card.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading && heading.textContent.trim()) {
      const h3 = document.createElement('h3');
      h3.textContent = heading.textContent.trim();
      textNodes.push(h3);
    }
    card.querySelectorAll('p').forEach((p) => {
      if (!p.textContent.trim()) return;
      const np = document.createElement('p');
      np.textContent = p.textContent.trim();
      textNodes.push(np);
    });
    const link = card.tagName === 'A' ? card : card.querySelector('a[href]');
    if (link && link.getAttribute('href')) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = link.getAttribute('href');
      a.textContent = (card.tagName === 'A' ? '' : link.textContent.trim())
        || (heading ? heading.textContent.trim() : link.getAttribute('href'));
      p.append(a);
      textNodes.push(p);
    }

    if (!imageCell && !textNodes.length) return;
    cells.push([imageCell, textNodes.length ? withHint(document, 'text', textNodes) : '']);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-certifications', cells });
  element.replaceWith(block);
}
