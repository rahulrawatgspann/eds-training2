import { moveInstrumentation } from '../../scripts/scripts.js';

function isAllLinks(list) {
  const items = [...list.children];
  return items.length > 0 && items.every((item) => {
    const link = item.querySelector('a');
    return link && item.textContent.trim() === link.textContent.trim();
  });
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-segment-card';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (!div.textContent.trim()) div.remove();
      else div.className = 'cards-segment-card-body';
    });

    li.querySelectorAll('.cards-segment-card-body').forEach((body) => {
      body.querySelector('h1, h2, h3, h4, h5, h6')?.classList.add('cards-segment-title');
      const lists = [...body.querySelectorAll(':scope > ul, :scope > ol')];
      lists.forEach((list, index) => {
        const label = list.previousElementSibling;
        if (label && /^(P|H[3-6])$/.test(label.tagName) && !label.classList.contains('cards-segment-title')) {
          label.classList.add('cards-segment-label');
        }
        const isLast = index === lists.length - 1 && lists.length > 1;
        list.classList.add(isLast || isAllLinks(list) ? 'cards-segment-pills' : 'cards-segment-list');
      });
    });
    ul.append(li);
  });
  block.replaceChildren(ul);
}
