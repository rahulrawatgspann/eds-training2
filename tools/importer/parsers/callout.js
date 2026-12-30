/* eslint-disable */
/* global WebImporter */

/**
 * Parser for callout.
 * Source: #connect div.connect-cta-card > .connect-cta-content (gspann.com industry pages):
 *   h3 (industry name interpolated / highlighted inline - text kept), p, a.btn "Contact Us →".
 * Model (blocks/callout/_callout.json): one richtext `text` cell; callout.js merges all
 * cells into one panel and groups link-only paragraphs into an actions row.
 */
function clean(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

export default function parse(element, { document }) {
  const content = element.querySelector('.connect-cta-content') || element;
  const nodes = [];

  const heading = content.querySelector('h1, h2, h3, h4');
  if (heading && clean(heading.textContent)) {
    const h = document.createElement(heading.tagName.toLowerCase());
    h.textContent = clean(heading.textContent);
    nodes.push(h);
  }

  content.querySelectorAll('p').forEach((pEl) => {
    if (!clean(pEl.textContent) || pEl.querySelector('a.btn')) return;
    const p = document.createElement('p');
    p.textContent = clean(pEl.textContent);
    nodes.push(p);
  });

  content.querySelectorAll('a[href]').forEach((link) => {
    const label = clean(link.textContent);
    if (!label) return;
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = link.getAttribute('href');
    a.textContent = label;
    p.appendChild(a);
    nodes.push(p);
  });

  const cells = [];
  if (nodes.length) {
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(' field:text '));
    nodes.forEach((n) => frag.appendChild(n));
    cells.push([frag]);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'callout', cells });
  element.replaceWith(block);
}
