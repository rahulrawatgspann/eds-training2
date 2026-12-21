import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;

  const accordion = document.createElement('div');
  accordion.className = 'accordion-list';

  rows.forEach((row, index) => {
    const columns = [...row.children];
    const title = columns[0]?.textContent.trim() || `Item ${index + 1}`;
    const content = columns[1] || columns[0];
    const itemId = `accordion-item-${index + 1}`;

    const item = document.createElement('section');
    item.className = 'accordion-item border-b border-gray-200';
    moveInstrumentation(row, item);

    const heading = document.createElement('h2');
    heading.className = 'accordion-heading m-0';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'accordion-trigger flex w-full items-center justify-between gap-4 border-0 px-0 py-4 text-left';
    trigger.id = `${itemId}-trigger`;
    trigger.setAttribute('aria-expanded', index === 0 ? 'true' : 'false');
    trigger.setAttribute('aria-controls', `${itemId}-panel`);

    const triggerText = document.createElement('span');
    triggerText.className = 'accordion-title';
    triggerText.textContent = title;

    const icon = document.createElement('span');
    icon.className = 'accordion-icon flex-shrink-0';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = index === 0 ? '−' : '+';

    trigger.append(triggerText, icon);
    heading.append(trigger);

    const panel = document.createElement('div');
    panel.id = `${itemId}-panel`;
    panel.className = 'accordion-panel pb-4';
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-labelledby', trigger.id);
    panel.hidden = index !== 0;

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
