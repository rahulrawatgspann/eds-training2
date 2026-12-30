/* eslint-disable */
/* global WebImporter */

/**
 * Parser for columns-content. Base: columns.
 * Source: https://www.nrg.com/en/about/about-us
 * Variants (from block-context/columns-content/variants.json):
 *   purple-2   - intro text + photo (.two-column-container, 50-50)
 *   wide-right - "Our brands" heading + text (.two-column-container, 25-75)
 *   alt        - medium promo tiles (.mediumpromo): image + heading/text/CTA links
 * xwalk Columns blocks take no field hints. One row, one cell per column.
 * Image-only columns carry the desktop image and, when the mobile rendition
 * differs, the mobile image second; columns-content.js turns it into a
 * <source media="(max-width: 767px)">.
 */
export default function parse(element, { document }) {
  const promoRow = element.querySelector('.medium-promo__2__content');
  const colContainer = element.matches('.two-column-container')
    ? element
    : element.querySelector('.two-column-container');
  const row = promoRow
    || (colContainer && colContainer.querySelector('.row'))
    || element.querySelector('.row');

  let variant = 'purple-2';
  if (promoRow || element.matches('.mediumpromo')) {
    variant = 'alt';
  } else if (colContainer && (colContainer.querySelector(':scope > [class~="25-75"]')
    || (row && row.querySelector(':scope > .col-md-4')))) {
    variant = 'wide-right';
  }

  let cols = row ? [...row.children].filter((c) => c.tagName === 'DIV') : [];
  // promo tiles with flex-row-reverse show text left / image right on desktop
  if (promoRow && promoRow.classList.contains('flex-row-reverse')) cols = cols.reverse();

  const extractColumn = (col) => {
    const out = [];
    const desktopImg = col.querySelector('.desktopimage img') || col.querySelector('img');
    if (desktopImg) {
      out.push(desktopImg);
      const mobileImg = col.querySelector('.mobileimage img');
      if (mobileImg && mobileImg !== desktopImg
        && mobileImg.getAttribute('src') !== desktopImg.getAttribute('src')) {
        out.push(mobileImg);
      }
    }
    const matched = [...col.querySelectorAll('.rich-text-header > *, .rich-text-body > *, a.link')];
    matched
      .filter((el) => !matched.some((other) => other !== el && other.contains(el)))
      .forEach((el) => {
        if (!el.textContent.trim() && !el.querySelector('img')) return;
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

  const cells = [cols.map((col) => extractColumn(col))];

  const block = WebImporter.Blocks.createBlock(document, { name: `columns-content (${variant})`, cells });
  element.replaceWith(block);
}
