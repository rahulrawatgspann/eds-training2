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

const PAGE_SIZE = 12;

/**
 * Infinite scroll, as on the source: show 12 cards, then 12 more each time the end
 * of the list comes into view. Works on the cards the insights-filter leaves visible
 * (data-filtered-out) and starts again at 12 when a filter changes.
 * In the Universal Editor every card stays visible so authors can edit them.
 */
function paginate(block, ul, cards) {
  if (cards.length <= PAGE_SIZE) return;
  if (block.closest('[data-aue-resource]') || block.querySelector('[data-aue-resource]')) return;
  let limit = PAGE_SIZE;
  const sentinel = document.createElement('div');
  sentinel.className = 'cards-insights-listing-sentinel';
  sentinel.setAttribute('aria-hidden', 'true');

  const nearView = () => {
    const { top } = sentinel.getBoundingClientRect();
    return !sentinel.hidden && top < window.innerHeight + 400;
  };
  const update = () => {
    const matching = cards.filter((card) => !card.hasAttribute('data-filtered-out'));
    matching.forEach((card, i) => card.classList.toggle('cards-insights-listing-card-paged', i >= limit));
    cards.filter((card) => card.hasAttribute('data-filtered-out'))
      .forEach((card) => card.classList.remove('cards-insights-listing-card-paged'));
    sentinel.hidden = matching.length <= limit;
  };
  const showMore = () => {
    limit += PAGE_SIZE;
    update();
  };

  // One batch each time the end of the list comes near: edge-triggered, so content
  // added above the footer (the browser keeps the footer in place) does not load
  // everything at once. A fast scroll (End key, jump to the footer) counts too,
  // since the end of the list is then above the viewport.
  let wasNear = false;
  let queued = false;
  const check = () => {
    queued = false;
    const near = nearView();
    if (near && !wasNear) showMore();
    wasNear = near;
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(check);
  };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue, { passive: true });

  document.addEventListener('insights-filter:change', () => {
    limit = PAGE_SIZE;
    update();
    wasNear = nearView();
  });

  ul.after(sentinel);
  update();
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
  paginate(block, ul, cards);
  revealOnScroll(block, cards);
}
