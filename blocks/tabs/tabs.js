import { moveInstrumentation } from '../../scripts/scripts.js';

let count = 0;

export default function decorate(block) {
  count += 1;
  const list = document.createElement('div');
  list.className = 'flex gap-1 overflow-x-auto rounded-full bg-slate-100 p-1.5';
  list.setAttribute('role', 'tablist');

  const tabs = [];
  const panels = [];
  [...block.children].forEach((row, i) => {
    const [label, body] = row.children;
    const id = `tabs-${count}-${i}`;

    const tab = document.createElement('button');
    tab.type = 'button';
    tab.id = `${id}-tab`;
    tab.className = 'm-0 shrink-0 grow rounded-full border-0 bg-transparent px-5 py-2.5 text-base font-semibold leading-normal text-slate-600 transition hover:bg-white/60 hover:text-slate-900 aria-selected:bg-white aria-selected:text-teal-800 aria-selected:shadow focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-700';
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', id);
    tab.textContent = label?.textContent.trim() || `Tab ${i + 1}`;
    if (label) moveInstrumentation(label, tab);

    const panel = document.createElement('div');
    panel.id = id;
    panel.className = 'mt-4 rounded-2xl border border-slate-200 bg-white p-6 leading-relaxed text-slate-600 shadow-sm md:p-8 [&_a]:text-teal-800 [&_a]:underline [&_a]:underline-offset-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6 [&>:first-child]:mt-0 [&>:last-child]:mb-0';
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    moveInstrumentation(row, panel);
    if (body) panel.append(body);

    tabs.push(tab);
    panels.push(panel);
    list.append(tab);
  });
  block.classList.add('my-8');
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
