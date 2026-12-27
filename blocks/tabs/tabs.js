import { moveInstrumentation } from '../../scripts/scripts.js';

let tabsCounter = 0;

export default function decorate(block) {
  tabsCounter += 1;
  const rows = [...block.children]
    .filter((row) => row.children[0]?.textContent.trim());
  const tabList = document.createElement('div');
  tabList.className = 'tabs-tab-list';
  tabList.setAttribute('role', 'tablist');
  tabList.setAttribute('aria-label', 'Tabs');

  const tabPanels = document.createElement('div');
  tabPanels.className = 'tabs-panels';

  const tabs = rows.map((row, index) => {
    const tabId = `tabs-${tabsCounter}-tab-${index + 1}`;
    const panelId = `tabs-${tabsCounter}-panel-${index + 1}`;
    const columns = [...row.children];
    const title = columns[0].textContent.trim();
    const content = columns[1] || document.createElement('div');

    const tab = document.createElement('button');
    tab.className = 'tabs-tab';
    tab.type = 'button';
    tab.id = tabId;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panelId);
    tab.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
    tab.tabIndex = index === 0 ? 0 : -1;
    tab.textContent = title;
    if (columns[0]) moveInstrumentation(columns[0], tab);

    const panel = document.createElement('div');
    panel.className = 'tabs-panel';
    panel.id = panelId;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tabId);
    panel.tabIndex = 0;
    panel.hidden = index !== 0;
    moveInstrumentation(content, panel);
    panel.append(...content.childNodes);

    tab.addEventListener('click', () => {
      [...tabList.querySelectorAll('[role="tab"]')].forEach((item) => {
        const isSelected = item === tab;
        item.setAttribute('aria-selected', isSelected ? 'true' : 'false');
        item.tabIndex = isSelected ? 0 : -1;
      });
      tabPanels.querySelectorAll('[role="tabpanel"]').forEach((item) => {
        item.hidden = item !== panel;
      });
    });

    tabList.append(tab);
    tabPanels.append(panel);
    return tab;
  });

  tabList.addEventListener('keydown', (event) => {
    const currentIndex = tabs.indexOf(document.activeElement);
    if (currentIndex === -1 || tabs.length === 0) return;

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
    tabs[nextIndex].focus();
    tabs[nextIndex].click();
  });

  if (tabs.length > 0) {
    block.replaceChildren(tabList, tabPanels);
  } else {
    block.replaceChildren();
  }
}
