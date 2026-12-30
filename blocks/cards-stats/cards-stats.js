import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * Wrap the trailing unit of a stat value ("2500+", "98%", "2B USD", "18+ Years")
 * in a span so the number and unit can be sized independently.
 */
function splitValue(el) {
  if (el.children.length) return;
  const text = el.textContent.trim();
  const match = text.match(/^([\d.,]+(?:\s*(?:to|-|–)\s*[\d.,]+)?)\s*(.*)$/);
  if (!match || !match[2]) return;
  const [, numText, unitText] = match;
  const num = document.createElement('span');
  num.className = 'cards-stats-number';
  num.textContent = numText;
  const unit = document.createElement('span');
  unit.className = 'cards-stats-unit';
  unit.textContent = unitText;
  el.replaceChildren(num, unit);
}

/**
 * Scroll-in entrance for the default look: items fade / slide up once they
 * enter the viewport. Items stay visible when IntersectionObserver is missing,
 * the user prefers reduced motion, or the block uses another variant.
 */
function setupReveal(block) {
  if (['dark', 'single-box-dividers', 'plain'].some((c) => block.classList.contains(c))) return;
  if (!('IntersectionObserver' in window)) return;
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

  const items = [...block.querySelectorAll('.cards-stats-item')];
  if (!items.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1 });

  block.classList.add('cards-stats-reveal');
  items.forEach((item) => observer.observe(item));
}

/**
 * cards-stats: each row is one stat. All content can live in one cell
 * (value, caption, optional link) or be split across cells (value | caption | link).
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-stats-list';

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-stats-item';
    moveInstrumentation(row, li);

    const body = document.createElement('div');
    body.className = 'cards-stats-body';
    [...row.children].forEach((cell) => {
      if (cell.children.length) {
        moveInstrumentation(cell, body);
        body.append(...cell.childNodes);
      } else if (cell.textContent.trim()) {
        const p = document.createElement('p');
        p.textContent = cell.textContent.trim();
        body.append(p);
      }
    });
    [...body.childNodes].forEach((n) => {
      if (n.nodeType === Node.TEXT_NODE && !n.textContent.trim()) n.remove();
    });

    const parts = [...body.children];
    const linkPara = parts.find((el, i) => {
      const a = el.querySelector('a');
      return i > 0 && a && el.textContent.trim() === a.textContent.trim();
    });
    if (linkPara) {
      linkPara.classList.add('cards-stats-link');
      linkPara.classList.remove('button-container');
      linkPara.querySelectorAll('a').forEach((a) => a.classList.remove('button', 'primary', 'secondary'));
    }

    const value = parts.find((el) => el !== linkPara);
    if (value) {
      value.classList.add('cards-stats-value');
      splitValue(value);
    }
    parts.filter((el) => el !== value && el !== linkPara)
      .forEach((el) => el.classList.add('cards-stats-caption'));

    li.append(body);
    ul.append(li);
  });

  block.replaceChildren(ul);
  setupReveal(block);
}
