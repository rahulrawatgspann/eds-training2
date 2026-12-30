import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

const BADGE_TEXT = /^featured$/i;

function optimizePictures(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });
}

/**
 * Tag the parts of a card body: eyebrow tag (text before the heading),
 * a "Featured" badge paragraph, and the trailing call-to-action link.
 */
function decorateBody(body, li) {
  const children = [...body.children];
  const headingIndex = children.findIndex((el) => /^H[1-6]$/.test(el.tagName));

  children.forEach((el, i) => {
    if (el.tagName !== 'P') return;
    const text = el.textContent.trim();
    if (BADGE_TEXT.test(text)) {
      el.className = 'cards-article-card-badge';
      li.classList.add('cards-article-card-featured');
      li.prepend(el);
      return;
    }
    if (headingIndex > -1 && i < headingIndex && !el.querySelector('a, picture')) {
      el.classList.add('cards-article-card-tag');
    }
  });

  const last = body.lastElementChild;
  if (last && last.querySelector('a') && last.textContent.trim() === last.querySelector('a').textContent.trim()) {
    last.classList.add('cards-article-card-cta');
  }
}

function buildCarousel(block, ul) {
  const viewport = document.createElement('div');
  viewport.className = 'cards-article-viewport';
  viewport.append(ul);

  const nav = document.createElement('div');
  nav.className = 'cards-article-nav';
  const prev = document.createElement('button');
  prev.type = 'button';
  prev.className = 'cards-article-prev';
  prev.setAttribute('aria-label', 'Previous cards');
  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'cards-article-next';
  next.setAttribute('aria-label', 'Next cards');
  nav.append(prev, next);

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const step = () => {
    const card = ul.querySelector('li');
    if (!card) return ul.clientWidth;
    const gap = parseFloat(getComputedStyle(ul).columnGap) || 0;
    return card.getBoundingClientRect().width + gap;
  };
  // a button that becomes disabled while focused would drop focus to <body>
  const setDisabled = (button, disabled, other) => {
    if (disabled && document.activeElement === button && !other.disabled) other.focus();
    button.disabled = disabled;
  };
  const update = () => {
    const max = ul.scrollWidth - ul.clientWidth - 1;
    setDisabled(prev, ul.scrollLeft <= 0, next);
    setDisabled(next, ul.scrollLeft >= max, prev);
    nav.hidden = max <= 0;
  };
  const slide = (dir) => {
    ul.scrollBy({ left: dir * step(), behavior: reducedMotion.matches ? 'auto' : 'smooth' });
  };

  prev.addEventListener('click', () => slide(-1));
  next.addEventListener('click', () => slide(1));
  ul.addEventListener('scroll', update, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(update).observe(ul);
  else window.addEventListener('resize', update);

  // arrows sit above the track, so they come first in reading/focus order too
  block.replaceChildren(nav, viewport);
  requestAnimationFrame(update);
}

/**
 * carousel: split a trailing arrow ("Read More →") into its own element so it
 * can slide on card hover.
 */
function decorateCtaArrow(ul) {
  ul.querySelectorAll('.cards-article-card-cta a').forEach((a) => {
    if (a.querySelector('.cards-article-card-cta-arrow')) return;
    const text = a.lastChild;
    if (!text || text.nodeType !== Node.TEXT_NODE) return;
    const match = text.textContent.match(/^(.*?)\s*([→›»])\s*$/s);
    if (!match) return;
    const [, label, glyph] = match;
    text.textContent = `${label} `;
    const arrow = document.createElement('span');
    arrow.className = 'cards-article-card-cta-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = glyph;
    a.append(arrow);
  });
}

/**
 * image-link: the whole card is the CTA link (stretched via CSS). The link label
 * gets its own element so it can scale on hover without making the link the
 * containing block of the stretched overlay.
 */
function decorateImageLink(ul) {
  ul.querySelectorAll('.cards-article-card-cta a').forEach((a) => {
    if (a.querySelector('.cards-article-card-cta-label')) return;
    const label = document.createElement('span');
    label.className = 'cards-article-card-cta-label';
    while (a.firstChild) label.append(a.firstChild);
    a.append(label);
  });
}

/**
 * Scroll-in entrance (source animate-ready -> animate-in). Cards stay visible
 * unless the observer is available and motion is allowed.
 */
function observeReveal(block, ul, threshold = 0.1, only = null) {
  if (!('IntersectionObserver' in window) || block.classList.contains('cards-article-reveal')) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cards = only || [...ul.querySelectorAll(':scope > li')];
  if (!cards.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('cards-article-card-in');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -50px 0px', threshold });
  block.classList.add('cards-article-reveal');
  cards.forEach((card) => observer.observe(card));
}

/**
 * light: source .leader-card. Tag the role line (first paragraph after the
 * name) and split the CTA arrow so it can slide on card hover.
 */
function decorateLight(ul) {
  decorateCtaArrow(ul);
  ul.querySelectorAll('.cards-article-card-body').forEach((body) => {
    const heading = body.querySelector('h2, h3, h4');
    if (!heading) return;
    const role = [...body.querySelectorAll('p:not(.cards-article-card-cta)')]
      .find((p) => heading.compareDocumentPosition(p) === Node.DOCUMENT_POSITION_FOLLOWING);
    if (role) role.classList.add('cards-article-card-role');
  });
}

// source listing animates its first page of cards only; later cards keep the hover lift
const FEATURED_REVEAL_BATCH = 12;

/**
 * featured-badge: source .resources-grid / .resource-card. The whole card is one
 * link (like the source <a class="resource-card-link">); the CTA link becomes its
 * label so links never nest. The "Featured" pill sits on the image.
 */
function decorateFeatured(block, ul) {
  decorateCtaArrow(ul);
  const cards = [...ul.querySelectorAll(':scope > li')];
  cards.forEach((li, i) => {
    if (i < FEATURED_REVEAL_BATCH) li.classList.add('cards-article-card-batch');
    const image = li.querySelector('.cards-article-card-image');
    const badge = li.querySelector(':scope > .cards-article-card-badge');
    if (badge && image) image.prepend(badge);

    const cta = li.querySelector('.cards-article-card-cta a[href]');
    if (!cta || li.querySelector('.cards-article-card-link')) return;
    const link = document.createElement('a');
    link.className = 'cards-article-card-link';
    link.href = cta.href;
    ['target', 'rel'].forEach((attr) => {
      if (cta.hasAttribute(attr)) link.setAttribute(attr, cta.getAttribute(attr));
    });
    const label = document.createElement('span');
    label.className = 'cards-article-card-cta-label';
    moveInstrumentation(cta, label);
    while (cta.firstChild) label.append(cta.firstChild);
    cta.replaceWith(label);
    while (li.firstChild) link.append(li.firstChild);
    li.append(link);
  });
  observeReveal(block, ul, 0.1, cards.filter((li) => li.classList.contains('cards-article-card-batch')));
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-article-list';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-article-card';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((cell) => {
      if (cell.children.length === 1 && cell.querySelector('picture')) {
        cell.className = 'cards-article-card-image';
      } else if (!cell.textContent.trim() && !cell.querySelector('picture')) {
        cell.remove();
      } else {
        cell.className = 'cards-article-card-body';
        decorateBody(cell, li);
      }
    });
    if (li.querySelector('.cards-article-card-image')) li.classList.add('cards-article-card-has-image');
    ul.append(li);
  });

  optimizePictures(ul);

  if (block.classList.contains('featured-badge') && !ul.querySelector('.cards-article-card-featured')) {
    const first = ul.querySelector('li');
    if (first) {
      const badge = document.createElement('p');
      badge.className = 'cards-article-card-badge';
      badge.textContent = 'Featured';
      first.classList.add('cards-article-card-featured');
      first.prepend(badge);
    }
  }

  if (block.classList.contains('carousel')) {
    decorateCtaArrow(ul);
    buildCarousel(block, ul);
    // threshold 0: the peeking next card fades in as soon as any of it shows
    observeReveal(block, ul, 0);
  } else {
    block.replaceChildren(ul);
  }

  if (block.classList.contains('image-link')) {
    decorateImageLink(ul);
    observeReveal(block, ul);
  }

  if (block.classList.contains('featured-badge') && !block.classList.contains('carousel')) {
    decorateFeatured(block, ul);
  }

  if (block.classList.contains('light')) decorateLight(ul);
}
