/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-certification (about page certifications grid).
 * Source: div.certifications-grid > div (logo <img> in div.mb-4, h3 title, p description).
 * Cards convention / model (blocks/cards-certification/_cards-certification.json): one row
 * per card, cell 1 image (+imageAlt), cell 2 richtext text (heading + description).
 * An empty cell is still emitted so every row has both cells.
 */
function clean(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

export default function parse(element, { document }) {
  const cells = [];
  let items = [...element.querySelectorAll(':scope > div, :scope > article, :scope > li')];
  if (!items.length) items = [...element.children];

  items.forEach((item) => {
    let imageCell = '';
    const srcImg = item.querySelector('img');
    if (srcImg) {
      const img = document.createElement('img');
      img.src = srcImg.getAttribute('src') || srcImg.src;
      img.alt = srcImg.getAttribute('alt') || '';
      imageCell = document.createDocumentFragment();
      imageCell.appendChild(document.createComment(' field:image '));
      imageCell.appendChild(img);
    }

    const nodes = [];
    const heading = item.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading && clean(heading.textContent)) {
      const h = document.createElement(heading.tagName.toLowerCase());
      h.textContent = clean(heading.textContent);
      nodes.push(h);
    }
    item.querySelectorAll('p').forEach((p) => {
      if (!clean(p.textContent)) return;
      const np = document.createElement('p');
      np.textContent = clean(p.textContent);
      nodes.push(np);
    });

    let textCell = '';
    if (nodes.length) {
      textCell = document.createDocumentFragment();
      textCell.appendChild(document.createComment(' field:text '));
      nodes.forEach((n) => textCell.appendChild(n));
    }

    if (imageCell || textCell) cells.push([imageCell, textCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-certification', cells });
  element.replaceWith(block);
}
