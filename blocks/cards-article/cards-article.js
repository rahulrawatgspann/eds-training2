import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
let instanceCount = 0;

/**
 * Wrap a trailing arrow glyph of the "Read More" link in its own span so it
 * can be nudged on hover without moving the label.
 * @param {HTMLAnchorElement} link CTA link
 */
function decorateArrow(link) {
  const { lastChild: last } = link;
  if (!last || last.nodeType !== Node.TEXT_NODE) return;
  const match = last.textContent.match(/^(.*?)\s*(→)\s*$/s);
  if (!match) return;
  const [, label, glyph] = match;
  last.textContent = label;
  const arrow = document.createElement('span');
  arrow.className = 'cards-article-arrow';
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = glyph;
  link.append(arrow);
}

/**
 * Classify the body of an article card: an optional category tag before the
 * heading, the heading, the description, and a trailing "Read More" link.
 * @param {Element} body card body cell
 */
function decorateBody(body) {
  const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading) {
    heading.classList.add('cards-article-title');
    let prev = heading.previousElementSibling;
    while (prev) {
      if (prev.tagName === 'P' && !prev.querySelector('a')) prev.classList.add('cards-article-tag');
      prev = prev.previousElementSibling;
    }
  }

  const paragraphs = [...body.querySelectorAll(':scope > p')];
  const last = paragraphs[paragraphs.length - 1];
  if (last && last.querySelector('a') && last.textContent.trim() === last.querySelector('a').textContent.trim()) {
    last.classList.add('cards-article-cta');
    last.querySelectorAll('a').forEach((a) => {
      a.classList.remove('button');
      decorateArrow(a);
    });
    last.classList.remove('button-container');
  }

  paragraphs
    .filter((p) => !p.classList.contains('cards-article-tag') && !p.classList.contains('cards-article-cta'))
    .forEach((p) => p.classList.add('cards-article-description'));
}

/**
 * Build a round prev/next control with a chevron icon.
 * @param {'prev'|'next'} dir direction
 * @param {string} controls id of the scroll track
 * @returns {HTMLButtonElement}
 */
function createNavButton(dir, controls) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `cards-article-nav-btn cards-article-${dir}`;
  button.setAttribute('aria-label', dir === 'prev' ? 'Previous' : 'Next');
  button.setAttribute('aria-controls', controls);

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
  path.setAttribute('d', dir === 'prev' ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6');
  svg.append(path);
  button.append(svg);
  return button;
}

/**
 * Horizontal slider: prev/next buttons scroll the track by one card and are
 * disabled at either end.
 * @param {Element} block block element
 * @param {HTMLUListElement} track scroll track
 */
function decorateSlider(block, track) {
  instanceCount += 1;
  track.id = track.id || `cards-article-track-${instanceCount}`;
  const nav = document.createElement('div');
  nav.className = 'cards-article-nav';
  const prev = createNavButton('prev', track.id);
  const next = createNavButton('next', track.id);
  nav.append(prev, next);
  block.prepend(nav);

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const update = () => {
    const max = track.scrollWidth - track.clientWidth;
    const atStart = track.scrollLeft <= 1;
    const atEnd = track.scrollLeft >= max - 1;
    [[prev, atStart], [next, atEnd]].forEach(([btn, disabled]) => {
      // aria-disabled keeps keyboard focus on the button at either end
      btn.setAttribute('aria-disabled', String(disabled));
      btn.classList.toggle('disabled', disabled);
    });
  };

  const step = () => {
    const card = track.querySelector('.cards-article-card');
    if (!card) return track.clientWidth;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return card.getBoundingClientRect().width + gap;
  };

  nav.addEventListener('click', (e) => {
    const btn = e.target.closest('.cards-article-nav-btn');
    if (!btn || btn.classList.contains('disabled')) return;
    const dir = btn === prev ? -1 : 1;
    track.scrollBy({ left: dir * step(), behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  });

  let frame;
  track.addEventListener('scroll', () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  }, { passive: true });

  // block CSS may apply after decorate(); card size changes re-check overflow
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(update);
    observer.observe(track);
    track.querySelectorAll('.cards-article-card').forEach((card) => observer.observe(card));
  } else {
    window.addEventListener('resize', update);
  }
  window.addEventListener('load', update, { once: true });
  update();
}

/**
 * Scroll-in reveal (fade + rise) per card. Cards stay visible when the
 * observer is unsupported; CSS only hides them under no-preference motion.
 * @param {Element} block block element
 */
function decorateReveal(block) {
  if (!('IntersectionObserver' in window)) return;
  const cards = [...block.querySelectorAll('.cards-article-card')];
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  cards.forEach((card) => observer.observe(card));
  block.addEventListener('focusin', (e) => {
    const card = e.target.closest('.cards-article-card');
    if (card) card.classList.add('is-visible');
  });
  block.classList.add('reveal-ready');
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-article-track';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-article-card';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) {
        div.className = 'cards-article-image';
      } else if (!div.textContent.trim() && !div.querySelector('picture')) {
        div.remove();
      } else {
        div.className = 'cards-article-body';
        decorateBody(div);
      }
    });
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
  decorateSlider(block, ul);
  decorateReveal(block);
}
