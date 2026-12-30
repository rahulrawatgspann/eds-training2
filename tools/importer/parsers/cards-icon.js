/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-icon. Base: cards.
 * Source: https://www.nrg.com/en/about/about-us
 * Variants (block-context/cards-icon/variants.json):
 *   icon-top    - "NRG by the numbers" stat grid (.benefit--icon-top, div items)
 *   boxed-light - "Get to know us" link boxes (a.benefit items with CTA label)
 * Model (xwalk container): cards-icon-card = image | icon | text.
 * Source icons are inline SVGs; they were extracted to /icons/<name>.svg and are
 * authored as :<name>: in the icon field (decorateIcons renders them).
 */
function iconName(title) {
  return `nrg-${title.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .split('-')
    .filter(Boolean)
    .slice(0, 4)
    .join('-')}`;
}

function trimTrailingBreaks(el) {
  let last = el.lastChild;
  while (last && ((last.nodeType === 3 && !last.textContent.replace(/\u00a0/g, ' ').trim())
    || (last.nodeType === 1 && last.tagName === 'BR'))) {
    last.remove();
    last = el.lastChild;
  }
}

export default function parse(element, { document }) {
  const variant = element.querySelector('.benefit--icon-top') ? 'icon-top' : 'boxed-light';
  const items = [...element.querySelectorAll('.benefit')];
  const cells = [];

  items.forEach((item) => {
    const titleEl = item.querySelector('.benefit__text .rich-text-header > *');
    const titleText = titleEl ? titleEl.textContent.replace(/\s+/g, ' ').trim() : '';

    // image field: raster icon if the source authored one
    const imageCell = document.createDocumentFragment();
    const img = item.querySelector('.benefit__image-container img');
    if (img) {
      imageCell.appendChild(document.createComment(' field:image '));
      imageCell.appendChild(img);
    }

    // icon field: inline SVG -> named icon
    const iconCell = document.createDocumentFragment();
    if (!img && item.querySelector('.benefit__image-container svg') && titleText) {
      iconCell.appendChild(document.createComment(' field:icon '));
      const p = document.createElement('p');
      p.textContent = `:${iconName(titleText)}:`;
      iconCell.appendChild(p);
    }

    // text field: title, body, CTA link
    const textCell = document.createDocumentFragment();
    const textNodes = [];
    if (titleEl) textNodes.push(titleEl);
    item.querySelectorAll('.benefit__text .rich-text-body > *').forEach((el) => {
      trimTrailingBreaks(el);
      if (el.textContent.trim()) textNodes.push(el);
    });
    const href = item.tagName === 'A' ? item.getAttribute('href') : null;
    if (href) {
      const labelEl = item.querySelector('.link');
      const label = (labelEl && labelEl.textContent.trim()) || item.getAttribute('aria-label') || titleText;
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.setAttribute('href', href);
      a.textContent = label;
      p.appendChild(a);
      textNodes.push(p);
    }
    if (textNodes.length) {
      textCell.appendChild(document.createComment(' field:text '));
      textNodes.forEach((n) => textCell.appendChild(n));
    }

    cells.push([imageCell, iconCell, textCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: `cards-icon (${variant})`, cells });
  element.replaceWith(block);
}
