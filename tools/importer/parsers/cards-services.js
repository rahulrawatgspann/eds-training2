/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-services. Base: cards.
 * Source: https://www.gspann.com/services/application-services-and-modernization
 * Selector: section.services .capabilities-flat-grid
 * Model (xwalk): container of cards-services-card items, each with one richtext field "text".
 * One row per card: heading, description, and the "Learn More" action.
 */
export default function parse(element, { document }) {
  const items = Array.from(element.querySelectorAll(':scope > .capability-flat-item'));
  const cells = [];

  items.forEach((item) => {
    const title = item.querySelector('.capability-flat-title, h2, h3, h4');
    const desc = item.querySelector('.capability-flat-desc');
    const action = item.querySelector('.capability-flat-link');

    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(' field:text '));
    if (title) {
      const h = document.createElement('h3');
      h.textContent = title.textContent.trim();
      frag.appendChild(h);
    }
    if (desc) {
      const p = document.createElement('p');
      p.innerHTML = desc.innerHTML;
      frag.appendChild(p);
    }
    if (action && action.textContent.trim()) {
      const p = document.createElement('p');
      const href = action.getAttribute('href') || action.getAttribute('data-href');
      if (href) {
        const a = document.createElement('a');
        a.setAttribute('href', href);
        a.textContent = action.textContent.trim();
        p.appendChild(a);
      } else {
        // Source action is a <button> with no target URL; keep its label as text.
        p.textContent = action.textContent.trim();
      }
      frag.appendChild(p);
    }
    cells.push([frag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-services', cells });
  element.replaceWith(block);
}
