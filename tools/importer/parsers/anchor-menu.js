/* eslint-disable */
/* global WebImporter */

/**
 * Parser: anchor-menu
 * Source: nav.secondary-nav (h2.secondary-nav-title + ul.anchor-menu of #anchor links)
 * Block model: text (richtext) -> one row, one cell: h2 title + ul of links
 */
export default function parse(element, { document }) {
  const nodes = [];

  const title = element.querySelector('.secondary-nav-title, h1, h2, h3, h4, h5, h6');
  if (title && title.textContent.trim()) {
    const h2 = document.createElement('h2');
    h2.textContent = title.textContent.replace(/\s+/g, ' ').trim();
    nodes.push(h2);
  }

  const links = [...element.querySelectorAll('ul.anchor-menu a[href], a.anchor-link[href]')]
    .filter((a, i, arr) => arr.indexOf(a) === i);
  if (links.length) {
    const ul = document.createElement('ul');
    links.forEach((link) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = link.getAttribute('href');
      a.textContent = link.textContent.replace(/\s+/g, ' ').trim();
      li.append(a);
      ul.append(li);
    });
    nodes.push(ul);
  }

  const cells = [];
  if (nodes.length) {
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(' field:text '));
    nodes.forEach((n) => frag.appendChild(n));
    cells.push([frag]);
  } else {
    cells.push(['']);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'anchor-menu', cells });
  element.replaceWith(block);
}
