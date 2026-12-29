/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cards-segment
 * Source: #expertise div.sub-industries-grid (div.sub-industry-card)
 * Item model (cards-segment-card): text (richtext) only — the "no images" cards form,
 * so each card row has a single text cell:
 *   h3 title, p description, h4 "Challenges We Solve" + ul, h4 "Key Solutions" + ul (tags -> pills)
 */
function clean(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

export default function parse(element, { document }) {
  const cells = [];

  let cards = [...element.querySelectorAll(':scope > .sub-industry-card')];
  if (!cards.length) cards = [...element.children];

  cards.forEach((card) => {
    const nodes = [];

    const title = card.querySelector('.sub-industry-card-title, h2, h3');
    if (title && clean(title.textContent)) {
      const h3 = document.createElement('h3');
      h3.textContent = clean(title.textContent);
      nodes.push(h3);
    }

    const desc = card.querySelector('.sub-industry-card-description');
    if (desc && clean(desc.textContent)) {
      const p = document.createElement('p');
      p.textContent = clean(desc.textContent);
      nodes.push(p);
    }

    // challenge / solution groups: h4 label + list (tags become list items)
    card.querySelectorAll('.sub-industry-challenges, .sub-industry-solutions-list').forEach((group) => {
      const label = group.querySelector('h4, h5, h6');
      if (label && clean(label.textContent)) {
        const h4 = document.createElement('h4');
        h4.textContent = clean(label.textContent);
        nodes.push(h4);
      }
      const items = group.querySelector('ul, ol')
        ? [...group.querySelectorAll('li')]
        : [...group.querySelectorAll('.solution-tag')];
      const ul = document.createElement('ul');
      items.forEach((item) => {
        if (!clean(item.textContent)) return;
        const li = document.createElement('li');
        li.textContent = clean(item.textContent);
        ul.append(li);
      });
      if (ul.children.length) nodes.push(ul);
    });

    if (!nodes.length) return;
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(' field:text '));
    nodes.forEach((n) => frag.appendChild(n));
    cells.push([frag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-segment', cells });
  element.replaceWith(block);
}
