/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cards-icon
 * Sources: #services div.services-grid (a.service-card tiles: sprite icon, h3 title, arrow) [homepage]
 *          section.advantages-section div.advantages-grid (div: .advantage-icon sprite svg, h3, p; no link)
 *          [about -> cards-icon (icon-top-centred)]
 *          section.contact-options-section div.contact-options-grid (div.contact-option-card: sprite svg,
 *          h3, p, a.contact-option-cta mailto:/https link with a trailing arrow span)
 *          [contact -> cards-icon (icon-top-centred); link label kept without the arrow,
 *          rendered by the block as a text CTA under the description]
 * Card model fields: image (reference), text (richtext), link (aem-content)
 * One row per card: [image | text | link]
 * Variant: tile-arrow when the whole card is a link with an arrow indicator;
 *          icon-top-centred for the advantages grid (sprite icons emitted as ":name:").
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

  const cards = [...element.querySelectorAll(':scope > .service-card, :scope > a, :scope > div')];
  let tileArrow = false;

  cards.forEach((card) => {
    // Icon: only raster/vector <img> icons can be carried; inline sprite <svg><use> has no asset URL
    let imageCell = '';
    const srcImg = card.querySelector('.service-icon img, img');
    if (srcImg && srcImg.getAttribute('src')) {
      const img = document.createElement('img');
      img.src = resolveImageSrc(srcImg.getAttribute('src'));
      img.alt = srcImg.getAttribute('alt') || '';
      imageCell = withHint(document, 'image', img);
    }

    const textNodes = [];
    // Inline sprite icon (<svg><use href="#icon-x">): exported to /icons/x.svg, carried as an icon span
    const use = !imageCell && card.querySelector('svg use');
    const iconId = use && (use.getAttribute('href') || use.getAttribute('xlink:href') || '').replace(/^#icon-/, '');
    if (iconId && /^[a-z0-9-]+$/.test(iconId)) {
      const p = document.createElement('p');
      p.textContent = `:${iconId}:`;
      textNodes.push(p);
    }
    const title = card.querySelector('h1, h2, h3, h4, h5, h6, .service-title');
    if (title && title.textContent.trim()) {
      const h3 = document.createElement('h3');
      h3.textContent = title.textContent.trim();
      textNodes.push(h3);
    }
    card.querySelectorAll('p, .service-description').forEach((p) => {
      if (p.textContent.trim()) {
        const np = document.createElement('p');
        np.textContent = p.textContent.trim();
        textNodes.push(np);
      }
    });

    const href = card.tagName === 'A' ? card.getAttribute('href')
      : (card.querySelector('a[href]') && card.querySelector('a[href]').getAttribute('href'));
    let linkCell = '';
    if (href) {
      const a = document.createElement('a');
      a.href = href;
      // link field only carries the destination; keep the visible arrow glyph as its text
      const arrow = card.querySelector('.service-link');
      const cta = card.querySelector('a.contact-option-cta');
      let label = arrow && arrow.textContent.trim();
      if (!label && cta) {
        // contact option CTA: keep the visible label, drop the trailing arrow glyph
        const clone = cta.cloneNode(true);
        clone.querySelectorAll('.arrow').forEach((el) => el.remove());
        label = clone.textContent.replace(/\s+/g, ' ').replace(/[\s→]+$/, '').trim();
      }
      a.textContent = label || href;
      linkCell = withHint(document, 'link', a);
    }
    if (card.tagName === 'A' && card.querySelector('.service-link')) tileArrow = true;

    if (!imageCell && !textNodes.length && !linkCell) return;
    cells.push([imageCell, textNodes.length ? withHint(document, 'text', textNodes) : '', linkCell]);
  });

  let name = tileArrow ? 'cards-icon (tile-arrow)' : 'cards-icon';
  if (!tileArrow && (element.matches('.advantages-grid, .contact-options-grid')
    || element.closest('.advantages-section, .contact-options-section'))) {
    name = 'cards-icon (icon-top-centred)';
  }
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
