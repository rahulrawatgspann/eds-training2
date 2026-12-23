import { moveInstrumentation } from '../../scripts/scripts.js';

let count = 0;

export default function decorate(block) {
  count += 1;
  const list = document.createElement('div');
  list.className = 'flex gap-2 overflow-x-auto border-b border-gray-300';
  list.setAttribute('role', 'tablist');

  const tabs = [];
  const panels = [];
  [...block.children].forEach((row, i) => {
    const [label, body] = row.children;
    const id = `tabs-${count}-${i}`;

    const tab = document.createElement('button');
    tab.type = 'button';
    tab.id = `${id}-tab`;
    tab.className = 'm-0 shrink-0 rounded-none border-0 border-b-2 border-transparent bg-transparent px-4 py-3 font-semibold text-gray-600 hover:bg-gray-100 aria-selected:border-blue-600 aria-selected:text-blue-700';
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', id);
    tab.textContent = label?.textContent.trim() || `Tab ${i + 1}`;
    if (label) moveInstrumentation(label, tab);

    const panel = document.createElement('div');
    panel.id = id;
    panel.className = 'py-4 [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6';
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    moveInstrumentation(row, panel);
    if (body) panel.append(body);

    tabs.push(tab);
    panels.push(panel);
    list.append(tab);
  });
  block.replaceChildren(list, ...panels);

  const select = (index) => {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', i === index);
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
  };
  select(0);

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(i));
    tab.addEventListener('keydown', (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      const next = (i + step + tabs.length) % tabs.length;
      select(next);
      tabs[next].focus();
    });
  });

  // Universal Editor: show the tab the author selects
  block.addEventListener('aue:ui-select', (event) => {
    const index = panels.findIndex((panel) => panel.contains(event.target));
    const tabIndex = tabs.indexOf(event.target);
    if (index >= 0 || tabIndex >= 0) select(Math.max(index, tabIndex));
  });
}
