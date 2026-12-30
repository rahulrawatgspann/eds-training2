import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

/*
 * Cards Location
 * Each row is one office / location card:
 *  - optional image cell: icon (used by the `shadow` variant)
 *  - text cell: heading (city), company line, address lines, phone (tel: link),
 *    "Get Directions" link (external map links open in a new tab)
 * Variant `shadow`: icon + heading + bulleted list in raised cards.
 */

function decorateBody(body) {
  // Tag the company line and the optional "(Formerly ...)" line by position here, so the
  // CSS doesn't need positional selectors (they break in the quick-edit canvas).
  const paras = [...body.querySelectorAll('p')];
  if (paras[0] && !paras[0].querySelector('a, br, picture')) paras[0].classList.add('cards-location-company');
  if (paras[1] && !paras[1].querySelector('a, br, picture')) paras[1].classList.add('cards-location-former');
  body.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href');
    a.classList.remove('button', 'primary', 'secondary');
    a.closest('.button-container')?.classList.remove('button-container');
    if (href.startsWith('tel:')) {
      a.classList.add('cards-location-phone');
      return;
    }
    if (href.startsWith('mailto:')) {
      a.classList.add('cards-location-email');
      return;
    }
    a.classList.add('cards-location-directions');
    try {
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
    } catch (e) {
      // ignore malformed URLs
    }
  });
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-location-list';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-location-card';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) {
        div.className = 'cards-location-card-image';
      } else if (!div.textContent.trim() && !div.querySelector('picture')) {
        div.remove();
      } else {
        div.className = 'cards-location-card-body';
        decorateBody(div);
      }
    });
    ul.append(li);
  });
  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '200' }]);
    moveInstrumentation(img, optimizedPic.querySelector('img'));
    img.closest('picture').replaceWith(optimizedPic);
  });
  block.replaceChildren(ul);
}
