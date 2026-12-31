/*
 * Content Listing block (News & Events / Blogs / Articles)
 * AEM Edge Delivery Services + Universal Editor (xwalk)
 *
 * Fetches entries from a query index (default: /query-index.json), then
 * filters, searches, sorts and paginates them on the client.
 *
 * Authoring:
 *  - Universal Editor: model "content-listing" (key-value block), see _content-listing.json
 *  - Document authoring: a 2-column key/value table also works.
 */
import { createOptimizedPicture } from '../../scripts/aem.js';

const TYPE_LABELS = {
  news: 'News',
  event: 'Event',
  blog: 'Blog',
  article: 'Article',
};

/* Path segment -> type, used when a page has no explicit "type" metadata */
const PATH_TYPE_HINTS = [
  [/\/news\//, 'news'],
  [/\/events?\//, 'event'],
  [/\/blogs?\//, 'blog'],
  [/\/articles?\//, 'article'],
];

const DEFAULTS = {
  indexpath: '/query-index.json',
  contenttypes: [], // empty = all types
  pathprefix: '',
  category: '', // preset category filter (author-defined)
  sortorder: 'date-desc',
  eventscope: 'all', // all | upcoming | past (only applies to events)
  layout: 'grid', // grid | list | featured
  pagesize: 9,
  pagination: 'pages', // pages | load-more | none
  showfilters: true,
  showsearch: true,
  showsort: true,
  emptymessage: 'No content found. Try changing your filters.',
  readmorelabel: 'Read more',
};

const INDEX_CHUNK = 500;
const indexCache = new Map();
let blockCounter = 0;

/* ---------------------------------------------------------------- helpers */

const normKey = (k) => String(k || '').toLowerCase().replace(/[^a-z0-9]/g, '');

function toBool(v, fallback) {
  if (v === undefined || v === null || v === '') return fallback;
  return !/^(false|no|0|off)$/i.test(String(v).trim());
}

function toList(v) {
  if (!v) return [];
  if (Array.isArray(v)) return v.map((s) => String(s).trim()).filter(Boolean);
  const str = String(v).trim();
  if (str.startsWith('[')) {
    try {
      const arr = JSON.parse(str);
      if (Array.isArray(arr)) return toList(arr);
    } catch (e) { /* fall through to comma split */ }
  }
  return str.split(',').map((s) => s.trim()).filter(Boolean);
}

const slug = (s) => String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');

/** Tiny DOM builder – always uses textContent, so index data can't inject HTML. */
function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => {
    if (v === undefined || v === null || v === false) return;
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v === true ? '' : v);
  });
  children.flat().forEach((c) => {
    if (c === null || c === undefined || c === false) return;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  });
  return node;
}

/**
 * Parses the many date shapes a query index can contain:
 *  - unix seconds (lastModified), unix ms
 *  - spreadsheet serial days (e.g. 46022)
 *  - ISO / human readable strings
 */
export function parseDate(value) {
  if (value === undefined || value === null || value === '' || value === '0') return null;
  const str = String(value).trim();
  if (/^\d+(\.\d+)?$/.test(str)) {
    const n = Number(str);
    if (n > 1e12) return new Date(n); // ms
    if (n > 1e9) return new Date(n * 1000); // seconds
    if (n > 20000 && n < 80000) return new Date(Math.round((n - 25569) * 86400 * 1000)); // excel
    return null;
  }
  // date-only ISO strings are parsed as UTC by spec; treat as local day instead
  const dateOnly = str.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const d = dateOnly ? new Date(+dateOnly[1], +dateOnly[2] - 1, +dateOnly[3]) : new Date(str);
  return Number.isNaN(d.getTime()) ? null : d;
}

function formatDate(date, opts = { year: 'numeric', month: 'short', day: 'numeric' }) {
  if (!date) return '';
  const lang = document.documentElement.lang || navigator.language || 'en-US';
  try {
    return new Intl.DateTimeFormat(lang, opts).format(date);
  } catch (e) {
    return date.toDateString();
  }
}

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/* ----------------------------------------------------------------- config */

/**
 * Reads block config from key/value rows. Works for both the UE "key-value"
 * template and doc-based 2-column tables. Keys are normalised so
 * "contentTypes", "content-types" and "Content Types" all match.
 */
export function readConfig(block) {
  const raw = {};
  [...block.children].forEach((row) => {
    const cells = [...row.children];
    if (cells.length < 2) return;
    const key = normKey(cells[0].textContent);
    const valueCell = cells[1];
    const link = valueCell.querySelector('a');
    const items = [...valueCell.querySelectorAll('li')].map((li) => li.textContent.trim());
    if (link && !items.length) raw[key] = link.getAttribute('href');
    else if (items.length) raw[key] = items;
    else raw[key] = valueCell.textContent.trim();
  });

  const cfg = { ...DEFAULTS };
  const pick = (...keys) => keys.map(normKey).map((k) => raw[k]).find((v) => v !== undefined && v !== '');

  cfg.indexpath = pick('indexPath', 'index', 'source') || DEFAULTS.indexpath;
  cfg.contenttypes = toList(pick('contentTypes', 'contentType', 'type', 'types'))
    .map((t) => t.toLowerCase().replace(/s$/, '')) // "events" -> "event", "blogs" -> "blog"
    .map((t) => (t === 'new' ? 'news' : t)); // undo "news" -> "new"
  cfg.pathprefix = pick('pathPrefix', 'path', 'folder') || '';
  cfg.category = pick('category', 'categories') || '';
  cfg.sortorder = pick('sortOrder', 'sort') || DEFAULTS.sortorder;
  cfg.eventscope = (pick('eventScope', 'events') || DEFAULTS.eventscope).toLowerCase();
  cfg.layout = (pick('layout', 'view') || DEFAULTS.layout).toLowerCase();
  cfg.pagesize = Math.max(1, parseInt(pick('pageSize', 'limit', 'itemsPerPage'), 10) || DEFAULTS.pagesize);
  cfg.pagination = (pick('pagination') || DEFAULTS.pagination).toLowerCase();
  cfg.showfilters = toBool(pick('showFilters', 'filters'), DEFAULTS.showfilters);
  cfg.showsearch = toBool(pick('showSearch', 'search'), DEFAULTS.showsearch);
  cfg.showsort = toBool(pick('showSort'), DEFAULTS.showsort);
  cfg.emptymessage = pick('emptyMessage') || DEFAULTS.emptymessage;
  cfg.readmorelabel = pick('readMoreLabel', 'ctaLabel') || DEFAULTS.readmorelabel;

  // allow block variants (class names) to override layout, e.g. "Content Listing (list)"
  ['grid', 'list', 'featured'].forEach((l) => {
    if (block.classList.contains(l)) cfg.layout = l;
  });
  return cfg;
}

/* ------------------------------------------------------------------ data */

/**
 * Fetches every row of a query index, following offset/limit pagination.
 * Results are cached per URL so several listing blocks share one request.
 */
export function fetchIndex(indexPath) {
  if (indexCache.has(indexPath)) return indexCache.get(indexPath);

  const promise = (async () => {
    const rows = [];
    let offset = 0;
    let total = Infinity;
    while (offset < total) {
      const url = new URL(indexPath, window.location.origin);
      url.searchParams.set('offset', offset);
      url.searchParams.set('limit', INDEX_CHUNK);
      // eslint-disable-next-line no-await-in-loop
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`Failed to load ${indexPath}: ${resp.status}`);
      // eslint-disable-next-line no-await-in-loop
      const json = await resp.json();
      const data = json.data || (json[':names'] ? json[json[':names'][0]]?.data : []) || [];
      rows.push(...data);
      total = Number.isFinite(json.total) ? json.total : rows.length;
      if (!data.length) break;
      offset += data.length;
    }
    return rows;
  })();

  indexCache.set(indexPath, promise);
  promise.catch(() => indexCache.delete(indexPath));
  return promise;
}

function inferType(row) {
  const explicit = String(row.type || row.contenttype || row.template || '').toLowerCase().trim();
  if (explicit) {
    const t = explicit.replace(/s$/, '');
    if (t === 'new') return 'news';
    return t;
  }
  const hit = PATH_TYPE_HINTS.find(([re]) => re.test(`${row.path}/`));
  return hit ? hit[1] : 'article';
}

function cleanImage(src) {
  if (!src || /default-meta-image/.test(src)) return '';
  try {
    const u = new URL(src, window.location.origin);
    return u.origin === window.location.origin ? u.pathname : u.href;
  } catch (e) {
    return src;
  }
}

/** Maps a raw index row into a consistent item shape. */
export function normalizeItem(row) {
  const type = inferType(row);
  const eventDate = parseDate(row.eventdate || row['event-date'] || row.eventDate);
  const date = parseDate(row.date || row.publicationdate || row['publication-date'] || row.publishdate)
    || eventDate
    || parseDate(row.lastModified);
  return {
    path: row.path,
    title: row.title || row.path?.split('/').pop()?.replace(/-/g, ' ') || '',
    description: row.description || '',
    image: cleanImage(row.image),
    imageAlt: row.imagealt || row.title || '',
    type,
    categories: toList(row.category || row.categories),
    tags: toList(row.tags),
    author: row.author || '',
    date,
    eventDate,
    eventEnd: parseDate(row.eventenddate || row['event-end-date'] || row.eventEndDate),
    location: row.location || '',
    robots: String(row.robots || '').toLowerCase(),
  };
}

const isUpcoming = (item) => {
  const end = item.eventEnd || item.eventDate;
  return !!end && end >= startOfToday();
};

/* ---------------------------------------------------------------- filtering */

function baseFilter(items, cfg) {
  const current = window.location.pathname.replace(/\.html$/, '');
  const prefix = cfg.pathprefix ? `/${cfg.pathprefix.replace(/^\/|\/$/g, '')}/` : '';
  const presetCats = toList(cfg.category).map(slug);
  return items.filter((item) => {
    if (!item.path || item.path === current) return false;
    if (item.robots.includes('noindex')) return false;
    if (/\/(nav|footer|fragments?|drafts?)(\/|$)/.test(item.path)) return false;
    if (prefix && !`${item.path}/`.startsWith(prefix)) return false;
    if (cfg.contenttypes.length && !cfg.contenttypes.includes(item.type)) return false;
    if (presetCats.length && !item.categories.some((c) => presetCats.includes(slug(c)))) {
      return false;
    }
    if (item.type === 'event' && cfg.eventscope !== 'all') {
      if (cfg.eventscope === 'upcoming' && !isUpcoming(item)) return false;
      if (cfg.eventscope === 'past' && isUpcoming(item)) return false;
    }
    return true;
  });
}

export function applyState(items, state) {
  const q = state.q.trim().toLowerCase();
  const terms = q ? q.split(/\s+/) : [];
  const filtered = items.filter((item) => {
    if (state.type && item.type !== state.type) return false;
    if (state.category && !item.categories.some((c) => slug(c) === state.category)) return false;
    if (terms.length) {
      const hay = [item.title, item.description, item.author, item.location,
        ...item.categories, ...item.tags].join(' ').toLowerCase();
      if (!terms.every((t) => hay.includes(t))) return false;
    }
    return true;
  });

  const sortDate = (i) => (i.type === 'event' && i.eventDate ? i.eventDate : i.date)?.getTime() || 0;
  const sorters = {
    'date-desc': (a, b) => sortDate(b) - sortDate(a),
    'date-asc': (a, b) => sortDate(a) - sortDate(b),
    'title-asc': (a, b) => a.title.localeCompare(b.title),
    'title-desc': (a, b) => b.title.localeCompare(a.title),
  };
  return filtered.sort(sorters[state.sort] || sorters['date-desc']);
}

/* --------------------------------------------------------------- rendering */

function renderCard(item, cfg, eager) {
  const href = item.path;
  const media = item.image
    ? el(
      'a',
      {
        class: 'cl-card-media', href, tabindex: '-1', 'aria-hidden': 'true',
      },
      createOptimizedPicture(item.image, item.imageAlt, eager, [{ media: '(min-width: 900px)', width: '750' }, { width: '450' }]),
    )
    : el(
      'a',
      {
        class: 'cl-card-media cl-card-media-empty', href, tabindex: '-1', 'aria-hidden': 'true',
      },
      el('span', { text: TYPE_LABELS[item.type] || item.type }),
    );

  const meta = el(
    'div',
    { class: 'cl-card-meta' },
    el('span', { class: `cl-badge cl-badge-${slug(item.type)}`, text: TYPE_LABELS[item.type] || item.type }),
  );

  if (item.type === 'event' && item.eventDate) {
    const range = item.eventEnd && item.eventEnd.toDateString() !== item.eventDate.toDateString()
      ? `${formatDate(item.eventDate)} – ${formatDate(item.eventEnd)}`
      : formatDate(item.eventDate);
    meta.append(el('time', { datetime: item.eventDate.toISOString(), text: range }));
    meta.append(el('span', {
      class: `cl-status ${isUpcoming(item) ? 'cl-upcoming' : 'cl-past'}`,
      text: isUpcoming(item) ? 'Upcoming' : 'Past event',
    }));
  } else if (item.date) {
    meta.append(el('time', { datetime: item.date.toISOString(), text: formatDate(item.date) }));
  }

  const body = el(
    'div',
    { class: 'cl-card-body' },
    meta,
    el('h3', { class: 'cl-card-title' }, el('a', { href, text: item.title })),
    item.description ? el('p', { class: 'cl-card-desc', text: item.description }) : null,
    (item.location || item.author) ? el(
      'p',
      { class: 'cl-card-extra' },
      item.location ? el('span', { class: 'cl-location', text: item.location }) : null,
      item.author ? el('span', { class: 'cl-author', text: `By ${item.author}` }) : null,
    ) : null,
    item.categories.length ? el(
      'ul',
      { class: 'cl-card-cats', 'aria-label': 'Categories' },
      item.categories.map((c) => el('li', { text: c })),
    ) : null,
    el('a', {
      class: 'cl-card-cta', href, 'aria-label': `${cfg.readmorelabel}: ${item.title}`, text: cfg.readmorelabel,
    }),
  );

  return el('li', { class: 'cl-card' }, el('article', {}, media, body));
}

function renderSkeleton(count) {
  return el(
    'ul',
    { class: 'cl-items cl-skeleton', 'aria-hidden': 'true' },
    Array.from({ length: Math.min(count, 6) }, () => el(
      'li',
      { class: 'cl-card' },
      el('div', { class: 'cl-card-media' }),
      el(
        'div',
        { class: 'cl-card-body' },
        el('span', { class: 'cl-sk-line' }),
        el('span', { class: 'cl-sk-line cl-sk-long' }),
        el('span', { class: 'cl-sk-line' }),
      ),
    )),
  );
}

/* -------------------------------------------------------------- URL state */

function paramKeys(id) {
  const p = id ? `${id}-` : '';
  return {
    type: `${p}type`, category: `${p}category`, q: `${p}q`, sort: `${p}sort`, page: `${p}page`,
  };
}

function readUrlState(keys, cfg) {
  const sp = new URLSearchParams(window.location.search);
  return {
    type: sp.get(keys.type) || '',
    category: sp.get(keys.category) || '',
    q: sp.get(keys.q) || '',
    sort: sp.get(keys.sort) || cfg.sortorder,
    page: Math.max(1, parseInt(sp.get(keys.page), 10) || 1),
  };
}

function writeUrlState(keys, state, cfg) {
  const url = new URL(window.location.href);
  const set = (k, v, def) => {
    if (v && v !== def) url.searchParams.set(k, v);
    else url.searchParams.delete(k);
  };
  set(keys.type, state.type, '');
  set(keys.category, state.category, '');
  set(keys.q, state.q.trim(), '');
  set(keys.sort, state.sort, cfg.sortorder);
  set(keys.page, state.page > 1 ? String(state.page) : '', '');
  window.history.replaceState(null, '', url);
}

/* ------------------------------------------------------------------ main */

export default async function decorate(block) {
  const cfg = readConfig(block);
  const id = blockCounter ? `cl${blockCounter}` : '';
  blockCounter += 1;
  const keys = paramKeys(id);
  const state = readUrlState(keys, cfg);
  const isEditor = !!document.querySelector('[data-aue-resource]') || window.location.hostname.includes('adobeaemcloud');

  block.classList.add(`cl-layout-${cfg.layout}`);
  block.textContent = '';

  const controls = el('div', { class: 'cl-controls' });
  const status = el('p', { class: 'cl-status-line', role: 'status', 'aria-live': 'polite' });
  const list = el('ul', { class: 'cl-items' });
  const pager = el('nav', { class: 'cl-pagination', 'aria-label': 'Pagination' });
  block.append(controls, status, renderSkeleton(cfg.pagesize));

  let items;
  try {
    const rows = await fetchIndex(cfg.indexpath);
    items = baseFilter(rows.map(normalizeItem), cfg);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('content-listing:', e);
    block.querySelector('.cl-skeleton')?.remove();
    block.append(el('p', { class: 'cl-error', text: 'Content could not be loaded right now. Please try again later.' }));
    return;
  }
  block.querySelector('.cl-skeleton')?.remove();
  block.append(list, pager);

  /* Build filter options from what actually exists in the data */
  const types = [...new Set(items.map((i) => i.type))].sort();
  const catMap = new Map();
  items.forEach((i) => i.categories.forEach((c) => catMap.set(slug(c), c)));
  const categories = [...catMap.entries()].sort((a, b) => a[1].localeCompare(b[1]));

  if (state.type && !types.includes(state.type)) state.type = '';
  if (state.category && !catMap.has(state.category)) state.category = '';

  let debounce;
  // Controls and pager are wired up before render() exists, so they call it
  // through this holder; it is assigned once render() is defined below.
  const view = { render: () => {} };
  const update = () => {
    state.page = 1;
    view.render();
  };

  /* --- controls --- */
  if (cfg.showfilters && types.length > 1) {
    const chips = el('div', { class: 'cl-type-filter', role: 'group', 'aria-label': 'Filter by content type' });
    const mk = (value, label) => el('button', {
      type: 'button',
      class: 'cl-chip',
      'data-value': value,
      'aria-pressed': String(state.type === value),
      text: label,
      onclick: () => {
        state.type = value;
        chips.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === value)));
        update();
      },
    });
    chips.append(mk('', 'All'), ...types.map((t) => mk(t, `${TYPE_LABELS[t] || t}${t === 'news' ? '' : 's'}`)));
    controls.append(chips);
  }

  const toolbar = el('div', { class: 'cl-toolbar' });
  if (cfg.showsearch) {
    const sid = `cl-search-${id || 'main'}`;
    const input = el('input', {
      type: 'search', id: sid, placeholder: 'Search…', value: state.q, autocomplete: 'off',
    });
    input.addEventListener('input', () => {
      clearTimeout(debounce);
      debounce = setTimeout(() => { state.q = input.value; update(); }, 250);
    });
    toolbar.append(el(
      'div',
      { class: 'cl-field cl-search' },
      el('label', { for: sid, class: 'cl-sr-only', text: 'Search content' }),
      input,
    ));
  }
  if (cfg.showfilters && categories.length && !cfg.category) {
    const cid = `cl-cat-${id || 'main'}`;
    const select = el(
      'select',
      { id: cid },
      el('option', { value: '', text: 'All categories' }),
      categories.map(([value, label]) => el('option', { value, text: label, selected: state.category === value })),
    );
    select.addEventListener('change', () => { state.category = select.value; update(); });
    toolbar.append(el('div', { class: 'cl-field' }, el('label', { for: cid, text: 'Category' }), select));
  }
  if (cfg.showsort) {
    const oid = `cl-sort-${id || 'main'}`;
    const options = [['date-desc', 'Newest first'], ['date-asc', 'Oldest first'], ['title-asc', 'Title A–Z'], ['title-desc', 'Title Z–A']];
    const select = el(
      'select',
      { id: oid },
      options.map(([value, label]) => el('option', { value, text: label, selected: state.sort === value })),
    );
    select.addEventListener('change', () => { state.sort = select.value; update(); });
    toolbar.append(el('div', { class: 'cl-field' }, el('label', { for: oid, text: 'Sort' }), select));
  }
  if (toolbar.children.length) controls.append(toolbar);
  if (!controls.children.length) controls.remove();

  /* --- render --- */
  function renderPager(totalPages) {
    pager.textContent = '';
    if (cfg.pagination === 'none' || totalPages <= 1) return;

    if (cfg.pagination === 'load-more') {
      if (state.page < totalPages) {
        pager.append(el('button', {
          type: 'button',
          class: 'button secondary cl-load-more',
          text: 'Load more',
          onclick: () => {
            state.page += 1;
            view.render(true);
          },
        }));
      }
      return;
    }

    const go = (p) => {
      state.page = p;
      view.render();
      block.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    const btn = (label, p, extra = {}) => el('button', {
      type: 'button', class: 'cl-page', onclick: () => go(p), text: label, ...extra,
    });
    const ul = el('ul');
    ul.append(el('li', {}, btn('‹', state.page - 1, { 'aria-label': 'Previous page', disabled: state.page === 1 })));
    const pages = new Set([1, totalPages, state.page - 1, state.page, state.page + 1]);
    let last = 0;
    [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b).forEach((p) => {
      if (p - last > 1) ul.append(el('li', { class: 'cl-ellipsis', 'aria-hidden': 'true', text: '…' }));
      ul.append(el('li', {}, btn(String(p), p, {
        'aria-label': `Page ${p}`, 'aria-current': p === state.page ? 'page' : false,
      })));
      last = p;
    });
    ul.append(el('li', {}, btn('›', state.page + 1, { 'aria-label': 'Next page', disabled: state.page === totalPages })));
    pager.append(ul);
  }

  function render(append = false) {
    const results = applyState([...items], state);
    const size = cfg.pagesize;
    if (cfg.pagination === 'none') state.page = 1; // "latest N" teaser mode
    const totalPages = Math.max(1, Math.ceil(results.length / size));
    if (state.page > totalPages) state.page = totalPages;

    let slice;
    if (cfg.pagination === 'load-more') {
      slice = results.slice(append ? (state.page - 1) * size : 0, state.page * size);
    } else {
      slice = results.slice((state.page - 1) * size, state.page * size);
    }

    if (!append) list.textContent = '';
    if (!results.length) {
      list.append(el('li', { class: 'cl-empty', text: cfg.emptymessage }));
    } else {
      const firstNew = list.children.length;
      slice.forEach((item, i) => {
        const eager = !append && i < 2 && state.page === 1;
        list.append(renderCard(item, cfg, eager));
      });
      if (append) list.children[firstNew]?.querySelector('.cl-card-title a')?.focus();
    }

    const shown = cfg.pagination === 'load-more' ? Math.min(state.page * size, results.length) : slice.length;
    status.textContent = results.length
      ? `Showing ${shown} of ${results.length} result${results.length === 1 ? '' : 's'}`
      : '';
    renderPager(totalPages);
    if (!isEditor) writeUrlState(keys, state, cfg);
  }

  view.render = render;
  render();
}
