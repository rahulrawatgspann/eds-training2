/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-article (variant: grey-2). Base: cards.
 * Source: https://www.nrg.com/en/about/about-us
 * Selector: #body-container > div[class~="4-to-2-column-container"]
 * Brand logo grid: each .card-component holds a logo image, optionally wrapped
 * in an a.logo-block link to the brand site.
 * Model (xwalk container): cards-article-card = image | link | text.
 * cards-article.js wraps the image in the link when the link cell is link-only.
 */
export default function parse(element, { document }) {
  const items = [...element.querySelectorAll('.card-component')];
  const cells = [];

  items.forEach((item) => {
    const imageCell = document.createDocumentFragment();
    const img = item.querySelector('img');
    if (img) {
      imageCell.appendChild(document.createComment(' field:image '));
      imageCell.appendChild(img);
    }

    const linkCell = document.createDocumentFragment();
    const linkEl = item.querySelector('a[href]');
    const href = linkEl ? linkEl.getAttribute('href') : null;
    if (href) {
      linkCell.appendChild(document.createComment(' field:link '));
      const a = document.createElement('a');
      a.setAttribute('href', href);
      a.textContent = href;
      linkCell.appendChild(a);
    }

    const textCell = document.createDocumentFragment();
    const textNodes = [...item.querySelectorAll('.rich-text-header > *, .rich-text-body > *')]
      .filter((el) => el.textContent.trim());
    if (textNodes.length) {
      textCell.appendChild(document.createComment(' field:text '));
      textNodes.forEach((n) => textCell.appendChild(n));
    }

    cells.push([imageCell, linkCell, textCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-article (grey-2)', cells });
  element.replaceWith(block);
}
