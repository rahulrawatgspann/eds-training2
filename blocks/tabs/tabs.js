import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;

  const tabList = document.createElement('div');
  tabList.className = 'tabs-list flex flex-wrap gap-2 border-b border-gray-200';
  tabList.setAttribute('role', 'tablist');

  const panels = document.createElement('div');
  panels.className = 'tabs-panels';

  const tabs = [];

  rows.forEach((row, index) => {
    const columns = [...row.children];
    const title = columns[0]?.textContent.trim() || `Tab ${index + 1}`;
    const content = columns[1] || columns[0];
    const tabId = `tab-${index + 1}`;
    const panelId = `panel-${index + 1}`;

    const tab = document.createElement('button');
    tab.type = 'button';
    tab.id = tabId;
    tab.className = 'tabs-tab border-0 border-b-2 border-transparent px-4 py-3 font-semibold';
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panelId);
    tab.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
    tab.tabIndex = index === 0 ? 0 : -1;
    tab.textContent = title;
    tabList.append(tab);
    tabs.push(tab);

    const panel = document.createElement('section');
    moveInstrumentation(row, panel);
    panel.id = panelId;
    panel.className = 'tabs-panel py-6';
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tabId);
    panel.hidden = index !== 0;
    if (columns.length > 1) {
      while (content.firstElementChild) panel.append(content.firstElementChild);
    } else {
      panel.textContent = content.textContent;
    }
    panels.append(panel);

    tab.addEventListener('click', () => {
      tabs.forEach((otherTab, tabIndex) => {
        const selected = tabIndex === index;
        otherTab.setAttribute('aria-selected', selected ? 'true' : 'false');
        otherTab.tabIndex = selected ? 0 : -1;
        panels.children[tabIndex].hidden = !selected;
      });
    });

    tab.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      let targetIndex = index;
      if (event.key === 'ArrowLeft') targetIndex = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'ArrowRight') targetIndex = (index + 1) % tabs.length;
      if (event.key === 'Home') targetIndex = 0;
      if (event.key === 'End') targetIndex = tabs.length - 1;
      tabs[targetIndex].focus();
      tabs[targetIndex].click();
    });
  });

  block.replaceChildren(tabList, panels);
}
