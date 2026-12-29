import { moveInstrumentation } from '../../scripts/scripts.js';

const TAB = 'inline-block border-0 border-b-2 border-solid pb-1 text-lg font-bold no-underline transition-colors motion-reduce:transition-none hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--link-color)]';
const TAB_IDLE = 'border-transparent text-[var(--link-color)] hover:border-[var(--link-color)]';
const TAB_ACTIVE = 'border-[#c43d50] text-[#c43d50]';
const TAB_DOT = "before:mr-3 before:text-[#c5c5c5] before:content-['•']";

const URL_PATTERN = /^(\/|https?:\/\/)/;

/* Reads the repeated tabs: a label and a page URL, separated by <hr>. */
function getTabEntries(tabField) {
  if (!tabField) return [];

   const cell = tabField.firstElementChild || tabField;
  // Unwrap a single <p> wrapper if one is present.
  const container = cell.children.length === 1 && cell.firstElementChild.tagName === 'P'
    ? cell.firstElementChild
    : cell;

  const groups = [];
  let currentGroup = [];

  [...container.children].forEach((child) => {
    if (child.tagName === 'HR') {
      if (currentGroup.length) groups.push(currentGroup);
      currentGroup = [];
    } else {
      currentGroup.push(child);
    }
  });
  if (currentGroup.length) groups.push(currentGroup);

  return groups.map((group) => {
    const labelElement = group.find(
      (el) => !el.querySelector('a[href]') && el.textContent.trim(),
    );
    const link = group.map((el) => el.querySelector('a[href]')).find(Boolean);
    // the URL can arrive as a link or as plain text
    const urlElement = group.find(
      (el) => el !== labelElement && URL_PATTERN.test(el.textContent.trim()),
    );

    return {
      label: labelElement?.textContent.trim() || '',
      url: link?.getAttribute('href') || urlElement?.textContent.trim() || '',
    };
  }).filter((tab) => tab.label && tab.url);
}

function getPagePath(url) {
  try {
    const { pathname } = new URL(url, window.location.origin);
    return pathname.replace(/\.html$/, '').replace(/\/+$/, '') || '/';
  } catch {
    return '';
  }
}

/* Moves the authored content into a new container and keeps the editor attributes. */
function moveContent(target, row) {
  const cell = row?.firstElementChild;
  if (!cell) return;
  moveInstrumentation(cell, target);
  while (cell.firstChild) target.append(cell.firstChild);
}

function createTabs(tabs, activeIndex, currentPath) {
  const navigation = document.createElement('nav');
  navigation.className = 'mb-6';
  navigation.setAttribute('aria-label', 'Related pages');

  const list = document.createElement('ul');
  list.className = 'm-0 flex list-none flex-wrap items-center gap-x-3 gap-y-2 p-0';

  tabs.forEach((tab, index) => {
    const item = document.createElement('li');
    item.className = `m-0 flex items-center p-0 ${index ? TAB_DOT : ''}`;

    const link = document.createElement('a');
    link.href = tab.url;
    link.textContent = tab.label;

    // The author's choice wins; otherwise match the current page URL.
    const isActive = activeIndex >= 0
      ? index === activeIndex
      : Boolean(currentPath) && getPagePath(tab.url) === currentPath;

    link.className = `${TAB} ${isActive ? TAB_ACTIVE : TAB_IDLE}`;
    if (isActive) link.setAttribute('aria-current', 'page');

    item.append(link);
    list.append(item);
  });

  navigation.append(list);
  return navigation;
}

export default function decorate(block) {
  const rows = [...block.children];

  const tabs = getTabEntries(rows[0]);
  const [, headingRow, descriptionRow, imageRow, activeRow] = rows;

  // A tab number that doesn't exist is ignored, and the current page is matched instead.
  const position = parseInt(activeRow?.textContent.trim(), 10);
  const activeIndex = position >= 1 && position <= tabs.length ? position - 1 : -1;

  const picture = imageRow?.querySelector('picture');

  const layout = document.createElement('div');
  layout.className = `mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-8 ${picture ? 'min-[769px]:grid-cols-2 min-[769px]:gap-12' : ''}`;

  const content = document.createElement('div');
  content.className = 'min-w-0';

  if (tabs.length) {
    const navigation = createTabs(tabs, activeIndex, getPagePath(window.location.pathname));
    moveInstrumentation(rows[0].firstElementChild, navigation);
    content.append(navigation);
  }

  if (headingRow) {
    const heading = document.createElement('div');
    heading.className = 'mb-4 text-[#164c70]';
    moveContent(heading, headingRow);
    content.append(heading);
  }

  if (descriptionRow) {
    const description = document.createElement('div');
    description.className = 'leading-[1.9] text-[#536774] [&_p]:mb-3 [&_p]:mt-0';
    moveContent(description, descriptionRow);
    content.append(description);
  }

  layout.append(content);

  if (picture) {
    const media = document.createElement('div');
    media.className = 'min-w-0';
    moveInstrumentation(imageRow.firstElementChild, media);
    picture.classList.add('block', 'w-full');
    picture.querySelector('img')?.classList.add('block', 'h-auto', 'max-h-[260px]', 'w-full', 'rounded-xl', 'object-cover', 'min-[769px]:max-h-[420px]'); 
    media.append(picture);
    layout.append(media);
  }

  block.classList.add('box-border', 'w-full', 'px-4', 'py-8', 'min-[769px]:px-6', 'min-[769px]:py-12');
  block.replaceChildren(layout);
}
