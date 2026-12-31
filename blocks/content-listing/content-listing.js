import { createOptimizedPicture } from '../../scripts/aem.js';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'news-events', label: 'News & Events' },
  { value: 'blogs', label: 'Blogs' },
  { value: 'articles', label: 'Articles' },
];

const FILTER_CONTENT_TYPES = {
  all: [],
  'news-events': ['news', 'event'],
  blogs: ['blog'],
  articles: ['article'],
};
const CONTENT_TYPES = ['news', 'event', 'blog', 'article'];

function getAuthoredValues(block) {
  return [...block.children].map((row) => row.textContent.trim());
}

function matchesFilter(item, filter) {
  const itemTypes = (item.contentType || '')
    .toLowerCase()
    .split(',')
    .map((type) => type.trim());
  if (filter === 'all') return itemTypes.some((type) => CONTENT_TYPES.includes(type));
  const types = FILTER_CONTENT_TYPES[filter] || [];
  return types.some((type) => itemTypes.includes(type));
}

function getTimestamp(value) {
  if (!value) return 0;
  if (/^\d+$/.test(String(value))) return Number(value) * 1000;
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function getItemTimestamp(item) {
  return getTimestamp(item.publicationDate) || getTimestamp(item.lastModified);
}

function getSafeUrl(value) {
  if (!value) return null;
  try {
    const url = new URL(value, window.location.origin);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function createCard(item) {
  const path = getSafeUrl(item.path);
  if (!path || new URL(path).origin !== window.location.origin) return null;

  const article = document.createElement('article');
  article.className = 'content-listing-card';

  const imageUrl = getSafeUrl(item.image);
  if (imageUrl) {
    const imageLink = document.createElement('a');
    imageLink.className = 'content-listing-card-image';
    imageLink.href = path;
    imageLink.setAttribute('aria-label', item.title || 'Read article');
    imageLink.append(
      createOptimizedPicture(imageUrl, item.imageAlt || item.title || '', false, [{ width: '750' }]),
    );
    article.append(imageLink);
  }

  const body = document.createElement('div');
  body.className = 'content-listing-card-body';

  const category = document.createElement('p');
  category.className = 'content-listing-card-category';
  category.textContent = item.category || item.contentType || '';
  if (category.textContent) body.append(category);

  const title = document.createElement('h2');
  title.className = 'content-listing-card-title';
  const titleLink = document.createElement('a');
  titleLink.href = path;
  titleLink.textContent = item.title || 'Untitled';
  title.append(titleLink);
  body.append(title);

  const displayTimestamp = getTimestamp(item.eventDate || item.publicationDate);
  if (displayTimestamp) {
    const date = new Date(displayTimestamp);
    const time = document.createElement('time');
    time.className = 'content-listing-card-date';
    time.dateTime = date.toISOString();
    time.textContent = new Intl.DateTimeFormat(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
    body.append(time);
  }

  if (item.description) {
    const description = document.createElement('p');
    description.className = 'content-listing-card-description';
    description.textContent = item.description;
    body.append(description);
  }

  article.append(body);
  const listItem = document.createElement('li');
  listItem.append(article);
  return listItem;
}

function getEligibleItems(items) {
  return items
    .filter((item) => item.path && !/(^|,)\s*noindex\s*(,|$)/i.test(item.robots || ''))
    .sort((first, second) => getItemTimestamp(second) - getItemTimestamp(first));
}

/**
 * Fetches and displays indexed content with type filters and incremental loading.
 * @param {Element} block The content listing block
 */
export default async function decorate(block) {
  const [pageSizeValue, initialFilterValue] = getAuthoredValues(block);
  const parsedPageSize = Number.parseInt(pageSizeValue, 10);
  const pageSize = [6, 9, 12].includes(parsedPageSize) ? parsedPageSize : 6;
  const activeFilter = FILTERS.some(({ value }) => value === initialFilterValue)
    ? initialFilterValue
    : 'all';

  const filters = document.createElement('div');
  filters.className = 'content-listing-filters';
  filters.setAttribute('role', 'group');
  filters.setAttribute('aria-label', 'Filter content');

  const list = document.createElement('ul');
  list.className = 'content-listing-list';

  const status = document.createElement('p');
  status.className = 'content-listing-status';
  status.setAttribute('role', 'status');
  status.textContent = 'Loading content...';

  const loadMore = document.createElement('button');
  loadMore.className = 'content-listing-load-more';
  loadMore.type = 'button';
  loadMore.textContent = 'Load more';
  loadMore.hidden = true;

  block.replaceChildren(filters, status, list, loadMore);

  let items = [];
  let visibleCount = pageSize;
  let selectedFilter = activeFilter;

  const renderItems = () => {
    const matchingItems = items.filter((item) => matchesFilter(item, selectedFilter));
    const visibleItems = matchingItems.slice(0, visibleCount);
    const cards = visibleItems.map(createCard).filter(Boolean);
    list.replaceChildren(...cards);
    status.textContent = matchingItems.length
      ? `Showing ${cards.length} of ${matchingItems.length} items.`
      : 'No content found.';
    loadMore.hidden = visibleCount >= matchingItems.length;
  };

  FILTERS.forEach(({ value, label }) => {
    const button = document.createElement('button');
    button.className = 'content-listing-filter';
    button.type = 'button';
    button.textContent = label;
    button.setAttribute('aria-pressed', value === selectedFilter ? 'true' : 'false');
    button.addEventListener('click', () => {
      selectedFilter = value;
      visibleCount = pageSize;
      filters.querySelectorAll('button').forEach((filterButton) => {
        filterButton.setAttribute(
          'aria-pressed',
          filterButton === button ? 'true' : 'false',
        );
      });
      renderItems();
    });
    filters.append(button);
  });

  loadMore.addEventListener('click', () => {
    visibleCount += pageSize;
    renderItems();
  });

  try {
    const response = await fetch('/query-index.json');
    if (!response.ok) {
      throw new Error(`Query index request failed with status ${response.status}`);
    }
    const index = await response.json();
    if (!Array.isArray(index.data)) {
      throw new Error('Query index response does not contain a data array');
    }
    items = getEligibleItems(index.data);
    renderItems();
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Unable to load the content listing:', error);
    list.replaceChildren();
    status.textContent = 'Content could not be loaded. Please try again later.';
    loadMore.hidden = true;
  }
}
