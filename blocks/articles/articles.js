import { createOptimizedPicture, readBlockConfig } from '../../scripts/aem.js';
import {
  div, ul, li, a, h3, p, time, input, label, button,
} from '../../scripts/dom-builder.js';

const INDEX_URL = '/query-index.json';
const INDEX_CHUNK = 500;
const DEFAULT_LIMIT = 9;
// pages that live in the index but are never articles
const EXCLUDED_NAMES = ['nav', 'footer'];

let indexPromise;

/**
 * Fetches every entry of the query index, following its offset/limit pagination.
 * The result is shared by all articles blocks on the page.
 * @returns {Promise<Object[]>}
 */
function fetchIndex() {
  const fetchChunk = async (offset, entries) => {
    const resp = await fetch(`${INDEX_URL}?offset=${offset}&limit=${INDEX_CHUNK}`);
    if (!resp.ok) throw new Error(`Failed to load ${INDEX_URL}: ${resp.status}`);
    const json = await resp.json();
    const data = json.data || [];
    const all = entries.concat(data);
    const next = offset + data.length;
    return data.length && next < (json.total || 0) ? fetchChunk(next, all) : all;
  };
  if (!indexPromise) indexPromise = fetchChunk(0, []);
  return indexPromise;
}

/**
 * Turns the authored folder value (path or full URL) into a path prefix such as "/articles/".
 * @param {string} value
 * @returns {string} The prefix, or "/" when empty
 */
function toPathPrefix(value) {
  if (!value) return '/';
  const { pathname } = new URL(value, window.location.href);
  return `${pathname.replace(/\/+$/, '')}/`;
}

/**
 * @param {Object} entry A query index entry
 * @returns {number} Publish time (or last modified) in ms, 0 if unknown
 */
function getTimestamp(entry) {
  const published = Date.parse(entry.publishedTime);
  if (!Number.isNaN(published)) return published;
  const modified = Number(entry.lastModified);
  return modified ? modified * 1000 : 0;
}

/**
 * @param {Object} entry A query index entry
 * @returns {string} The page title, falling back to a title made from the path
 */
function getTitle(entry) {
  if (entry.title) return entry.title;
  const name = entry.path.split('/').filter(Boolean).pop() || 'Home';
  return name.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Keeps only listable article pages under the prefix and sorts them.
 * @param {Object[]} entries Query index entries
 * @param {string} prefix Path prefix, e.g. "/articles/"
 * @param {string} sort newest | oldest | title
 * @returns {Object[]}
 */
function selectArticles(entries, prefix, sort) {
  const currentPath = window.location.pathname;
  const articles = entries
    .filter((entry) => {
      const { path } = entry;
      if (!path || !path.startsWith(prefix) || path === currentPath) return false;
      if (EXCLUDED_NAMES.includes(path.split('/').pop())) return false;
      return !(entry.robots || '').toLowerCase().includes('noindex');
    })
    .map((entry) => ({ ...entry, title: getTitle(entry), timestamp: getTimestamp(entry) }));

  if (sort === 'title') return articles.sort((x, y) => x.title.localeCompare(y.title));
  if (sort === 'oldest') return articles.sort((x, y) => x.timestamp - y.timestamp);
  return articles.sort((x, y) => y.timestamp - x.timestamp);
}

/**
 * @param {Object} article A selected article entry
 * @returns {HTMLLIElement}
 */
function renderCard(article) {
  const body = div({ class: 'articles-card-body' }, h3(article.title));
  if (article.description) {
    body.append(p({ class: 'articles-card-description' }, article.description));
  }
  if (article.timestamp) {
    const date = new Date(article.timestamp);
    const locale = document.documentElement.lang || 'en-US';
    body.append(time(
      { class: 'articles-card-date', datetime: date.toISOString() },
      date.toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric' }),
    ));
  }

  const link = a({ class: 'articles-card-link', href: article.path });
  // the default share image is not a real article image
  if (article.image && !article.image.includes('default-meta-image')) {
    link.append(div(
      { class: 'articles-card-image' },
      createOptimizedPicture(article.image, '', false, [{ width: '750' }]),
    ));
  }
  link.append(body);
  return li({ class: 'articles-card' }, link);
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default async function decorate(block) {
  // 1. extract configuration
  const config = readBlockConfig(block);
  const prefix = toPathPrefix(config.path);
  const pageSize = Math.max(1, parseInt(config.limit, 10) || DEFAULT_LIMIT);
  const sort = config.sort || 'newest';

  // 2. build the static structure
  const searchId = `articles-search-${[...document.querySelectorAll('.articles')].indexOf(block)}`;
  const search = input({
    id: searchId, class: 'articles-search-input', type: 'search', placeholder: 'Search articles', disabled: '',
  });
  const status = p({ class: 'articles-status', role: 'status' }, 'Loading articles…');
  const list = ul({ class: 'articles-list' });
  const more = button({ class: 'articles-more button secondary', type: 'button', hidden: '' }, 'Load more');

  block.replaceChildren(
    div({ class: 'articles-search' }, label({ for: searchId }, 'Search articles'), search),
    status,
    list,
    div({ class: 'articles-more-wrapper' }, more),
  );

  // 3. load the index and render
  let articles;
  try {
    articles = selectArticles(await fetchIndex(), prefix, sort);
  } catch (e) {
    status.textContent = 'Articles could not be loaded. Please try again later.';
    return;
  }

  let matches = articles;
  let shown = 0;

  const updateStatus = () => {
    if (!matches.length) {
      status.textContent = search.value ? `No articles match “${search.value}”.` : 'No articles found.';
    } else {
      status.textContent = `Showing ${shown} of ${matches.length} articles`;
    }
    more.hidden = shown >= matches.length;
  };

  const showMore = () => {
    const next = matches.slice(shown, shown + pageSize);
    list.append(...next.map(renderCard));
    shown += next.length;
    updateStatus();
  };

  const applySearch = () => {
    const term = search.value.trim().toLowerCase();
    matches = term
      ? articles.filter((x) => `${x.title} ${x.description || ''}`.toLowerCase().includes(term))
      : articles;
    list.replaceChildren();
    shown = 0;
    showMore();
  };

  // 4. event listeners
  search.addEventListener('input', applySearch);
  more.addEventListener('click', () => {
    const firstNew = shown;
    showMore();
    // move focus to the first newly loaded card so keyboard users keep their place
    list.children[firstNew]?.querySelector('a')?.focus();
  });

  search.disabled = false;
  showMore();
}
