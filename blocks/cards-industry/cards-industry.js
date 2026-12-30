import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

/*
 * Cards Industry
 * Each row is one segment card; one cell of rich text:
 *  heading (title), intro paragraph(s), then labelled lists, e.g.
 *  "Challenges we solve" + bulleted list, "Key solutions" + list.
 *  A list whose items are links (or every list after the first) renders as pills.
 * An optional leading image cell is kept as the card image.
 */

function decorateCardBody(body) {
  const lists = [...body.querySelectorAll(':scope > ul, :scope > ol')];
  lists.forEach((list, i) => {
    const items = [...list.children];
    const linkItems = items.filter((li) => li.querySelector('a'));
    const isPills = items.length > 0 && (linkItems.length === items.length || i > 0);
    list.classList.add(isPills ? 'cards-industry-pills' : 'cards-industry-list');
    if (isPills) {
      list.querySelectorAll('a').forEach((a) => {
        a.classList.remove('button', 'primary', 'secondary');
        a.closest('.button-container')?.classList.remove('button-container');
      });
    }
    const prev = list.previousElementSibling;
    if (prev && /^(P|H4|H5|H6)$/.test(prev.tagName)) prev.classList.add('cards-industry-label');
  });
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) {
        div.className = 'cards-industry-card-image';
      } else {
        div.className = 'cards-industry-card-body';
        decorateCardBody(div);
      }
    });
    ul.append(li);
  });
  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, optimizedPic.querySelector('img'));
    img.closest('picture').replaceWith(optimizedPic);
  });
  block.replaceChildren(ul);
}
