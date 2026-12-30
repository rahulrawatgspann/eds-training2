/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-stats.
 * Instances:
 *  - div.metrics-grid          (homepage)            -> cards-stats (default)
 *  - div.agentic-stats-grid    (homepage)            -> cards-stats (dark)
 *  - div.sol-stats-grid/band   (solutions pages)     -> cards-stats (single-box-dividers)
 *  - section.stats-bar div.stats-grid (about page)   -> cards-stats (plain)
 *  - div.impact-metrics-grid, .stats-grid (other pages) -> cards-stats (default)
 * Model (blocks/cards-stats/_cards-stats.json): container with cards-stats-card items,
 * each item a single richtext `text` cell: value, caption, optional link.
 */
const ITEM_SELECTOR = [
  '.metric-item',
  '.agentic-stat-card',
  '.sol-stat',
  '.impact-metric-item',
  '.stat-item',
].join(', ');
const VALUE_SELECTOR = [
  '.metric-value-wrapper',
  '.agentic-stat-value',
  '.sol-stat-value',
  '.impact-metric-value',
  '.stat-value',
].join(', ');
const LABEL_SELECTOR = [
  '.metric-label',
  '.agentic-stat-label',
  '.sol-stat-label',
  '.impact-label',
  '.stat-label',
].join(', ');

// Final values of the homepage count-up metrics (captured in block-context source.html),
// keyed by caption prefix. The live counter animates, so a matching caption always wins.
const COUNTER_FALLBACKS = [
  ['Years of excellence', '20'],
  ['Enterprise clients trust us', '65'],
  ['In cost savings generated', '2'],
  ['Client retention rate', '98'],
  // about page stats bar
  ['Employees', '2500'],
  ['Founded', '2004'],
  ['Global Delivery Centers', '6'],
  ['Enterprise Clients', '65'],
];

function variantOf(element) {
  const has = (sel) => element.matches(sel) || !!element.querySelector(sel);
  if (has('.agentic-stats-grid')) return 'dark';
  if (has('.sol-stats-grid, .sol-stats-band')) return 'single-box-dividers';
  // about page stats bar: a plain left-aligned row of numbers on a tinted band
  if (element.closest('.stats-bar') || has('.stats-bar')) return 'plain';
  return null;
}

function clean(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

export default function parse(element, { document }) {
  const cells = [];

  let items = [...element.querySelectorAll(ITEM_SELECTOR)];
  if (!items.length) items = [...element.children];

  items.forEach((item) => {
    const nodes = [];

    const valueEl = item.querySelector(VALUE_SELECTOR);
    const labelEl = item.querySelector(LABEL_SELECTOR);
    if (valueEl) {
      // value + suffix spans ("20" + "+", "2" + "B USD") joined without a separator
      const parts = [...valueEl.childNodes].map((n) => n.textContent);
      // Count-up counters render "0" until scrolled into view and pass through
      // intermediate numbers while animating: recover the final number.
      if (/^\d+$/.test(clean(parts[0]))) {
        const label = clean(labelEl && labelEl.textContent);
        const known = COUNTER_FALLBACKS.find(([prefix]) => label.startsWith(prefix));
        if (known) parts[0] = known[1];
      }
      const value = clean(parts.join(''));
      if (value) {
        const p = document.createElement('p');
        p.textContent = value;
        nodes.push(p);
      }
    }

    if (labelEl && clean(labelEl.textContent)) {
      const p = document.createElement('p');
      p.textContent = clean(labelEl.textContent);
      nodes.push(p);
    }

    // Optional link: an explicit link element, or the item itself wrapped in a link.
    const linkEl = item.matches('a[href]') ? item : item.querySelector('a[href]');
    if (linkEl) {
      const ctaEl = linkEl.querySelector('.impact-cta');
      let text = clean(ctaEl ? ctaEl.textContent : '');
      if (!text && linkEl.classList.contains('agentic-stat-link')) text = clean(linkEl.textContent);
      if (!text && !linkEl.querySelector(VALUE_SELECTOR)) text = clean(linkEl.textContent);
      if (!text) text = 'Read case study →';
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = linkEl.getAttribute('href');
      a.textContent = text;
      p.appendChild(a);
      nodes.push(p);
    }

    if (!nodes.length) return;
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(' field:text '));
    nodes.forEach((n) => frag.appendChild(n));
    cells.push([frag]);
  });

  const variant = variantOf(element);
  const name = variant ? `cards-stats (${variant})` : 'cards-stats';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
