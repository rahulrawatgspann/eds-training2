/* eslint-disable */
/* global WebImporter */

/**
 * Parser for anchor-nav (page sub-navigation bar with in-page jump links).
 * Source: https://www.gspann.com/services/application-services-and-modernization
 * Selector: nav.secondary-nav
 * Model (xwalk): block field "title" (text) + anchor-nav-link items with "label" (text)
 *   and "target" (text, the section anchor without #).
 */
export default function parse(element, { document }) {
  const field = (name, value) => {
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${name} `));
    frag.appendChild(document.createTextNode(value));
    return frag;
  };

  const titleEl = element.querySelector('.secondary-nav-title, h1, h2, h3');
  const title = titleEl ? titleEl.textContent.trim() : '';

  const cells = [[title ? field('title', title) : '']];

  Array.from(element.querySelectorAll('a[href*="#"]')).forEach((a) => {
    const label = a.textContent.trim();
    const target = (a.getAttribute('href') || '').replace(/^.*#/, '').trim();
    if (!label || !target) return;
    cells.push([field('label', label), field('target', target)]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'anchor-nav', cells });
  element.replaceWith(block);
}
