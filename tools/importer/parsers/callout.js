/* eslint-disable */
/* global WebImporter */

/**
 * Parser: callout
 * Source: #connect div.connect-cta-card (h3 + p + "Contact Us" link)
 * Block model: text (richtext), link (aem-content) + linkText (collapsed into link)
 * Row 1: [heading + text] ; Row 2: [link]
 */
export default function parse(element, { document }) {
  const cells = [];
  const root = element.querySelector('.connect-cta-content') || element;
  const link = root.querySelector('a[href]');

  const textNodes = [];
  [...root.querySelectorAll('h1, h2, h3, h4, h5, h6, p')].forEach((el) => {
    if (link && el.contains(link)) return;
    const txt = el.textContent.replace(/\s+/g, ' ').trim();
    if (!txt) return;
    const n = document.createElement(el.tagName.toLowerCase());
    n.textContent = txt;
    textNodes.push(n);
  });

  if (textNodes.length) {
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(' field:text '));
    textNodes.forEach((n) => frag.appendChild(n));
    cells.push([frag]);
  } else {
    cells.push(['']);
  }

  if (link) {
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(' field:link '));
    const a = document.createElement('a');
    a.href = link.getAttribute('href');
    a.textContent = link.textContent.replace(/\s+/g, ' ').trim();
    frag.appendChild(a);
    cells.push([frag]);
  } else {
    cells.push(['']);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'callout', cells });
  element.replaceWith(block);
}
