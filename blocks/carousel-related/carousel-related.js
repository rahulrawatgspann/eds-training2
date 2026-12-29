import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function createButton(className, label, path) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.setAttribute('aria-label', label);
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', '20');
  svg.setAttribute('height', '20');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const shape = document.createElementNS(SVG_NS, 'path');
  shape.setAttribute('d', path);
  svg.append(shape);
  button.append(svg);
  return button;
}

/* wraps a trailing arrow of the card link in a span so it can slide on hover */
function decorateArrow(link) {
  const last = link.lastChild;
  if (!last || last.nodeType !== Node.TEXT_NODE) return;
  const match = last.textContent.match(/^(.*?)(\s*)(→)\s*$/s);
  if (!match) return;
  const arrow = document.createElement('span');
  arrow.className = 'carousel-related-card-arrow';
  arrow.setAttribute('aria-hidden', 'true');
  const [, text, space, symbol] = match;
  arrow.textContent = symbol;
  last.textContent = `${text}${space}`;
  link.append(arrow);
}

/**
 * Fades/slides cards in once when they come into view (source .animate-ready/.animate-in).
 * Only enhances when motion is allowed and IntersectionObserver exists; the hidden state class
 * is added after the observer is created so content stays visible if anything fails.
 * Cards scrolled off horizontally are clipped by the track, so they reveal when slid into view.
 * @param {Element[]} cards The card elements
 * @param {Element} track The scrolling track
 * @returns {Function|null} reveals the cards currently visible in the track
 */
function setupReveal(cards, track) {
  if (!('IntersectionObserver' in window)) return null;
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return null;
  const reveal = (card) => card.classList.add('carousel-related-revealed');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      reveal(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1 });
  cards.forEach((card) => {
    card.classList.add('carousel-related-reveal');
    observer.observe(card);
    // never leave a keyboard-focused card hidden
    card.addEventListener('focusin', () => {
      reveal(card);
      observer.unobserve(card);
    });
  });
  // fallback on slide change: reveal cards inside the track viewport once the page shows it
  return () => {
    const box = track.getBoundingClientRect();
    if (box.bottom < 0 || box.top > window.innerHeight) return;
    cards.forEach((card) => {
      const r = card.getBoundingClientRect();
      if (r.right > box.left + 1 && r.left < box.right - 1) {
        reveal(card);
        observer.unobserve(card);
      }
    });
  };
}

function decorateCard(row, index, total) {
  const li = document.createElement('li');
  li.className = 'carousel-related-card';
  li.setAttribute('aria-label', `${index + 1} of ${total}`);
  moveInstrumentation(row, li);
  while (row.firstElementChild) li.append(row.firstElementChild);
  [...li.children].forEach((div) => {
    if (div.children.length === 1 && div.querySelector('picture')) {
      div.className = 'carousel-related-card-image';
    } else if (!div.textContent.trim() && !div.querySelector('picture')) {
      div.remove();
    } else {
      div.className = 'carousel-related-card-body';
    }
  });

  const body = li.querySelector('.carousel-related-card-body');
  if (body) {
    const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
    let beforeHeading = Boolean(heading);
    [...body.children].forEach((child) => {
      if (child === heading) beforeHeading = false;
      const link = child.querySelector('a');
      const linkOnly = link && child.children.length === 1
        && child.textContent.trim() === link.textContent.trim();
      if (linkOnly) {
        child.classList.add('carousel-related-card-link');
        decorateArrow(link);
      } else if (beforeHeading) {
        // short text before the heading is the content-type tag (e.g. "Blog", "Case Study")
        child.classList.add('carousel-related-card-tag');
      }
    });
  }
  return li;
}

export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;

  // the first row is the header (eyebrow, heading, intro) when it carries no image
  let headerRow = null;
  const firstRow = rows[0];
  const firstHasHeading = firstRow.querySelector('h1, h2, h3, h4, h5, h6');
  if (!firstRow.querySelector('picture') && (rows.length > 1 || firstHasHeading)) headerRow = rows.shift();

  const header = document.createElement('div');
  header.className = 'carousel-related-header';
  const intro = document.createElement('div');
  intro.className = 'carousel-related-intro';
  if (headerRow) {
    moveInstrumentation(headerRow, intro);
    [...headerRow.children].forEach((cell) => {
      while (cell.firstChild) intro.append(cell.firstChild);
    });
    const heading = intro.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading) {
      let prev = heading.previousElementSibling;
      while (prev) {
        prev.classList.add('carousel-related-eyebrow');
        prev = prev.previousElementSibling;
      }
    }
  }
  if (!intro.textContent.trim()) intro.classList.add('carousel-related-intro-empty');

  const cards = rows.filter((row) => row.textContent.trim() || row.querySelector('picture'));
  const track = document.createElement('ul');
  track.className = 'carousel-related-track';
  track.setAttribute('aria-label', intro.querySelector('h1, h2, h3, h4, h5, h6')?.textContent.trim() || 'Related content');
  cards.forEach((row, index) => track.append(decorateCard(row, index, cards.length)));

  track.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, optimizedPic.querySelector('img'));
    img.closest('picture').replaceWith(optimizedPic);
  });

  const controls = document.createElement('div');
  controls.className = 'carousel-related-controls';
  const prev = createButton('carousel-related-prev', 'Previous', 'M15 18l-6-6 6-6');
  const next = createButton('carousel-related-next', 'Next', 'M9 18l6-6-6-6');
  controls.append(prev, next);
  header.append(intro, controls);

  block.replaceChildren(header, track);

  const items = [...track.children];
  const cardStep = () => {
    const first = track.firstElementChild;
    if (!first) return track.clientWidth;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return first.getBoundingClientRect().width + gap;
  };
  const scrollBehavior = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

  const setDisabled = (button, disabled) => {
    button.setAttribute('aria-disabled', disabled ? 'true' : 'false');
  };
  const revealVisible = setupReveal(items, track);

  const update = () => {
    const maxScroll = track.scrollWidth - track.clientWidth;
    setDisabled(prev, track.scrollLeft <= 1);
    setDisabled(next, track.scrollLeft >= maxScroll - 1);
    controls.hidden = maxScroll <= 1;
    const active = Math.round(track.scrollLeft / cardStep());
    items.forEach((item, i) => item.classList.toggle('carousel-related-card-active', i === active));
  };

  const slide = (direction) => {
    track.scrollBy({ left: direction * cardStep(), behavior: scrollBehavior() });
  };
  prev.addEventListener('click', () => {
    if (prev.getAttribute('aria-disabled') !== 'true') slide(-1);
  });
  next.addEventListener('click', () => {
    if (next.getAttribute('aria-disabled') !== 'true') slide(1);
  });

  let settleTimer;
  track.addEventListener('scroll', () => {
    update();
    if (!revealVisible) return;
    clearTimeout(settleTimer);
    settleTimer = setTimeout(revealVisible, 150);
  }, { passive: true });

  if (window.ResizeObserver) new ResizeObserver(update).observe(track);
  else window.addEventListener('resize', update);
  update();
}
