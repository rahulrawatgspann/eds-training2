import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * Insight cards: image, optional eyebrow tag (e.g. "Case Study"),
 * then a body cell with heading, teaser text and a "Read More" link.
 * Authored cells per item: [image] [tag] [body] (tag optional).
 *
 * Cards sit in a horizontal track (3 visible on desktop) scrolled by
 * prev/next buttons. As on the source, the whole card is one link: the
 * authored "Read More" anchor becomes the card wrapper and its text stays
 * as the visual "Read More →" label.
 */

function chevron(d) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '20');
  svg.setAttribute('height', '20');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', d);
  svg.append(path);
  return svg;
}

function navButton(className, label, d, listId) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.setAttribute('aria-label', label);
  button.setAttribute('aria-controls', listId);
  button.append(chevron(d));
  return button;
}

function buildCard(row) {
  const li = document.createElement('li');
  li.className = 'cards-insights-card';
  moveInstrumentation(row, li);
  const cells = [...row.children];
  const imageCell = cells.find((c) => c.querySelector('picture') && !c.querySelector('h1, h2, h3, h4, h5, h6'));
  const rest = cells.filter((c) => c !== imageCell && (c.textContent.trim() || c.querySelector('picture')));
  const bodyCell = rest.length ? rest[rest.length - 1] : null;
  const tagCell = rest.length > 1 ? rest[0] : null;

  const parts = [];
  if (imageCell) {
    imageCell.className = 'cards-insights-card-image';
    parts.push(imageCell);
  }
  const body = document.createElement('div');
  body.className = 'cards-insights-card-body';
  if (tagCell && tagCell.textContent.trim()) {
    const tag = document.createElement('p');
    tag.className = 'cards-insights-card-tag';
    moveInstrumentation(tagCell, tag);
    tag.textContent = tagCell.textContent.trim();
    body.append(tag);
  }

  let link = null;
  if (bodyCell) {
    moveInstrumentation(bodyCell, body);
    while (bodyCell.firstChild) body.append(bodyCell.firstChild);
    const links = [...body.querySelectorAll('a[href]')];
    link = links[links.length - 1] || null;
    body.querySelectorAll('p').forEach((p) => {
      if (!p.classList.contains('cards-insights-card-tag') && !p.contains(link) && p.textContent.trim()) {
        p.classList.add('cards-insights-card-excerpt');
      }
    });
  }
  parts.push(body);

  if (link) {
    // the authored anchor becomes the card-wrapping link; its text stays as the label
    const ctaWrap = link.closest('p') || document.createElement('p');
    ctaWrap.classList.remove('button-container', 'button-wrapper');
    ctaWrap.classList.add('cards-insights-card-cta');
    const label = document.createElement('span');
    label.className = 'cards-insights-card-readmore';
    label.textContent = `${link.textContent.trim()} `;
    const arrow = document.createElement('span');
    arrow.className = 'cards-insights-card-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '\u2192';
    label.append(arrow);
    link.replaceWith(label);
    if (!body.contains(ctaWrap)) {
      ctaWrap.append(label);
      body.append(ctaWrap);
    }
    link.className = 'cards-insights-card-link';
    if (link.title === link.textContent.trim()) link.removeAttribute('title');
    link.replaceChildren(...parts);
    li.append(link);
  } else {
    const wrap = document.createElement('div');
    wrap.className = 'cards-insights-card-link';
    wrap.append(...parts);
    li.append(wrap);
  }
  return li;
}

/**
 * Scroll-in reveal (source: each card fades in, opacity 0 -> 1, translateY 30px -> 0,
 * 0.6s, when it enters the viewport; cards off the track reveal when paged in).
 * Fail-safe: cards are only hidden once the observer is armed (the hidden state is
 * CSS-gated to prefers-reduced-motion: no-preference), focus reveals a card at once,
 * and everything is revealed if the observer never reports.
 */
function setupReveal(block, list) {
  if (!('IntersectionObserver' in window)) return;
  const cards = [...list.querySelectorAll('.cards-insights-card')];
  if (!cards.length) return;

  const show = (card) => card.classList.add('cards-insights-card-visible');
  let reported = false;
  let observer;
  try {
    observer = new IntersectionObserver((entries) => {
      reported = true;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        show(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.2 });
    cards.forEach((card) => observer.observe(card));
  } catch (e) {
    return;
  }
  block.classList.add('cards-insights-reveal');

  const revealAll = () => {
    cards.forEach(show);
    observer.disconnect();
  };
  // the observer always delivers an initial report; if it never does, show everything
  setTimeout(() => { if (!reported) revealAll(); }, 1500);
  list.addEventListener('focusin', (e) => {
    const card = e.target.closest('.cards-insights-card');
    if (card) {
      show(card);
      observer.unobserve(card);
    }
  });
}

let instance = 0;
export default async function decorate(block) {
  instance += 1;
  const listId = `cards-insights-list-${instance}`;

  const list = document.createElement('ul');
  list.className = 'cards-insights-list';
  list.id = listId;
  [...block.children].forEach((row) => list.append(buildCard(row)));

  list.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, optimizedPic.querySelector('img'));
    img.closest('picture').replaceWith(optimizedPic);
  });

  const controls = document.createElement('div');
  controls.className = 'cards-insights-controls';
  const prev = navButton('cards-insights-prev', 'Previous', 'M15 18l-6-6 6-6', listId);
  const next = navButton('cards-insights-next', 'Next', 'M9 18l6-6-6-6', listId);
  controls.append(prev, next);

  block.replaceChildren(controls, list);

  // as on the source, the controls sit at the right of the section heading when the
  // block directly follows a heading in default content (CSS places them on desktop)
  const header = block.parentElement?.previousElementSibling;
  const hasHeader = !!header?.matches('.default-content-wrapper')
    && !!header.querySelector('h1, h2, h3, h4, h5, h6');
  block.classList.toggle('cards-insights-nav-header', hasHeader);

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  setupReveal(block, list);

  const update = () => {
    const max = list.scrollWidth - list.clientWidth;
    const overflow = max > 1;
    controls.hidden = !overflow;
    // aria-disabled (not disabled) keeps keyboard focus on the button at either end
    prev.setAttribute('aria-disabled', String(!overflow || list.scrollLeft <= 1));
    next.setAttribute('aria-disabled', String(!overflow || list.scrollLeft >= max - 1));
  };

  const step = () => {
    const card = list.querySelector('.cards-insights-card');
    if (!card) return list.clientWidth;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    return card.getBoundingClientRect().width + gap;
  };

  controls.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button || button.getAttribute('aria-disabled') === 'true') return;
    const dir = button === prev ? -1 : 1;
    list.scrollBy({ left: dir * step(), behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  });

  let frame = 0;
  list.addEventListener('scroll', () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  }, { passive: true });
  if (window.ResizeObserver) new ResizeObserver(update).observe(list);
  else window.addEventListener('resize', update);
  update();
}
