/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cards-stats
 * Sources: #impact div.metrics-grid (metric-item), section.agentic-ai-section div.agentic-stats-grid (agentic-stat-card)
 *          [homepage -> cards-stats (dark)]
 *          #impact div.impact-metrics-grid (impact-metric-item) [landing pages -> cards-stats, light]
 * Item model fields: value (text), text (richtext: label + optional link)
 * One row per stat: [value | text] (homepage output unchanged)
 */
function withHint(document, name, nodes) {
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(` field:${name} `));
  (Array.isArray(nodes) ? nodes : [nodes]).forEach((n) => n && frag.appendChild(n));
  return frag;
}

function isDark(element) {
  // Landing-page impact grids are light (no option class)
  if (element.matches('.impact-metrics-grid')) return false;
  // Both homepage stat grids render on dark backgrounds (catalog variant "dark")
  return !!(
    element.matches('.metrics-grid, .agentic-stats-grid')
    || element.closest('#impact, .impact-section, .agentic-ai-section')
  );
}

let flightText = null;
function getFlightText(document) {
  if (flightText === null) {
    flightText = [...document.querySelectorAll('script')]
      .map((s) => s.textContent || '')
      .filter((t) => t.includes('__next_f') || t.includes('"value'))
      .join('\n');
  }
  return flightText;
}

/**
 * Count-up counters render "0" until scrolled into view; the real value lives in the
 * Next.js flight payload as {"label":"...","suffix":"...","value":N}. Look it up by label.
 */
function lookupAnimatedValue(document, label) {
  if (!label) return null;
  const text = getFlightText(document);
  if (!text) return null;
  const key = label.slice(0, 40).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`${key}[^{}]*?value\\\\*"\\s*:\\s*([0-9][0-9.,]*)`);
  const m = text.match(re);
  return m ? m[1] : null;
}

export default function parse(element, { document }) {
  const cells = [];
  flightText = null;

  // /about stats bar: the element may be section.stats-bar or its div.stats-grid
  const root = element.matches('.stats-grid') ? element : (element.querySelector('.stats-grid') || element);
  const items = [...root.querySelectorAll(':scope > .metric-item, :scope > .agentic-stat-card, :scope > .impact-metric-item, :scope > .stat-item')];
  const units = items.length ? items : [...root.children];

  units.forEach((item) => {
    const valueEl = item.querySelector('.metric-value-wrapper, .agentic-stat-value, .impact-metric-value, .stat-value');
    const label = item.querySelector('.metric-label, .agentic-stat-label, .impact-label, .stat-label');
    let value = '';
    if (valueEl && valueEl.matches('.stat-value')) {
      // number text + span.stat-suffix in one element; data-value (final count) wins over the text
      const sufEl = valueEl.querySelector('.stat-suffix');
      const suffix = sufEl ? sufEl.textContent.trim() : '';
      let num = valueEl.getAttribute('data-value') || '';
      if (!num) {
        const clone = valueEl.cloneNode(true);
        clone.querySelectorAll('.stat-suffix').forEach((s) => s.remove());
        num = clone.textContent.trim();
        if (/^0*$/.test(num)) {
          num = valueEl.getAttribute('data-target')
            || lookupAnimatedValue(document, label ? label.textContent.trim() : '') || num;
        }
      }
      value = `${num}${suffix}`;
    } else if (valueEl) {
      const numEl = valueEl.querySelector('.metric-value, .agentic-stat-number, .impact-number');
      const sufEl = valueEl.querySelector('.metric-suffix, .agentic-stat-suffix, .impact-suffix');
      let num = numEl ? numEl.textContent.trim() : '';
      // counter not yet animated: recover the target value from the page data
      // count-up counters may be read at 0 or mid-animation: prefer the final value
      if (numEl && numEl.getAttribute('data-value')) {
        num = numEl.getAttribute('data-value');
      } else if (numEl && /^0*$/.test(num)) {
        num = numEl.getAttribute('data-target')
          || lookupAnimatedValue(document, label ? label.textContent.trim() : '') || num;
      }
      value = numEl ? `${num}${sufEl ? sufEl.textContent.trim() : ''}` : valueEl.textContent.trim();
    }

    const textNodes = [];
    if (label && label.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = label.textContent.trim();
      textNodes.push(p);
    }
    item.querySelectorAll('a[href]').forEach((link) => {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = link.getAttribute('href');
      a.textContent = link.textContent.trim();
      p.append(a);
      textNodes.push(p);
    });

    if (!value && !textNodes.length) return;
    cells.push([
      value ? withHint(document, 'value', document.createTextNode(value)) : '',
      textNodes.length ? withHint(document, 'text', textNodes) : '',
    ]);
  });

  const name = isDark(element) ? 'cards-stats (dark)' : 'cards-stats';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
