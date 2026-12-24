import { moveInstrumentation } from '../../scripts/scripts.js';

let accordionCounter = 0;

function unwrapSingleParagraph(container) {
  const children = [...container.children];
  if (children.length === 1 && children[0].tagName === 'P' && container.childNodes.length === 1) {
    return [...children[0].childNodes];
  }
  return [...container.childNodes];
}

export default function decorate(block) {
  if (block.dataset.decorated === 'true') return;
  block.dataset.decorated = 'true';

  accordionCounter += 1;
  const groupName = `accordion-group-${accordionCounter}`;
  const isExclusive = block.classList.contains('exclusive');
  const isFirstOpen = block.classList.contains('first-open');

  const rows = [...block.children];
  const fragment = document.createDocumentFragment();

  rows.forEach((row, index) => {
    const cells = [...row.children];
    if (cells.length < 2) {
      row.remove();
      return;
    }

    const [labelCell, bodyCell] = cells;
    const labelNodes = unwrapSingleParagraph(labelCell);
    const hasLabelContent = labelNodes.some(
      (node) => node.nodeType !== Node.TEXT_NODE || node.textContent.trim() !== '',
    );
    const hasBodyContent = bodyCell.textContent.trim() !== '' || bodyCell.querySelector('img, video, iframe, svg');

    if (!hasLabelContent && !hasBodyContent) {
      row.remove();
      return;
    }

    const details = document.createElement('details');
    details.className = 'accordion-item';

    if (isExclusive) {
      details.name = groupName;
    }

    const shouldOpen = isFirstOpen && index === 0;
    if (shouldOpen) {
      details.open = true;
    }

    const summary = document.createElement('summary');
    summary.className = 'accordion-label';
    summary.append(...labelNodes);

    const panel = document.createElement('div');
    panel.className = 'accordion-panel';

    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'accordion-panel-inner';
    contentWrapper.append(...bodyCell.childNodes);
    panel.append(contentWrapper);

    moveInstrumentation(row, details);
    details.append(summary, panel);
    fragment.append(details);
    row.remove();
  });

  block.replaceChildren(fragment);
}
