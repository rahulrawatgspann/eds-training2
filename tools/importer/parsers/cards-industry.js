/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-industry.
 * Source: #expertise div.sub-industries-grid > .sub-industry-card (gspann.com industry pages):
 *   h3.sub-industry-card-title, p.sub-industry-card-description,
 *   .sub-industry-challenges (h4 "Challenges We Solve" + ul),
 *   .sub-industry-solutions-list (h4 "Key Solutions" + .solutions-tags span.solution-tag pills).
 * Model (blocks/cards-industry/_cards-industry.json): container of cards-industry-card items,
 * each row a single richtext `text` cell. cards-industry.js marks the paragraph before each
 * list as the label and renders the second list as pills, so labels are emitted as <p>.
 */
function clean(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

function para(document, text) {
  const p = document.createElement('p');
  p.textContent = text;
  return p;
}

function list(document, texts) {
  const ul = document.createElement('ul');
  texts.forEach((t) => {
    const li = document.createElement('li');
    li.textContent = t;
    ul.appendChild(li);
  });
  return ul;
}

// Labelled group: heading label + list items (li or pill spans)
function group(document, groupEl, itemSelector) {
  if (!groupEl) return [];
  const labelEl = groupEl.querySelector('h4, h5, h6, .label');
  const items = [...groupEl.querySelectorAll(itemSelector)].map((el) => clean(el.textContent)).filter(Boolean);
  const out = [];
  // keep the source heading level (h4 "Challenges We Solve" / "Key Solutions")
  if (labelEl && clean(labelEl.textContent)) {
    const tag = /^H[4-6]$/.test(labelEl.tagName) ? labelEl.tagName.toLowerCase() : 'p';
    const h = document.createElement(tag);
    h.textContent = clean(labelEl.textContent);
    out.push(h);
  }
  if (items.length) out.push(list(document, items));
  return out;
}

export default function parse(element, { document }) {
  const cells = [];

  let items = [...element.querySelectorAll('.sub-industry-card')];
  if (!items.length) items = [...element.children];

  items.forEach((item) => {
    const nodes = [];
    const titleEl = item.querySelector('.sub-industry-card-title, h3, h2');
    if (titleEl && clean(titleEl.textContent)) {
      const h3 = document.createElement('h3');
      h3.textContent = clean(titleEl.textContent);
      nodes.push(h3);
    }
    item.querySelectorAll(':scope > p, .sub-industry-card-description').forEach((pEl, i, all) => {
      if ([...all].indexOf(pEl) !== i || !clean(pEl.textContent)) return;
      nodes.push(para(document, clean(pEl.textContent)));
    });
    nodes.push(...group(document, item.querySelector('.sub-industry-challenges'), 'li'));
    nodes.push(...group(document, item.querySelector('.sub-industry-solutions-list'), '.solution-tag, li'));

    if (!nodes.length) return;
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(' field:text '));
    nodes.forEach((n) => frag.appendChild(n));
    cells.push([frag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-industry', cells });
  element.replaceWith(block);
}
