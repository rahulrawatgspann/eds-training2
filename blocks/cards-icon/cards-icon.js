import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * cards-icon: each row is one item with an icon cell (picture or icon span)
 * and a body cell (heading, description, optional highlighted note/link).
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-icon-list';

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-icon-item';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);

    [...li.children].forEach((cell) => {
      const onlyIcon = cell.children.length === 1
        && cell.querySelector('picture, .icon')
        && !cell.textContent.trim();
      if (onlyIcon) {
        cell.className = 'cards-icon-icon';
      } else if (!cell.textContent.trim() && !cell.children.length) {
        cell.remove();
      } else {
        cell.className = 'cards-icon-body';
        // a trailing paragraph made entirely of bold text or a link is the item note
        const last = cell.lastElementChild;
        if (last && last !== cell.firstElementChild && last.tagName === 'P') {
          const strong = last.querySelector(':scope > strong, :scope > a, :scope > em');
          if (strong && strong.textContent.trim() === last.textContent.trim()) {
            last.classList.add('cards-icon-note');
          }
        }
      }
    });
    ul.append(li);
  });

  // split a trailing arrow glyph off link text so it can be styled/animated on its own
  ul.querySelectorAll('.cards-icon-body a').forEach((a) => {
    const last = a.lastChild;
    if (!last || last.nodeType !== Node.TEXT_NODE) return;
    const match = last.textContent.match(/^(.*?)\s*(→)\s*$/s);
    if (!match) return;
    const [, label, glyph] = match;
    if (!label.trim()) return;
    last.textContent = `${label} `;
    const arrow = document.createElement('span');
    arrow.className = 'cards-icon-arrow';
    arrow.textContent = glyph;
    a.append(arrow);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '120' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });

  // centered-boxed cards without any call-to-action link use the informational card look
  if (block.classList.contains('centered-boxed') && !ul.querySelector('a[href]')) {
    block.classList.add('cards-icon-info');
  }

  block.replaceChildren(ul);
}
