/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-stats.
 * Source: https://www.gspann.com/services/digital-commerce
 * Selector: div.impact-metrics-grid
 * Model (xwalk cards-stats-stat): value (text), suffix (text), label (text).
 * One row per tile: [value] [suffix] [label]  (e.g. 350 | + | Commerce Engineers).
 */
export default function parse(element, { document }) {
  const items = [...element.querySelectorAll(':scope > .impact-metric-item')];
  const cells = [];

  const textCell = (field, value) => {
    const frag = document.createDocumentFragment();
    if (value) {
      frag.appendChild(document.createComment(` field:${field} `));
      frag.appendChild(document.createTextNode(value));
    }
    return frag;
  };

  items.forEach((item) => {
    const value = (item.querySelector('.impact-number') || {}).textContent?.trim() || '';
    const suffix = (item.querySelector('.impact-suffix') || {}).textContent?.trim() || '';
    const label = (item.querySelector('.impact-label') || {}).textContent?.trim() || '';
    cells.push([textCell('value', value), textCell('suffix', suffix), textCell('label', label)]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-stats', cells });
  element.replaceWith(block);
}
