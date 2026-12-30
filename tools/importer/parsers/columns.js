/* eslint-disable */
/* global WebImporter */

/**
 * Parser for the standard columns block (existing shared block, no variants).
 * Source: https://www.nrg.com/en/about/about-us
 * Library convention: rows = [block name], [one cell per column]; cells hold text and images.
 * Handles the intro text + photo, the "Our brands" heading + text, and the medium promo
 * tiles (image + heading/text/CTA). xwalk columns take no field hints. Only the desktop
 * image of each column is kept.
 */
export default function parse(element, { document }) {
  const promoRow = element.querySelector('.medium-promo__2__content');
  const colContainer = element.matches('.two-column-container')
    ? element
    : element.querySelector('.two-column-container');
  const row = promoRow
    || (colContainer && colContainer.querySelector('.row'))
    || element.querySelector('.row');

  let cols = row ? [...row.children].filter((c) => c.tagName === 'DIV') : [];
  // promo tiles with flex-row-reverse show text left / image right on desktop
  if (promoRow && promoRow.classList.contains('flex-row-reverse')) cols = cols.reverse();

  const extractColumn = (col) => {
    const out = [];
    const img = col.querySelector('.desktopimage img') || col.querySelector('img');
    if (img) {
      const p = document.createElement('p');
      p.appendChild(img);
      out.push(p);
    }
    const matched = [...col.querySelectorAll('.rich-text-header > *, .rich-text-body > *, a.link')];
    matched
      .filter((el) => !matched.some((other) => other !== el && other.contains(el)))
      .forEach((el) => {
        if (!el.textContent.trim()) return;
        if (el.matches('a.link')) {
          const p = document.createElement('p');
          p.appendChild(el);
          out.push(p);
        } else {
          out.push(el);
        }
      });
    return out;
  };

  const block = WebImporter.Blocks.createBlock(document, { name: 'Columns', cells: [cols.map(extractColumn)] });
  element.replaceWith(block);
}
