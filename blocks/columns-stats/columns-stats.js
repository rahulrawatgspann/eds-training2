/**
 * Split a stat such as "20+", "2B USD" or "98%" into a number and a unit/suffix.
 * @param {Element} el element holding the stat value
 */
function splitValue(el) {
  const text = el.textContent.trim();
  const match = text.match(/^([^\d]*?)([\d][\d.,]*)(.*)$/);
  if (!match) return;
  const [, prefix, number, suffix] = match;
  const parts = [];
  if (prefix.trim()) {
    const span = document.createElement('span');
    span.className = 'columns-stats-prefix';
    span.textContent = prefix.trim();
    parts.push(span);
  }
  const num = document.createElement('span');
  num.className = 'columns-stats-number';
  num.textContent = number;
  parts.push(num);
  if (suffix.trim()) {
    const span = document.createElement('span');
    span.className = 'columns-stats-suffix';
    span.textContent = suffix.trim();
    parts.push(span);
  }
  el.replaceChildren(...parts);
}

/**
 * Find the element carrying the stat value in a column cell.
 * @param {Element} col column cell
 * @returns {Element|null}
 */
function findValue(col) {
  const heading = col.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading) return heading;
  const first = col.querySelector(':scope > p');
  if (first && /\d/.test(first.textContent)) return first;
  if (!col.children.length && /\d/.test(col.textContent)) {
    const p = document.createElement('p');
    p.textContent = col.textContent.trim();
    col.replaceChildren(p);
    return p;
  }
  return null;
}

const COUNT_DURATION = 2000;
const COUNT_STAGGER = 200;

/**
 * Count a stat number up from 0 to its authored value (linear, like the source).
 * Assistive tech reads the final value from a visually hidden copy while counting.
 * @param {Element} value stat value element
 * @param {number} delay start delay in ms
 */
function countUp(value, delay) {
  const num = value.querySelector('.columns-stats-number');
  const target = Number(num?.dataset.target);
  if (!num || !Number.isFinite(target)) return;
  const finalText = num.dataset.target;
  const finish = () => {
    num.textContent = finalText;
    value.querySelectorAll('[aria-hidden="true"]').forEach((el) => el.removeAttribute('aria-hidden'));
    value.querySelector('.columns-stats-sr')?.remove();
  };
  window.setTimeout(() => {
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / COUNT_DURATION, 1);
      if (progress < 1) {
        num.textContent = String(Math.floor(target * progress));
        window.requestAnimationFrame(step);
      } else {
        finish();
      }
    };
    window.requestAnimationFrame(step);
  }, delay);
}

/**
 * Prepare a stat number for counting: hide intermediate values from assistive tech.
 * @param {Element} value stat value element
 * @returns {boolean} whether the value can count up
 */
function armCount(value) {
  const num = value.querySelector('.columns-stats-number');
  if (!num || !/^\d+$/.test(num.textContent.trim())) return false;
  const finalText = num.textContent.trim();
  num.dataset.target = finalText;
  const sr = document.createElement('span');
  sr.className = 'columns-stats-sr';
  sr.textContent = value.textContent.trim();
  [...value.children].forEach((child) => child.setAttribute('aria-hidden', 'true'));
  value.append(sr);
  num.textContent = '0';
  return true;
}

/**
 * Scroll-in reveal and count-up for the stats (source: animate-ready / animate-in).
 * Content stays visible when IntersectionObserver is unavailable, JS fails or the
 * user prefers reduced motion. The dark (agentic) look does not animate on the source.
 * @param {Element} block the block element
 */
function setupMotion(block) {
  if (block.closest('.section.dark')) return;
  if (!('IntersectionObserver' in window)) return;
  const motionOk = window.matchMedia?.('(prefers-reduced-motion: no-preference)');
  if (!motionOk?.matches) return;

  const items = [...block.querySelectorAll('.columns-stats-item')];
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const item = entry.target;
      observer.unobserve(item);
      item.classList.add('columns-stats-in');
      const value = item.querySelector('.columns-stats-value');
      if (value?.querySelector('[data-target]')) {
        const siblings = [...item.parentElement.children];
        countUp(value, COUNT_STAGGER * siblings.indexOf(item));
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -100px 0px' });

  items.forEach((item) => {
    const value = item.querySelector('.columns-stats-value');
    if (value) armCount(value);
    item.classList.add('columns-stats-reveal');
    observer.observe(item);
  });
}

export default function decorate(block) {
  const firstRow = block.firstElementChild;
  const cols = firstRow ? [...firstRow.children] : [];
  block.classList.add(`columns-stats-${cols.length}-cols`);

  [...block.children].forEach((row) => {
    row.classList.add('columns-stats-row');
    [...row.children].forEach((col) => {
      col.classList.add('columns-stats-item');
      const value = findValue(col);
      if (!value) return;
      value.classList.add('columns-stats-value');
      splitValue(value);
      col.querySelectorAll('p, ul, ol').forEach((el) => {
        if (el === value || el.closest('.columns-stats-value')) return;
        const link = el.querySelector('a');
        const onlyLink = link && el.children.length === 1
          && el.textContent.trim() === link.textContent.trim();
        el.classList.add(onlyLink ? 'columns-stats-link' : 'columns-stats-description');
      });
    });
  });

  setupMotion(block);
}
