import { moveInstrumentation } from '../../scripts/scripts.js';

const TARGET_SELECTOR = '.cards-insights-listing';
const ALL = '';
const SVG_NS = 'http://www.w3.org/2000/svg';

function slugify(text) {
  return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function readValues(cell) {
  if (!cell) return [];
  const items = cell.querySelectorAll('li');
  const source = items.length ? [...items] : [...cell.querySelectorAll('p')];
  const values = source.length
    ? source.map((el) => el.textContent.trim())
    : cell.textContent.split(/[\n,]/).map((v) => v.trim());
  return values.filter(Boolean);
}

function parseFilters(block) {
  return [...block.children].map((row) => {
    const cells = [...row.children];
    const label = cells[0]?.textContent.trim() || '';
    const values = readValues(cells[1]);
    const key = slugify(cells[2]?.textContent.trim() || label);
    return {
      row, label, key, values,
    };
  }).filter((f) => f.label);
}

function getTargetItems() {
  return [...document.querySelectorAll(TARGET_SELECTOR)].flatMap((target) => {
    const list = target.querySelector(':scope > ul');
    return [...(list || target).children];
  });
}

function itemMatches(item, key, value) {
  const attr = item.dataset[key.replace(/-([a-z])/g, (m, c) => c.toUpperCase())];
  const needle = value.toLowerCase();
  // plural filter values ("Case Studies", "Webinars") also match singular tags
  const singular = needle.replace(/ies$/, 'y').replace(/s$/, '');
  const needles = singular && singular !== needle ? [needle, singular] : [needle];
  if (attr !== undefined) {
    const values = attr.toLowerCase().split(/[,|]/).map((v) => v.trim());
    return needles.some((n) => values.includes(n));
  }
  const text = item.textContent.toLowerCase();
  return needles.some((n) => text.includes(n));
}

function applyFilters(state) {
  const active = Object.entries(state).filter(([, value]) => value !== ALL);
  getTargetItems().forEach((item) => {
    const visible = active.every(([key, value]) => itemMatches(item, key, value));
    item.hidden = !visible;
    item.toggleAttribute('data-filtered-out', !visible);
  });
}

function buildIcon(className, d) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', className);
  svg.setAttribute('width', '12');
  svg.setAttribute('height', '12');
  svg.setAttribute('viewBox', '0 0 12 12');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', d);
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '1.5');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  svg.append(path);
  return svg;
}

function buildDisclosure(filter, onChange, closeOthers) {
  const wrapper = document.createElement('div');
  wrapper.className = 'insights-filter-item';
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'insights-filter-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  const panelId = `insights-filter-panel-${filter.key}`;
  toggle.setAttribute('aria-controls', panelId);
  const toggleText = document.createElement('span');
  toggleText.className = 'insights-filter-toggle-text';
  toggleText.textContent = filter.label;
  toggle.append(toggleText, buildIcon('insights-filter-arrow', 'M2.5 4.5L6 8L9.5 4.5'));

  const panel = document.createElement('div');
  panel.id = panelId;
  panel.className = 'insights-filter-panel';
  panel.setAttribute('role', 'group');
  panel.setAttribute('aria-label', filter.label);
  panel.hidden = true;
  const list = document.createElement('ul');
  list.className = 'insights-filter-list';
  panel.append(list);

  const options = () => [...list.querySelectorAll('.insights-filter-option')];

  // keep the open menu inside the viewport when the trigger wraps to the right edge
  const fitPanel = () => {
    panel.style.removeProperty('--insights-filter-shift');
    const { right } = panel.getBoundingClientRect();
    const overflow = right - (document.documentElement.clientWidth - 16);
    if (overflow > 0) panel.style.setProperty('--insights-filter-shift', `${-overflow}px`);
  };

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    wrapper.classList.toggle('is-open', open);
    panel.hidden = !open;
    if (open) fitPanel();
  };

  [ALL, ...filter.values].forEach((value) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'insights-filter-option';
    btn.dataset.value = value;
    const text = document.createElement('span');
    text.textContent = value || `All ${filter.label}`;
    btn.append(text, buildIcon('insights-filter-check', 'M2.5 6.5L5 9L9.5 3.5'));
    btn.setAttribute('aria-pressed', value === ALL ? 'true' : 'false');
    btn.addEventListener('click', () => {
      options().forEach((o) => {
        o.setAttribute('aria-pressed', o === btn ? 'true' : 'false');
      });
      toggleText.textContent = value || filter.label;
      wrapper.classList.toggle('is-active', value !== ALL);
      setOpen(false);
      toggle.focus();
      onChange(filter.key, value);
    });
    li.append(btn);
    list.append(li);
  });

  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    closeOthers();
    setOpen(open);
  });

  wrapper.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) {
      event.preventDefault();
      setOpen(false);
      toggle.focus();
      return;
    }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    const all = options();
    const index = all.indexOf(document.activeElement);
    if (event.target === toggle) {
      event.preventDefault();
      if (panel.hidden) {
        closeOthers();
        setOpen(true);
      }
      const selected = all.find((o) => o.getAttribute('aria-pressed') === 'true');
      (selected || all[0]).focus();
    } else if (index > -1) {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      all[(index + step + all.length) % all.length].focus();
    }
  });

  wrapper.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !wrapper.contains(event.relatedTarget)) setOpen(false);
  });

  wrapper.close = () => setOpen(false);
  wrapper.append(toggle, panel);
  return wrapper;
}

export default function decorate(block) {
  const filters = parseFilters(block);
  const state = {};

  const onChange = (key, value) => {
    state[key] = value;
    applyFilters(state);
    block.dispatchEvent(new CustomEvent('insights-filter:change', {
      bubbles: true,
      detail: { key, value, state: { ...state } },
    }));
  };

  const bar = document.createElement('div');
  bar.className = 'insights-filter-bar';
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Filter insights');

  const closeOthers = () => bar.querySelectorAll('.insights-filter-item').forEach((item) => item.close?.());

  filters.forEach((filter) => {
    state[filter.key] = ALL;
    const item = buildDisclosure(filter, onChange, closeOthers);
    moveInstrumentation(filter.row, item);
    item.dataset.filterKey = filter.key;
    bar.append(item);
  });

  document.addEventListener('click', (event) => {
    if (!block.contains(event.target)) closeOthers();
  });

  block.replaceChildren(bar);
}
