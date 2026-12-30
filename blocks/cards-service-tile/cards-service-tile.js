import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * Scroll entrance: cards start offset/transparent only once the observer is
 * running and the user has no reduced-motion preference. Without
 * IntersectionObserver (or if setup fails) the cards simply stay visible.
 */
function setupReveal(block) {
  if (!('IntersectionObserver' in window)) return;
  const motionOk = window.matchMedia('(prefers-reduced-motion: no-preference)');
  if (!motionOk.matches) return;
  const cards = [...block.querySelectorAll('.cards-service-tile-card')];
  if (!cards.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('cards-service-tile-card-in');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1 });

  cards.forEach((card) => observer.observe(card));
  block.classList.add('cards-service-tile-reveal');

  // If the preference changes to reduce, show everything immediately.
  motionOk.addEventListener('change', () => {
    if (motionOk.matches) return;
    observer.disconnect();
    cards.forEach((card) => card.classList.add('cards-service-tile-card-in'));
  });
}

/**
 * Source icons are inline SVGs coloured with currentColor (purple at rest,
 * primary blue on tile hover). Ours are monochrome same-origin SVG files, so
 * paint them through a CSS mask filled with currentColor. Only same-origin
 * SVGs are tinted (mask images are CORS-fetched); everything else, and any
 * browser without mask support, keeps the plain <img>.
 */
function tintIcons(ul) {
  if (!window.CSS?.supports?.('mask-image', 'none')) return;
  ul.querySelectorAll('.cards-service-tile-card-icon').forEach((cell) => {
    const img = cell.querySelector('picture > img');
    if (!img) return;
    let url;
    try {
      url = new URL(img.getAttribute('src'), window.location.href);
    } catch (e) {
      return;
    }
    if (url.origin !== window.location.origin || !/\.svg$/i.test(url.pathname)) return;
    const safe = url.href.replace(/["'()\\\s]/g, (c) => encodeURIComponent(c));
    cell.style.setProperty('--cards-service-tile-icon', `url("${safe}")`);
    cell.classList.add('cards-service-tile-card-icon-tinted');
  });
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-service-tile-card';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);

    [...li.children].forEach((cell) => {
      if (cell.children.length === 1 && cell.querySelector('picture')) {
        cell.className = 'cards-service-tile-card-icon';
      } else if (!cell.textContent.trim() && !cell.querySelector('picture')) {
        cell.remove();
      } else {
        cell.className = 'cards-service-tile-card-body';
      }
    });

    // The authored link becomes the tile itself (title + arrow inside one link).
    const link = li.querySelector('a[href]');
    if (link) {
      li.classList.add('cards-service-tile-card-linked');
      const label = link.textContent.trim();
      const body = li.querySelector('.cards-service-tile-card-body');
      const heading = body && body.querySelector('h2, h3, h4, h5, h6, strong');

      const wrapper = link.closest('p');
      link.remove();
      if (wrapper && !wrapper.textContent.trim() && !wrapper.querySelector('picture')) {
        wrapper.remove();
      }
      link.classList.remove('button', 'primary', 'secondary');
      link.closest('.button-container')?.classList.remove('button-container');
      link.className = 'cards-service-tile-card-link';
      link.removeAttribute('aria-label');

      // When the link text is the tile title (no heading), show it as the title.
      let arrowText = label;
      if (!heading && body && label && label !== '\u2192') {
        const titleEl = document.createElement('p');
        titleEl.className = 'cards-service-tile-card-title';
        titleEl.textContent = label;
        body.prepend(titleEl);
        arrowText = '\u2192';
      }
      heading?.classList.add('cards-service-tile-card-title');

      const arrow = document.createElement('span');
      arrow.className = 'cards-service-tile-card-arrow';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = arrowText || '\u2192';

      link.replaceChildren(...li.children, arrow);
      li.append(link);
    }
    ul.append(li);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '96' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });

  tintIcons(ul);
  block.replaceChildren(ul);
  setupReveal(block);
}
