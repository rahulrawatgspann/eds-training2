/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-services.
 * Source: https://www.gspann.com/services/digital-commerce
 * Selector: div.capabilities-flat-grid
 * Model (xwalk cards-services-card): text (richtext).
 * One row per card: [text: h3 heading, description, Learn More link].
 *
 * The source "Learn More" is a <button> with no href (it switches the
 * capability view in-page), so the link targets the enclosing section anchor.
 */
export default function parse(element, { document }) {
  const items = [...element.querySelectorAll(':scope > .capability-flat-item')];
  const section = element.closest('section[id]');
  const href = section ? `#${section.id}` : '#services';

  const cells = [];
  items.forEach((item) => {
    const title = item.querySelector('.capability-flat-title, h3');
    const desc = item.querySelector('.capability-flat-desc, p');
    const cta = item.querySelector('.capability-flat-link, a, button');

    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(' field:text '));
    if (title) {
      const h3 = document.createElement('h3');
      h3.textContent = title.textContent.trim();
      frag.appendChild(h3);
    }
    if (desc) {
      const p = document.createElement('p');
      p.textContent = desc.textContent.trim();
      frag.appendChild(p);
    }
    if (cta && cta.textContent.trim()) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.setAttribute('href', cta.getAttribute('href') || href);
      a.textContent = cta.textContent.trim();
      p.appendChild(a);
      frag.appendChild(p);
    }
    cells.push([frag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-services', cells });
  element.replaceWith(block);
}
