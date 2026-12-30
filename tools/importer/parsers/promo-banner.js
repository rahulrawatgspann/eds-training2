/* eslint-disable */
/* global WebImporter */

/**
 * Parser for promo-banner.
 * Source: section.webinar-banner (gspann.com homepage).
 * Model (blocks/promo-banner/_promo-banner.json): text (richtext), image(+imageAlt), speaker (richtext).
 * Decorator row order: 1 text (eyebrow, heading, CTA), 2 speaker image, 3 speaker details.
 */
function withHint(document, field, nodes) {
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(` field:${field} `));
  nodes.forEach((n) => frag.appendChild(n));
  return frag;
}

function para(document, text) {
  const p = document.createElement('p');
  p.textContent = text;
  return p;
}

export default function parse(element, { document }) {
  const cells = [];

  // Row 1: text — eyebrow tag, h2 title, CTA link
  const textNodes = [];
  const tag = element.querySelector('.webinar-tag');
  if (tag && tag.textContent.trim()) textNodes.push(para(document, tag.textContent.trim()));
  const title = element.querySelector('h2, .webinar-title');
  if (title) {
    const h2 = document.createElement('h2');
    h2.textContent = title.textContent.trim();
    textNodes.push(h2);
  }
  const cta = element.querySelector('a.webinar-cta, .webinar-card-main a[href]');
  if (cta) {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = cta.getAttribute('href');
    a.textContent = cta.textContent.trim();
    p.appendChild(a);
    textNodes.push(p);
  }
  cells.push([textNodes.length ? withHint(document, 'text', textNodes) : '']);

  // Row 2: speaker image
  const photo = element.querySelector('img.webinar-speaker-photo, .webinar-speaker img');
  if (photo) {
    const img = document.createElement('img');
    img.src = photo.getAttribute('src') || photo.src;
    img.alt = photo.getAttribute('alt') || '';
    cells.push([withHint(document, 'image', [img])]);
  } else {
    cells.push(['']);
  }

  // Row 3: speaker details — name, role
  const speakerNodes = [];
  const name = element.querySelector('.webinar-speaker-name');
  if (name && name.textContent.trim()) speakerNodes.push(para(document, name.textContent.trim()));
  const role = element.querySelector('.webinar-speaker-title');
  if (role && role.textContent.trim()) speakerNodes.push(para(document, role.textContent.trim()));
  cells.push([speakerNodes.length ? withHint(document, 'speaker', speakerNodes) : '']);

  const block = WebImporter.Blocks.createBlock(document, { name: 'promo-banner', cells });
  element.replaceWith(block);
}
