import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * Mark the trailing link-only paragraph of a card body as its call to action.
 * @param {Element} body card body cell
 */
function decorateBody(body) {
  const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading) heading.classList.add('cards-feature-title');
  const paragraphs = [...body.querySelectorAll(':scope > p')];
  const last = paragraphs[paragraphs.length - 1];
  const link = last && last.querySelector('a');
  if (link && last.textContent.trim() === link.textContent.trim()) {
    last.classList.add('cards-feature-cta');
    last.classList.remove('button-container');
    link.classList.remove('button');
  }
}

/**
 * Scroll-in reveal per card (source: animate-ready / animate-in, fade + 30px rise, 0.6s ease).
 * Cards stay visible without IntersectionObserver, if JS fails or under reduced motion,
 * and reveal at once when they receive keyboard focus.
 * @param {Element[]} items cards
 */
function setupReveal(items) {
  if (!('IntersectionObserver' in window)) return;
  if (!window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      entry.target.classList.add('cards-feature-in');
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -100px 0px' });
  items.forEach((item) => {
    item.classList.add('cards-feature-reveal');
    observer.observe(item);
    // keyboard focus must never land on a still-hidden card
    item.addEventListener('focusin', () => {
      observer.unobserve(item);
      item.classList.add('cards-feature-in');
    }, { once: true });
  });
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-feature-list';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-feature-card';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) {
        div.className = 'cards-feature-image';
      } else if (!div.textContent.trim() && !div.querySelector('picture')) {
        div.remove();
      } else {
        div.className = 'cards-feature-body';
        decorateBody(div);
      }
    });
    if (li.querySelector('.cards-feature-image')) li.classList.add('cards-feature-has-image');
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
  if (block.classList.contains('light')) setupReveal([...ul.children]);
}
