import { moveInstrumentation } from '../../scripts/scripts.js';

const VALUE_PATTERN = /^([+\-–]?[\d.,]+(?:\s*[-–]\s*[\d.,]+)?)(.*)$/;

/**
 * Wraps a trailing unit (e.g. "+", "%", "Mo", "B USD") of a stat value in its own span.
 * @param {Element} el The element holding the stat value
 */
function splitValue(el) {
  if (el.children.length) return;
  const text = el.textContent.trim();
  const match = text.match(VALUE_PATTERN);
  if (!match || !match[2].trim()) return;
  const number = document.createElement('span');
  number.className = 'cards-stats-number';
  [, number.textContent] = match;
  const suffix = document.createElement('span');
  suffix.className = 'cards-stats-suffix';
  suffix.textContent = match[2].trim();
  el.replaceChildren(number, suffix);
}

/**
 * Fades/slides stat cards in once when they scroll into view (source .animate-ready/.animate-in).
 * Only enhances when motion is allowed and IntersectionObserver exists; the hidden state class
 * is added after the observer is created so content stays visible if anything fails.
 * @param {Element[]} cards The stat card elements
 */
function setupReveal(cards) {
  if (!('IntersectionObserver' in window)) return;
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('cards-stats-revealed');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1 });
  cards.forEach((card) => {
    card.classList.add('cards-stats-reveal');
    observer.observe(card);
  });
}

const COUNT_DURATION = 2000;
const NUMERIC = /^\d{1,3}(?:,\d{3})+(?:\.\d+)?$|^\d+(?:\.\d+)?$/;

/* editing canvases (Universal Editor, framed previews) always show the authored value */
function isEditing() {
  const ueClass = (el) => el && [...el.classList].some((c) => c.startsWith('adobe-ue-'));
  if (ueClass(document.documentElement) || ueClass(document.body)) return true;
  try {
    return window.self !== window.top;
  } catch (e) {
    return true;
  }
}

/**
 * Counts the numeric part of each stat value up from 0 once the block scrolls into view
 * (source .metric-value, linear, about 2s, whole steps). The authored text is left in the DOM
 * until the animation starts and restored exactly at the end, so it stays visible without JS,
 * under reduced motion, in editors and if the observer never fires. Ranges such as "3-6"
 * and other non-numeric values are not animated; suffixes live in their own span.
 * @param {Element} block The block element
 * @param {Element[]} valueEls The stat value elements
 */
function setupCountUp(block, valueEls) {
  if (!('IntersectionObserver' in window) || !window.requestAnimationFrame) return;
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  if (isEditing()) return;

  const targets = valueEls.map((valueEl) => {
    const el = valueEl.querySelector('.cards-stats-number') || (valueEl.children.length ? null : valueEl);
    const text = el?.textContent.trim();
    if (!text || !NUMERIC.test(text)) return null;
    const decimals = (text.split('.')[1] || '').length;
    const format = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: text.includes(','),
    });
    return {
      el, text, end: parseFloat(text.replace(/,/g, '')), decimals, format,
    };
  }).filter(Boolean);
  if (!targets.length) return;

  const run = () => {
    let start;
    const step = (now) => {
      if (start === undefined) start = now;
      const progress = Math.min((now - start) / COUNT_DURATION, 1);
      targets.forEach((t) => {
        if (progress >= 1) {
          t.el.textContent = t.text;
          return;
        }
        const factor = 10 ** t.decimals;
        t.el.textContent = t.format.format(Math.floor(t.end * progress * factor) / factor);
      });
      if (progress < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    run();
  }, { threshold: 0.1 });
  observer.observe(block);
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-stats-list';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-stats-card';
    moveInstrumentation(row, li);
    const body = document.createElement('div');
    body.className = 'cards-stats-card-body';
    [...row.children].forEach((cell) => {
      while (cell.firstChild) body.append(cell.firstChild);
    });

    // the first heading (or first paragraph) is the stat value, the rest is the label
    const valueEl = body.querySelector('h1, h2, h3, h4, h5, h6') || body.querySelector('p');
    if (valueEl) {
      valueEl.classList.add('cards-stats-value');
      splitValue(valueEl);
    }
    [...body.children].forEach((child) => {
      if (child !== valueEl) child.classList.add('cards-stats-label');
    });
    li.append(body);
    ul.append(li);
  });
  block.replaceChildren(ul);

  // source reveals only the homepage "impact" metrics (dark variant), not the stats in the dark
  // AI section nor the default industry-page impact cards (no reveal evidenced there)
  // the same homepage "impact" metrics count up from 0; the dark AI-section stats stay static
  if (block.classList.contains('dark') && !block.closest('.section.dark')) {
    setupReveal([...ul.children]);
    setupCountUp(block, [...ul.querySelectorAll('.cards-stats-value')]);
  }
}
