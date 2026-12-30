import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;

  const accordion = document.createElement('div');
  accordion.className = 'accordion-list w-full px-4 py-10 sm:px-8 lg:px-16';

  rows.forEach((row, index) => {
    const columns = [...row.children];
    const title = columns[0]?.textContent.trim() || `Item ${index + 1}`;
    const content = columns[1] || columns[0];
    const itemId = `accordion-item-${index + 1}`;

    const item = document.createElement('section');
    item.className = 'accordion-item mb-4 overflow-hidden rounded-lg bg-white';
    moveInstrumentation(row, item);

    const heading = document.createElement('h2');
    heading.className = 'accordion-heading m-0';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'accordion-trigger flex w-full items-center justify-between gap-6 border-0 bg-white px-6 py-5 text-left';
    trigger.id = `${itemId}-trigger`;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', `${itemId}-panel`);

    const triggerText = document.createElement('span');
    triggerText.className = 'accordion-title text-lg font-bold leading-7 text-gray-900 md:text-xl';
    triggerText.textContent = title;

    const icon = document.createElement('span');
    icon.className = 'accordion-icon flex-shrink-0 text-3xl font-light leading-none text-blue-700';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = '+';

    trigger.append(triggerText, icon);
    heading.append(trigger);

    const panel = document.createElement('div');
    panel.id = `${itemId}-panel`;
    panel.className = 'accordion-panel bg-white px-6 pb-6 text-base leading-7 text-gray-700';
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-labelledby', trigger.id);
    panel.hidden = true;

    if (columns.length > 1) {
      while (content.firstElementChild) panel.append(content.firstElementChild);
    } else {
      panel.textContent = content.textContent;
    }

    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      panel.hidden = expanded;
      icon.textContent = expanded ? '+' : '−';
    });

    item.append(heading, panel);
    accordion.append(item);
  });

  block.replaceChildren(accordion);
}
