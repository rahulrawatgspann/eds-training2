import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * Splits a stat value such as "400+" into the number and its suffix so the
 * suffix can be sized and positioned separately.
 * @param {Element} el
 */
function splitValue(el) {
  if (el.children.length) return;
  // the number runs up to the last digit, so ranges like "90 to 7 %" keep "90 to 7" together
  const match = el.textContent.trim().match(/^(\D*\d.*\d|\D*\d)\s*(\D*)$/);
  if (!match) return;
  const [, number, suffix] = match;
  el.textContent = '';
  const num = document.createElement('span');
  num.className = 'cards-stats-number';
  num.textContent = number;
  el.append(num);
  if (suffix) {
    const suf = document.createElement('span');
    suf.className = 'cards-stats-suffix';
    suf.textContent = suffix;
    el.append(suf);
  }
}

/**
 * Stat tiles: each row is one stat. The first text element is the value
 * (e.g. "400+"), everything after it is the label.
 * @param {Element} block
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-stats-list';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-stats-card';
    moveInstrumentation(row, li);

    const content = [];
    [...row.children].forEach((cell) => {
      const kids = [...cell.children];
      if (kids.length) content.push(...kids);
      else if (cell.textContent.trim()) {
        const p = document.createElement('p');
        p.textContent = cell.textContent.trim();
        content.push(p);
      }
    });

    const [value, ...rest] = content;
    if (value) {
      const valueEl = document.createElement('p');
      valueEl.className = 'cards-stats-value';
      valueEl.textContent = value.textContent.trim();
      splitValue(valueEl);
      li.append(valueEl);
    }
    // an optional link (e.g. "Read Case Study →") makes the whole card clickable
    const linkEl = rest.length ? rest[rest.length - 1].querySelector('a[href]') : null;
    if (linkEl) {
      rest.pop();
      li.classList.add('has-link');
    }
    if (rest.length) {
      const label = document.createElement('div');
      label.className = 'cards-stats-label';
      label.append(...rest);
      li.append(label);
    }
    if (linkEl) {
      linkEl.classList.remove('button', 'primary', 'secondary');
      linkEl.className = 'cards-stats-cta';
      li.append(linkEl);
    }
    ul.append(li);
  });
  block.replaceChildren(ul);
}
