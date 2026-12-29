import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * Service cards: text-only items with a heading, description and a
 * "Learn More" link, laid out in a grid.
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    moveInstrumentation(row, li);
    const body = document.createElement('div');
    body.className = 'cards-services-card-body';
    [...row.children].forEach((cell) => {
      while (cell.firstChild) body.append(cell.firstChild);
    });
    const links = body.querySelectorAll('a');
    const cta = links[links.length - 1];
    if (cta) (cta.closest('p') || cta).classList.add('cards-services-card-cta');
    li.append(body);
    ul.append(li);
  });
  block.replaceChildren(ul);
}
