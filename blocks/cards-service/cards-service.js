import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * Make the whole tile the link (source: a.service-card wrapping icon, title and arrow).
 * The authored arrow link is reused so its href and attributes are kept; its "→" text
 * becomes a decorative arrow, so the link's accessible name is the tile title.
 * @param {Element} li tile
 * @param {Element} body card body cell
 */
function decorateLink(li, body) {
  const link = body.querySelector('a[href]');
  if (!link) return;
  const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading?.contains(link)) {
    // a linked title: unwrap it so the tile link holds the title text
    link.replaceWith(...link.childNodes);
  } else {
    const holder = link.closest('p');
    link.remove();
    if (holder && !holder.textContent.trim() && !holder.querySelector('img, picture')) holder.remove();
  }
  link.className = 'cards-service-link';
  const arrow = document.createElement('span');
  arrow.className = 'cards-service-arrow';
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '\u2192';
  link.replaceChildren(...li.children, arrow);
  li.append(link);
}

/**
 * Scroll-in reveal per tile (source: animate-ready / animate-in, fade + 30px rise, 0.6s ease).
 * Tiles stay visible without IntersectionObserver, if JS fails or under reduced motion.
 * @param {Element[]} items tiles
 */
function setupReveal(items) {
  if (!('IntersectionObserver' in window)) return;
  if (!window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      entry.target.classList.add('cards-service-in');
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -100px 0px' });
  items.forEach((item) => {
    item.classList.add('cards-service-reveal');
    observer.observe(item);
  });
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-service-list';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-service-card';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture, .icon')) {
        div.className = 'cards-service-icon';
      } else if (!div.textContent.trim() && !div.querySelector('picture, .icon')) {
        div.remove();
      } else {
        div.className = 'cards-service-body';
      }
    });

    const body = li.querySelector('.cards-service-body');
    if (body) {
      body.querySelector('h1, h2, h3, h4, h5, h6')?.classList.add('cards-service-title');
      decorateLink(li, body);
    }
    ul.append(li);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '96' }]);
    moveInstrumentation(img, optimizedPic.querySelector('img'));
    img.closest('picture').replaceWith(optimizedPic);
  });

  block.replaceChildren(ul);
  setupReveal([...ul.children]);
}
