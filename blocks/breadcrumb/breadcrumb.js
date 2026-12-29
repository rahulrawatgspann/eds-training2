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

function createSeparator(separator) {
  return span({
    class: 'mx-2 text-grey-15',
    'aria-hidden': 'true',
  }, separator);
}

export default function decorate(block) {
  const rows = [...block.children];
  const [homeRow, homeLabelRow, separatorRow, currentPageRow] = rows.slice(0, 4);
  const itemRows = rows.slice(4);
  const homeLink = homeRow?.querySelector('a');
  const homeLabel = getCellText(homeLabelRow) || 'Home';
  const separator = getCellText(separatorRow) || '/';
  const showCurrentPage = isEnabled(currentPageRow, true);
  const currentPageHeading = document.querySelector('main h1');
  const currentPageLabel = currentPageHeading?.textContent.trim();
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
