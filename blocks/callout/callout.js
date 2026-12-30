import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * Callout
 * Filled rounded text panel. Every row/cell is rich text (heading, paragraphs, lists, links);
 * all cells are merged into one panel body. Link-only paragraphs are grouped into an actions row.
 */
export default function decorate(block) {
  const body = document.createElement('div');
  body.className = 'callout-body';

  [...block.children].forEach((row, i) => {
    if (i === 0) moveInstrumentation(row, body);
    [...row.children].forEach((cell) => body.append(...cell.childNodes));
  });

  const actionParas = [...body.querySelectorAll(':scope > p')].filter((p) => {
    const links = [...p.querySelectorAll('a')];
    return links.length > 0
      && p.textContent.trim() === links.map((a) => a.textContent.trim()).join('').trim();
  });
  if (actionParas.length) {
    const actions = document.createElement('div');
    actions.className = 'callout-actions';
    actionParas[0].before(actions);
    actions.append(...actionParas);
  }

  block.replaceChildren(body);
}
