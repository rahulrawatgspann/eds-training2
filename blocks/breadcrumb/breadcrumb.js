import {
  li,
  nav,
  ol,
  span,
} from '../../scripts/dom-builder.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

function getCellText(row) {
  return row?.textContent.trim() || '';
}

function isEnabled(row, fallback) {
  const value = getCellText(row).toLowerCase();
  if (value === 'true') return true;
  if (value === 'false') return false;
  return fallback;
}

function isBooleanValue(row) {
  return ['true', 'false'].includes(getCellText(row).toLowerCase());
}

function isSeparatorValue(value) {
  return value !== '' && /^[^a-z0-9]+$/i.test(value);
}

function createSeparator(separator) {
  return span({
    class: 'mx-2 text-grey-15',
    'aria-hidden': 'true',
  }, separator);
}

export default function decorate(block) {
  const rows = [...block.children];
  const settingsRows = rows.slice(0, 4);
  const currentPageIndex = settingsRows.findIndex(isBooleanValue);
  const settingsCount = currentPageIndex >= 0 ? currentPageIndex + 1 : 4;
  const homeRow = rows[0];
  const homeLabelRow = rows[1];
  const separatorRow = rows[Math.max(0, settingsCount - 2)];
  const currentPageRow = currentPageIndex >= 0 ? rows[currentPageIndex] : null;
  const itemRows = rows.slice(settingsCount);
  const homeLink = homeRow?.querySelector('a');
  const authoredHomeLabel = getCellText(homeLabelRow);
  const homeLabel = (isSeparatorValue(authoredHomeLabel) ? '' : authoredHomeLabel)
    || homeLink?.textContent.trim()
    || 'Home';
  const authoredSeparator = getCellText(separatorRow);
  const separator = isBooleanValue(separatorRow) ? '/' : authoredSeparator || '/';
  const showCurrentPage = isEnabled(currentPageRow, true);
  const currentPageHeading = document.querySelector('main h1');
  const currentPageLabel = currentPageHeading?.textContent.trim() || document.title.trim();
  const list = ol({
    class: 'm-0 flex list-none flex-wrap items-center p-0 text-sm',
  });
  const breadcrumb = nav({
    class: 'mx-auto max-w-screen-xl px-4 py-3',
    'aria-label': 'Breadcrumb',
  }, list);
  let hasItem = false;

  if (homeLink && homeLabel) {
    const homeItem = li({ class: 'flex items-center' });
    homeLink.textContent = homeLabel;
    homeLink.classList.add('text-blue-default', 'underline-offset-2', 'hover:underline');
    homeItem.append(homeLink);
    moveInstrumentation(homeRow, homeItem);
    list.append(homeItem);
    hasItem = true;
  }

  itemRows.forEach((row) => {
    const itemLink = row.querySelector('a');
    if (!itemLink) return;

    const label = itemLink.textContent.trim();
    if (!label) return;

    const item = li({ class: 'flex items-center' });
    if (hasItem) item.append(createSeparator(separator));
    item.append(itemLink);
    itemLink.classList.add('text-blue-default', 'underline-offset-2', 'hover:underline');
    moveInstrumentation(row, item);
    list.append(item);
    hasItem = true;
  });

  if (showCurrentPage && currentPageLabel) {
    const currentItem = li({ class: 'flex items-center' });
    if (hasItem) currentItem.append(createSeparator(separator));
    currentItem.append(span({
      class: 'font-semibold text-grey-dark',
      'aria-current': 'page',
    }, currentPageLabel));
    list.append(currentItem);
    hasItem = true;
  }

  if (!hasItem) {
    block.replaceChildren();
    return;
  }

  block.replaceChildren(breadcrumb);
}
