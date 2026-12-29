import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

const HEADING = 'h1, h2, h3, h4, h5, h6';

function decorateBody(body, li) {
  const heading = body.querySelector(HEADING);
  // short paragraphs before the heading are badges / content-type tags
  if (heading) {
    let prev = heading.previousElementSibling;
    while (prev) {
      if (prev.tagName === 'P' && prev.textContent.trim()) {
        const isBadge = /^featured$/i.test(prev.textContent.trim());
        prev.classList.add(isBadge ? 'cards-insights-badge' : 'cards-insights-tag');
        if (!isBadge && !li.dataset.tag) li.dataset.tag = prev.textContent.trim().toLowerCase();
      }
      prev = prev.previousElementSibling;
    }
    heading.classList.add('cards-insights-title');
  }
  // a final paragraph holding only a link is the call to action
  const last = body.lastElementChild;
  const link = last?.querySelector('a');
  if (last && last.tagName === 'P' && link && last.textContent.trim() === link.textContent.trim()) {
    last.classList.add('cards-insights-cta');
    link.classList.remove('button');
    last.classList.remove('button-container');
    // a trailing arrow ("Get In Touch →") slides on hover
    const text = link.lastChild;
    const arrow = text?.nodeType === Node.TEXT_NODE && text.textContent.match(/\s*(→)\s*$/);
    if (arrow) {
      text.textContent = text.textContent.slice(0, arrow.index);
      const span = document.createElement('span');
      span.className = 'cards-insights-arrow';
      span.setAttribute('aria-hidden', 'true');
      span.textContent = '→';
      link.append(span);
    }
  }
  body.querySelectorAll(':scope > p:not([class])').forEach((p) => p.classList.add('cards-insights-excerpt'));
  // the paragraph right under the title (e.g. a person's role)
  const subtitle = heading?.nextElementSibling;
  if (subtitle?.tagName === 'P') subtitle.classList.add('cards-insights-subtitle');
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-insights-card';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) div.className = 'cards-insights-card-image';
      else if (!div.textContent.trim() && !div.querySelector('picture')) div.remove();
      else div.className = 'cards-insights-card-body';
    });
    const body = li.querySelector('.cards-insights-card-body');
    if (body) decorateBody(body, li);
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
