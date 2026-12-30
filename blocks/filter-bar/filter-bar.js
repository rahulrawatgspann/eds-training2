import { moveInstrumentation } from '../../scripts/scripts.js';

/*
 * Filter Bar
 * Each row is one taxonomy filter:
 *  - cell 1: label shown as the dropdown's default choice (e.g. "Services")
 *  - cell 2 (optional): URL query parameter name (defaults to the label as a slug)
 *  - last cell: list (ul/ol) of choices; a link's text or plain text is the choice label
 * On change the bar updates the URL query (?services=devops), dispatches a
 * `filter-bar:change` CustomEvent on the block ({ detail: { filters } }), and hides
 * `.cards-article` cards in the same page that don't match every active filter. A card
 * matches when its `data-tags` (comma-separated) or its text contains the choice.
 */

function slugify(text) {
  return (text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function readUrlParams() {
  try {
    return new URLSearchParams(window.location.search);
  } catch (e) {
    return new URLSearchParams();
  }
}

function writeUrlParams(filters, names) {
  const url = new URL(window.location.href);
  names.forEach((name) => {
    if (filters[name]) url.searchParams.set(name, filters[name]);
    else url.searchParams.delete(name);
  });
  window.history.replaceState(window.history.state, '', url);
}

// Singular form of each word, so a "Case Studies" choice matches a "CASE STUDY" card tag.
function stem(text) {
  return slugify(text).split('-').map((w) => w.replace(/ies$/, 'y').replace(/(?<!s)s$/, '')).join('-');
}

function cardMatches(card, value, label) {
  const tags = (card.dataset.tags || '').split(',').map((t) => slugify(t)).filter(Boolean);
  if (tags.length) return tags.includes(value);
  // join text nodes with spaces: adjacent elements (tag + heading) have no whitespace between
  const parts = [];
  const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) parts.push(walker.currentNode.textContent);
  const text = stem(parts.join(' '));
  return `-${text}-`.includes(`-${stem(label)}-`);
}

function applyToCards(block, filters, labels) {
  const scope = block.closest('main') || document;
  const cards = scope.querySelectorAll('.cards-article .cards-article-list > li');
  const active = Object.entries(filters).filter(([, value]) => value);
  cards.forEach((card) => {
    const visible = active.every(([name, value]) => cardMatches(card, value, labels[name][value]));
    card.hidden = !visible;
  });
}

let counter = 0;

export default function decorate(block) {
  counter += 1;
  const params = readUrlParams();
  const list = document.createElement('div');
  list.className = 'filter-bar-filters';
  list.setAttribute('role', 'group');
  list.setAttribute('aria-label', 'Filters');

  const selects = [];
  const labels = {};

  [...block.children].forEach((row, i) => {
    const cells = [...row.children];
    const optionsCell = cells.find((c) => c.querySelector('ul, ol'));
    const label = (cells[0] && cells[0] !== optionsCell ? cells[0].textContent.trim() : '') || `Filter ${i + 1}`;
    const paramCell = cells.length > 2 ? cells[1] : null;
    const name = slugify(paramCell?.textContent.trim()) || slugify(label) || `filter-${i + 1}`;
    const choices = optionsCell
      ? [...optionsCell.querySelectorAll('li')].map((li) => li.textContent.trim()).filter(Boolean)
      : [];

    const item = document.createElement('div');
    item.className = 'filter-bar-item';
    moveInstrumentation(row, item);

    const id = `filter-bar-${counter}-${name}`;
    const labelEl = document.createElement('label');
    labelEl.className = 'filter-bar-sr-only';
    labelEl.htmlFor = id;
    labelEl.textContent = label;

    const select = document.createElement('select');
    select.id = id;
    select.name = name;
    select.className = 'filter-bar-select';
    const all = document.createElement('option');
    all.value = '';
    all.textContent = label;
    select.append(all);
    labels[name] = {};
    choices.forEach((choice) => {
      const value = slugify(choice);
      labels[name][value] = choice;
      const option = document.createElement('option');
      option.value = value;
      option.textContent = choice;
      select.append(option);
    });
    const initial = params.get(name);
    if (initial && labels[name][initial]) select.value = initial;

    item.append(labelEl, select);
    list.append(item);
    selects.push(select);
  });

  const currentFilters = () => Object.fromEntries(selects.map((s) => [s.name, s.value]));
  const names = selects.map((s) => s.name);

  const update = (pushUrl) => {
    const filters = currentFilters();
    if (pushUrl) writeUrlParams(filters, names);
    applyToCards(block, filters, labels);
    block.dispatchEvent(new CustomEvent('filter-bar:change', { bubbles: true, detail: { filters } }));
  };

  selects.forEach((select) => {
    select.addEventListener('change', () => {
      select.closest('.filter-bar-item').classList.toggle('filter-bar-item-active', !!select.value);
      update(true);
    });
    if (select.value) select.closest('.filter-bar-item').classList.add('filter-bar-item-active');
  });

  block.replaceChildren(list);

  // apply filters from the URL once listing cards on the page have been decorated
  if (selects.some((s) => s.value)) {
    window.requestAnimationFrame(() => update(false));
    window.addEventListener('load', () => update(false), { once: true });
    // card blocks load lazily: re-apply whenever one finishes decorating
    const scope = block.closest('main') || document.body;
    const observer = new MutationObserver((mutations) => {
      if (mutations.some((m) => m.target.classList?.contains('cards-article')
        && m.target.dataset.blockStatus === 'loaded')) update(false);
    });
    observer.observe(scope, { subtree: true, attributes: true, attributeFilter: ['data-block-status'] });
    setTimeout(() => observer.disconnect(), 15000);
  }
}
