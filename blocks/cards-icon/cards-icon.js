import { createOptimizedPicture, decorateIcons } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * Turns an authored `:icon-name:` token (the icon field) into an icon span
 * that decorateIcons resolves to /icons/icon-name.svg.
 * @param {Element} div the cell
 */
function decorateIconToken(div) {
  const match = div.textContent.trim().match(/^:([a-z0-9-]+):$/);
  if (!match || div.querySelector('picture, img, .icon')) return;
  const span = document.createElement('span');
  span.className = `icon icon-${match[1]}`;
  const p = div.querySelector('p') || div;
  p.replaceChildren(span);
}

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '200' }]);
    moveInstrumentation(img, optimizedPic.querySelector('img'));
    img.closest('picture').replaceWith(optimizedPic);
  });
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      decorateIconToken(div);
      const onlyMedia = div.children.length === 1
        && (div.querySelector('picture') || div.querySelector('.icon') || div.querySelector('img'));
      if (onlyMedia && !div.textContent.trim()) {
        div.className = 'cards-icon-card-icon';
      } else if (!div.textContent.trim()) {
        div.remove();
      } else {
        div.className = 'cards-icon-card-body';
      }
    });
    if (!li.querySelector('.cards-icon-card-icon')) li.classList.add('cards-icon-card-no-icon');
    ul.append(li);
  });
  decorateIcons(ul);
  optimizeImages(ul);
  block.replaceChildren(ul);
}
