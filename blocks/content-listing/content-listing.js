const indexCache = new Map();

function normalizeKey(key) {
  return key
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+(.)/g, (_, char) => char.toUpperCase());
}

function readCell(cell) {
  return cell?.textContent.trim() || '';
}

function parseConfig(block) {
  const config = {
    source: '/query-index.json',
    contentTypes: '',
    limit: 12,
    loadMore: true,
    locale: '',
    emptyMessage: 'No content found.',
  };

  const rows = [...block.children];
  const keyValueRows = rows.filter((row) => row.children.length === 2);

  if (keyValueRows.length) {
    keyValueRows.forEach((row) => {
      const key = normalizeKey(readCell(row.children[0]));
      const value = readCell(row.children[1]);
      if (key && value) config[key] = value;
    });
  } else if (
    rows.length === 6
    && rows.every((row) => row.children.length === 1)
  ) {
    const values = rows.map(readCell);
    [
      config.source,
      config.contentTypes,
      config.limit,
      config.loadMore,
      config.locale,
      config.emptyMessage,
    ] = values;
  } else if (
    rows.length === 8
    && rows.every((row) => row.children.length === 1)
  ) {
    const values = rows.map(readCell);
    [
      config.source,
      config.contentTypes,
      config.tabLabels,
      config.defaultTab,
      config.limit,
      config.loadMore,
      config.locale,
      config.emptyMessage,
    ] = values;
  } else if (rows.length === 1 && rows[0].children.length >= 8) {
    const columns = [...rows[0].children].map(readCell);
    [
      config.source,
      config.contentTypes,
      config.tabLabels,
      config.defaultTab,
      config.limit,
      config.loadMore,
      config.locale,
      config.emptyMessage,
    ] = columns;
  } else if (rows.length === 1 && rows[0].children.length >= 6) {
    const columns = [...rows[0].children].map(readCell);
    [
      config.source,
      config.contentTypes,
      config.limit,
      config.loadMore,
      config.locale,
      config.emptyMessage,
    ] = columns;
  }

  config.limit = Math.max(1, Number.parseInt(config.limit, 10) || 12);
  config.loadMore = String(config.loadMore).toLowerCase() !== 'false';
  config.contentTypes = String(config.contentTypes)
    .split(',')
    .map((type) => type.trim().toLowerCase())
    .filter(Boolean);

  return config;
}

async function loadIndex(source) {
  if (indexCache.has(source)) return indexCache.get(source);

  const response = await fetch(source);
  if (!response.ok) {
    throw new Error(`Unable to load ${source}: ${response.status}`);
  }

  const json = await response.json();
  if (!Array.isArray(json.data)) {
    throw new Error(`Invalid query index: ${source}`);
  }

  indexCache.set(source, json.data);
  return json.data;
}

function getSortDate(item) {
  const subType = String(item.contentSubType || '').toLowerCase();
  if (subType === 'event') {
    return item.eventDate || item.publishDate;
  }
  return item.publishDate;
}

function sortItems(items) {
  return [...items].sort((a, b) => {
    const dateA = new Date(getSortDate(a) || 0).getTime();
    const dateB = new Date(getSortDate(b) || 0).getTime();
    return dateB - dateA;
  });
}

function createCard(item) {
  const card = document.createElement('article');
  card.className = 'content-listing-card';

  const path = item.path || '';
  const subType = String(item.contentSubType || '').toLowerCase();
  const type = subType || String(item.contentType || '').toLowerCase();
  const title = item.title || 'Untitled';
  const description = item.description || '';
  const eventDate = item.eventDate || '';
  const publishDate = item.publishDate || '';
  const displayDate = type === 'event' ? eventDate || publishDate : publishDate;

  if (item.image) {
    const imageLink = document.createElement('a');
    imageLink.href = path;
    imageLink.className = 'content-listing-image-link';
    imageLink.setAttribute('aria-label', title);

    const image = document.createElement('img');
    image.src = item.image;
    image.alt = '';
    image.loading = 'lazy';
    imageLink.append(image);
    card.append(imageLink);
  }

  const body = document.createElement('div');
  body.className = 'content-listing-card-body';

  const meta = document.createElement('p');
  meta.className = 'content-listing-meta';
  meta.textContent = [subType, item.category].filter(Boolean).join(' / ');
  body.append(meta);

  const heading = document.createElement('h2');
  heading.className = 'content-listing-title';
  const link = document.createElement('a');
  link.href = path;
  link.textContent = title;
  heading.append(link);
  body.append(heading);

  if (description) {
    const summary = document.createElement('p');
    summary.className = 'content-listing-description';
    summary.textContent = description;
    body.append(summary);
  }

  if (displayDate) {
    const time = document.createElement('time');
    time.className = 'content-listing-date';
    time.dateTime = displayDate;
    time.textContent = displayDate;
    body.append(time);
  }

  if (subType === 'event' && item.location) {
    const location = document.createElement('p');
    location.className = 'content-listing-location';
    location.textContent = item.location;
    body.append(location);
  }

  card.append(body);
  return card;
}

function createStatus(message) {
  const status = document.createElement('p');
  status.className = 'content-listing-status';
  status.setAttribute('aria-live', 'polite');
  status.textContent = message;
  return status;
}

export default async function decorate(block) {
  const config = parseConfig(block);
  block.replaceChildren();

  const list = document.createElement('div');
  list.className = 'content-listing-list';
  block.append(list);

  const status = createStatus('Loading content...');
  block.append(status);

  try {
    const indexItems = await loadIndex(config.source);
    let items = indexItems.filter((item) => {
      const type = String(item.contentType || '').toLowerCase();
      return !config.contentTypes.length || config.contentTypes.includes(type);
    });

    if (config.locale) {
      items = items.filter(
        (item) => String(item.locale || '').toLowerCase() === config.locale.toLowerCase(),
      );
    }

    items = sortItems(items);
    status.remove();

    if (!items.length) {
      block.append(createStatus(config.emptyMessage));
      return;
    }

    let offset = 0;
    const loadMore = document.createElement('button');
    loadMore.type = 'button';
    loadMore.className = 'content-listing-load-more';
    loadMore.textContent = 'Load more';

    const renderNext = () => {
      const nextItems = items.slice(offset, offset + config.limit);
      nextItems.forEach((item) => list.append(createCard(item)));
      offset += nextItems.length;
      loadMore.hidden = offset >= items.length;
    };

    renderNext();

    if (config.loadMore && items.length > config.limit) {
      loadMore.addEventListener('click', () => {
        renderNext();
        if (offset >= items.length) {
          loadMore.hidden = true;
          block.append(createStatus(`Showing all ${items.length} items.`));
        }
      });
      block.append(loadMore);
    }
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Unable to load content listing', error);
    status.textContent = 'Unable to load content. Please try again later.';
  }
}
