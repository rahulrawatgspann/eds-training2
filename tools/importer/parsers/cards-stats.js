/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-stats. Base: cards.
 * Source: https://www.gspann.com/services/application-services-and-modernization
 * Selector: section.service-impact .impact-metrics-grid
 * Model (xwalk): container of cards-stats-stat items, each with one richtext field "text"
 *   (value paragraph first, then label paragraph, then an optional link paragraph).
 */
export default function parse(element, { document }) {
  const items = Array.from(element.querySelectorAll(':scope > .impact-metric-item'));
  const cells = [];

  items.forEach((item) => {
    const valueEl = item.querySelector('.impact-metric-value');
    const labelEl = item.querySelector('.impact-label');
    const value = valueEl
      ? Array.from(valueEl.querySelectorAll('.impact-number, .impact-suffix'))
        // number and suffix are separate spans in the source ("400" "+");
        // block JS re-splits "400 +" into number + suffix spans.
        .map((s) => s.textContent.trim()).filter(Boolean).join(' ') || valueEl.textContent.trim()
      : '';

    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(' field:text '));
    if (value) {
      const p = document.createElement('p');
      p.textContent = value;
      frag.appendChild(p);
    }
    if (labelEl && labelEl.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = labelEl.textContent.trim();
      frag.appendChild(p);
    }
    // Optional case-study link: the source wraps the whole card in a link
    // with a "Read Case Study →" call to action (e.g. /services/data-analytics).
    const linkEl = item.querySelector('a[href]');
    if (linkEl) {
      const ctaEl = item.querySelector('.impact-cta');
      const a = document.createElement('a');
      a.href = linkEl.getAttribute('href');
      a.textContent = (ctaEl && ctaEl.textContent.trim()) || 'Read Case Study →';
      const p = document.createElement('p');
      p.appendChild(a);
      frag.appendChild(p);
    }
    cells.push([frag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-stats', cells });
  element.replaceWith(block);
}
