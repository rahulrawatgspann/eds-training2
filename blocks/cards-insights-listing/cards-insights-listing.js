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
        prev.classList.add(isBadge ? 'cards-insights-listing-badge' : 'cards-insights-listing-tag');
        if (isBadge) li.classList.add('cards-insights-listing-card-featured');
        if (!isBadge && !li.dataset.tag) {
          li.dataset.tag = prev.textContent.trim().toLowerCase();
          // content-type tag, matched by the insights-filter "type" key
          li.dataset.type = li.dataset.tag;
        }
      }
      prev = prev.previousElementSibling;
    }
    heading.classList.add('cards-insights-listing-title');
  }
  // a final paragraph holding only a link is the call to action
  const last = body.lastElementChild;
  const link = last?.querySelector('a');
  if (last && last.tagName === 'P' && link && last.textContent.trim() === link.textContent.trim()) {
    last.classList.add('cards-insights-listing-cta');
    link.classList.remove('button');
    last.classList.remove('button-container');
    link.removeAttribute('title');
    const arrow = document.createElement('span');
    arrow.className = 'cards-insights-listing-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '\u2192';
    link.append(' ', arrow);
  }
  body.querySelectorAll(':scope > p:not([class])').forEach((p) => p.classList.add('cards-insights-listing-excerpt'));
}

/**
 * The whole card is the link target, as on the source (a.resource-card-link).
 * The call-to-action anchor becomes a plain label inside the card link.
 * Skipped in the Universal Editor so card fields stay individually selectable.
 */
function linkCard(li) {
  const cta = li.querySelector('.cards-insights-listing-cta a[href]');
  if (!cta || li.hasAttribute('data-aue-resource')) return;
  const cardLink = document.createElement('a');
  cardLink.className = 'cards-insights-listing-card-link';
  cardLink.href = cta.getAttribute('href');
  ['target', 'rel'].forEach((attr) => {
    if (cta.hasAttribute(attr)) cardLink.setAttribute(attr, cta.getAttribute(attr));
  });
  const label = document.createElement('span');
  label.className = 'cards-insights-listing-readmore';
  while (cta.firstChild) label.append(cta.firstChild);
  cta.replaceWith(label);
  while (li.firstChild) cardLink.append(li.firstChild);
  li.append(cardLink);
}

/**
 * Scroll-in reveal (source animate-ready -> animate-in: fade + 30px rise, 0.6s ease).
 * Cards stay visible unless IntersectionObserver is available and motion is allowed.
 */
function revealOnScroll(block, cards) {
  if (!('IntersectionObserver' in window)) return;
  if (!window.matchMedia?.('(prefers-reduced-motion: no-preference)').matches) return;
  if (block.closest('[data-aue-resource]') || block.querySelector('[data-aue-resource]')) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1 });
  block.classList.add('cards-insights-listing-animate');
  cards.forEach((card) => observer.observe(card));
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-insights-listing-list';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-insights-listing-card';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) div.className = 'cards-insights-listing-card-image';
      else if (!div.textContent.trim() && !div.querySelector('picture')) div.remove();
      else div.className = 'cards-insights-listing-card-body';
    });
    const body = li.querySelector('.cards-insights-listing-card-body');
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

  const cards = [...ul.children];
  cards.forEach(linkCard);
  block.replaceChildren(ul);
  revealOnScroll(block, cards);
}
