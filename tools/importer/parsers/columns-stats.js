/* eslint-disable */
/* global WebImporter */

/**
 * Parser for columns-stats (custom columns, xwalk columns model: no field hints).
 * Source: https://www.gspann.com/
 * Instances: div.metrics-grid (div.metric-item) and div.agentic-stats-grid (div.agentic-stat-card)
 * Output: one row; each column = stat heading (number + suffix), description, optional link.
 */
/**
 * The metrics counters animate from 0 on scroll, so the DOM can hold "0" when the
 * page has not been scrolled. The final value is in the Next.js RSC payload
 * (`{"label":"<label>","suffix":"+","value":20}`) inside inline scripts.
 */
function valueFromPayload(document, label) {
  if (!label) return null;
  const scripts = Array.from(document.querySelectorAll('script'));
  for (let i = 0; i < scripts.length; i += 1) {
    const text = scripts[i].textContent || '';
    const at = text.indexOf(label);
    if (at >= 0) {
      const tail = text.slice(at, at + 400);
      const m = tail.match(/value\\*"\s*:\s*([\d.]+)/);
      if (m) return m[1];
    }
  }
  return null;
}

export default function parse(element, { document }) {
  const items = Array.from(element.querySelectorAll(':scope > .metric-item, :scope > .agentic-stat-card'));

  const row = items.map((item) => {
    const col = [];

    const number = item.querySelector('.metric-value, .agentic-stat-number');
    const suffix = item.querySelector('.metric-suffix, .agentic-stat-suffix');
    const labelEl = item.querySelector('.metric-label, .agentic-stat-label');
    let numText = number ? (number.getAttribute('data-final-value') || number.textContent.trim()) : '';
    if (!numText || /^0+$/.test(numText)) {
      const fromPayload = valueFromPayload(document, labelEl ? labelEl.textContent.trim() : '');
      if (fromPayload) numText = fromPayload;
    }
    // Number and suffix are separate spans on the source; keep them space separated
    // (columns-stats.js splitValue re-splits number/suffix and trims, so rendering is unchanged).
    const valueText = [numText, suffix ? suffix.textContent.trim() : ''].filter(Boolean).join(' ');
    if (valueText) {
      const h = document.createElement('h3');
      h.textContent = valueText;
      col.push(h);
    }

    const label = item.querySelector('.metric-label, .agentic-stat-label');
    if (label && label.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = label.textContent.trim();
      col.push(p);
    }

    const link = item.querySelector('a.agentic-stat-link, a[href]');
    if (link && link.getAttribute('href')) {
      const a = document.createElement('a');
      a.href = link.getAttribute('href');
      const clone = link.cloneNode(true);
      clone.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      a.textContent = clone.textContent.trim() || 'Read case study';
      const p = document.createElement('p');
      p.append(a);
      col.push(p);
    }

    return col;
  });

  const cells = row.length ? [row] : [['']];
  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-stats', cells });
  element.replaceWith(block);
}
