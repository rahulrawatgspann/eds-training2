import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * Optimizes same-origin, non-SVG images only. Remote or SVG images keep
 * their authored <picture>.
 * @param {Element} root
 */
function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });
}

/**
 * Marks the tag (paragraph before the heading) and the call-to-action
 * (last paragraph that only holds a link) inside a card body.
 * @param {Element} body
 * @returns {HTMLAnchorElement|null} the call-to-action link
 */
function decorateBody(body) {
  const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading) {
    heading.classList.add('cards-resources-card-title');
    const prev = heading.previousElementSibling;
    if (prev && prev.tagName === 'P' && !prev.querySelector('a')) {
      prev.classList.add('cards-resources-card-tag');
    }
  }

  body.querySelectorAll(':scope > p:not([class])').forEach((p) => {
    if (!p.querySelector('a, picture')) p.classList.add('cards-resources-card-text');
  });

  const paragraphs = [...body.querySelectorAll(':scope > p')];
  const last = paragraphs[paragraphs.length - 1];
  if (!last) return null;
  const link = last.querySelector('a');
  if (!link || last.textContent.trim() !== link.textContent.trim()) return null;
  last.className = 'cards-resources-card-cta';
  link.classList.remove('button');
  return link;
}

/**
 * Like the source, the whole card is one link. Only done when the CTA is the
 * card's only link (no nested links); the CTA text becomes the visible label.
 * @param {HTMLLIElement} li
 * @param {HTMLAnchorElement} cta
 */
function linkCard(li, cta) {
  if (li.querySelectorAll('a').length !== 1) return;
  const card = document.createElement('a');
  card.className = 'cards-resources-card-link';
  card.href = cta.href;
  if (cta.title) card.title = cta.title;

  const label = document.createElement('span');
  label.className = 'cards-resources-card-readmore';
  label.textContent = `${cta.textContent.trim()} `;
  const arrow = document.createElement('span');
  arrow.className = 'cards-resources-card-arrow';
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '\u2192';
  label.append(arrow);
  moveInstrumentation(cta, label);
  cta.replaceWith(label);

  card.append(...li.childNodes);
  li.append(card);
}

/**
 * Scroll-in reveal (source: cards fade/slide in as they enter view). Cards
 * are only hidden once the observer is running and motion is allowed, so
 * content stays visible with JS off, without IntersectionObserver, or under
 * reduced motion.
 * @param {Element} block
 * @param {Element[]} cards
 */
function revealCards(block, cards) {
  if (!('IntersectionObserver' in window) || !window.matchMedia) return;
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  try {
    // source reveals once ~175px of the card is in view; the observer sees the
    // card shifted down 30px by the hidden state, so 145px + 30px = 175px.
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('cards-resources-card-in');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -145px 0px' });
    cards.forEach((card) => observer.observe(card));
    block.classList.add('cards-resources-reveal');
  } catch (e) {
    block.classList.remove('cards-resources-reveal');
  }
}

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Builds a 20px chevron icon (stroke = currentColor), as on the source.
 * @param {string} d path data
 * @returns {SVGSVGElement}
 */
function chevron(d) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', '20');
  svg.setAttribute('height', '20');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', d);
  svg.append(path);
  return svg;
}

/**
 * Prev/next buttons that scroll the track by one card. Placed in the block
 * wrapper, right above the track. Ends use aria-disabled (not the disabled
 * attribute) so a focused button keeps focus when it reaches an end.
 * @param {Element} block the scrolling track
 */
function addNav(block) {
  const wrapper = block.parentElement;
  if (!wrapper) return;
  wrapper.querySelectorAll(':scope > .cards-resources-nav').forEach((el) => el.remove());

  if (!block.id) {
    const n = document.querySelectorAll('.cards-resources[id^="cards-resources-track-"]').length;
    block.id = `cards-resources-track-${n + 1}`;
  }

  const nav = document.createElement('div');
  nav.className = 'cards-resources-nav';
  const make = (dir, label, d) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `cards-resources-nav-btn cards-resources-nav-${dir}`;
    btn.dataset.dir = dir === 'prev' ? '-1' : '1';
    btn.setAttribute('aria-label', label);
    btn.setAttribute('aria-controls', block.id);
    btn.append(chevron(d));
    return btn;
  };
  const prev = make('prev', 'Previous', 'M15 18l-6-6 6-6');
  const next = make('next', 'Next', 'M9 18l6-6-6-6');
  nav.append(prev, next);

  const update = () => {
    const max = block.scrollWidth - block.clientWidth;
    nav.hidden = max <= 1;
    prev.setAttribute('aria-disabled', String(block.scrollLeft <= 1));
    next.setAttribute('aria-disabled', String(block.scrollLeft >= max - 1));
  };

  let frame = 0;
  const schedule = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      update();
    });
  };

  nav.addEventListener('click', (e) => {
    const btn = e.target.closest('.cards-resources-nav-btn');
    if (!btn || btn.getAttribute('aria-disabled') === 'true') return;
    const card = block.querySelector('.cards-resources-card');
    if (!card) return;
    const gap = parseFloat(getComputedStyle(block).columnGap) || 0;
    const smooth = window.matchMedia
      && window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
    block.scrollBy({
      left: Number(btn.dataset.dir) * (card.getBoundingClientRect().width + gap),
      behavior: smooth ? 'smooth' : 'auto',
    });
  });

  block.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(block);

  block.before(nav);
  update();
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-resources-list';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-resources-card';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    let cta = null;
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) {
        div.className = 'cards-resources-card-image';
      } else if (!div.textContent.trim() && !div.querySelector('picture')) {
        div.remove();
      } else {
        div.className = 'cards-resources-card-body';
        cta = decorateBody(div) || cta;
      }
    });
    if (cta) linkCard(li, cta);
    ul.append(li);
  });
  optimizeImages(ul);
  block.replaceChildren(ul);
  revealCards(block, [...ul.children]);
  addNav(block);
}
