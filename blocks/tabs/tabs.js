import { moveInstrumentation } from '../../scripts/scripts.js';

let tabsInstanceCount = 0;

function createFieldWrapper(cell, className) {
  const wrapper = document.createElement('div');
  wrapper.className = className;

  if (cell) {
    moveInstrumentation(cell, wrapper);
    wrapper.append(...cell.childNodes);
  }

  return wrapper;
}

function getUniqueIdPrefix(tabCount) {
  let prefix;
  let hasCollision;

  do {
    tabsInstanceCount += 1;
    prefix = `tabs-${tabsInstanceCount}`;
    hasCollision = false;

    for (let index = 0; index < tabCount; index += 1) {
      const tabId = `${prefix}-tab-${index + 1}`;
      const panelId = `${prefix}-panel-${index + 1}`;
      if (document.getElementById(tabId) || document.getElementById(panelId)) {
        hasCollision = true;
        break;
      }
    }
  } while (hasCollision);

  return prefix;
}

/**
 * Decorates a Tabs block using its dynamically authored Tab Item rows.
 * @param {Element} block The Tabs block element
 */
export default function decorate(block) {
  const rows = [...block.children];
  if (rows.length === 0) return;

  const idPrefix = getUniqueIdPrefix(rows.length);
  const tabList = document.createElement('div');
  tabList.className = 'tabs-tab-list';
  tabList.setAttribute('role', 'tablist');
  tabList.setAttribute('aria-label', 'Tabs');

  const tabPanels = document.createElement('div');
  tabPanels.className = 'tabs-panels';

  const tabs = rows.map((row, index) => {
    const tabId = `${idPrefix}-tab-${index + 1}`;
    const panelId = `${idPrefix}-panel-${index + 1}`;
    const columns = [...row.children];
    const label = columns[0]?.textContent.trim() || 'Untitled tab';

    const tab = document.createElement('button');
    tab.className = 'tabs-tab';
    tab.type = 'button';
    tab.id = tabId;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panelId);
    tab.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
    tab.tabIndex = index === 0 ? 0 : -1;
    tab.textContent = label;
    if (columns[0]) moveInstrumentation(columns[0], tab);

    const panel = document.createElement('div');
    panel.className = 'tabs-panel';
    panel.id = panelId;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tabId);
    panel.tabIndex = 0;
    panel.hidden = index !== 0;
    moveInstrumentation(row, panel);

    const layout = document.createElement('div');
    layout.className = 'tabs-panel-layout';

    const copy = document.createElement('div');
    copy.className = 'tabs-panel-copy';
    copy.append(
      createFieldWrapper(columns[1], 'tabs-panel-heading'),
      createFieldWrapper(columns[2], 'tabs-panel-description'),
    );

    const image = createFieldWrapper(columns[3], 'tabs-panel-image');
    if (!image.querySelector('picture img, img')) image.hidden = true;

    layout.append(copy, image);
    panel.append(layout);

    tabList.append(tab);
    tabPanels.append(panel);
    return { button: tab, panel };
  });

  const activateTab = (activeIndex) => {
    tabs.forEach(({ button, panel }, index) => {
      const isActive = index === activeIndex;
      button.setAttribute('aria-selected', isActive ? 'true' : 'false');
      button.tabIndex = isActive ? 0 : -1;
      panel.hidden = !isActive;
    });
  };

  tabList.addEventListener('click', (event) => {
    const clickedTab = event.target.closest('[role="tab"]');
    if (!clickedTab || !tabList.contains(clickedTab)) return;

    const clickedIndex = tabs.findIndex(({ button }) => button === clickedTab);
    if (clickedIndex !== -1) activateTab(clickedIndex);
  });

  tabList.addEventListener('keydown', (event) => {
    const currentIndex = tabs.findIndex(({ button }) => button === event.target);
    if (currentIndex === -1) return;

    let nextIndex;
    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % tabs.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = tabs.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    tabs[nextIndex].button.focus();
    activateTab(nextIndex);
  });

  block.replaceChildren(tabList, tabPanels);
}
