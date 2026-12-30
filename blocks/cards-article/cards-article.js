import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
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
    // model order is image | link | text: a link-only 2nd cell wraps the card image
    const linkCell = li.children[1];
    const linkEl = linkCell && !linkCell.querySelector('picture') ? linkCell.querySelector('a[href]') : null;
    const imgPic = li.children[0] && li.children[0].querySelector('picture');
    if (linkEl && imgPic && linkCell.querySelectorAll('a').length === 1
      && linkCell.textContent.trim() === linkEl.textContent.trim()) {
      const a = document.createElement('a');
      a.href = linkEl.href;
      if (!a.href.startsWith(window.location.origin)) {
        a.target = '_blank';
        a.rel = 'noopener';
      }
      const alt = imgPic.querySelector('img')?.alt;
      if (alt) a.setAttribute('aria-label', alt);
      imgPic.replaceWith(a);
      a.append(imgPic);
      linkCell.remove();
      li.classList.add('cards-article-card-linked');
    }
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) {
        div.className = 'cards-article-card-image';
      } else if (!div.textContent.trim() && !div.querySelector('picture')) {
        div.remove();
      } else {
        div.className = 'cards-article-card-body';
      }
    });
    const body = li.querySelector('.cards-article-card-body');
    if (body) {
      // a short leading paragraph before the heading is an eyebrow (category | type | date)
      const first = body.firstElementChild;
      if (first && first.tagName === 'P' && first.nextElementSibling?.matches('h1, h2, h3, h4, h5, h6')) {
        first.classList.add('cards-article-eyebrow');
      }
      // a heading that is a link makes the whole card clickable
      const headingLink = body.querySelector('h1 a, h2 a, h3 a, h4 a, h5 a, h6 a');
      if (headingLink) li.classList.add('cards-article-card-linked');
    }
    ul.append(li);
  });
  optimizeImages(ul);
  block.replaceChildren(ul);
}
