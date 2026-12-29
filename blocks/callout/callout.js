import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const inner = document.createElement('div');
  inner.className = 'callout-inner';
  const content = document.createElement('div');
  content.className = 'callout-content';
  const actions = document.createElement('div');
  actions.className = 'callout-actions';

  if (block.firstElementChild) moveInstrumentation(block.firstElementChild, inner);

  [...block.children].forEach((row) => {
    const cells = [...row.children];
    cells.forEach((cell) => {
      const links = [...cell.querySelectorAll('a')];
      const isLinkOnly = links.length > 0
        && cell.textContent.trim() === links.map((a) => a.textContent.trim()).join('');
      const wrapper = document.createElement('div');
      while (cell.firstChild) wrapper.append(cell.firstChild);
      if (isLinkOnly) {
        links.forEach((a) => a.classList.add('callout-button'));
        actions.append(...wrapper.childNodes);
      } else if (wrapper.textContent.trim()) {
        // standalone CTA paragraphs inside richtext also become actions
        wrapper.querySelectorAll(':scope > p').forEach((p) => {
          const a = p.querySelector('a');
          if (a && p.textContent.trim() === a.textContent.trim()) {
            a.classList.add('callout-button');
            actions.append(p);
          }
        });
        content.append(...wrapper.childNodes);
      }
    });
  });

  inner.append(content);
  if (actions.childNodes.length) inner.append(actions);
  block.replaceChildren(inner);
}
