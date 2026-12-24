import { moveInstrumentation } from '../../scripts/scripts.js';

let accordionCounter = 0;

function unwrapSingleParagraph(container) {
  const children = [...container.children];
  if (children.length === 1 && children[0].tagName === 'P' && container.childNodes.length === 1) {
    return [...children[0].childNodes];
  }
  return [...container.childNodes];
}

function parseBooleanCell(cell) {
  if (!cell) return false;
  const val = cell.textContent.trim().toLowerCase();
  return val === 'true' || val === '1' || val === 'yes';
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
  const listContainer = document.createElement('div');
  listContainer.className = 'accordion-list';

  let itemIndex = 0;

  rows.forEach((row) => {
    const cells = [...row.children];

    // Block-level heading row from the `accordion` model typically has 1 cell
    // (or is instrumented as the block itself rather than accordion-item)
    if (cells.length === 1) {
      const headingNodes = unwrapSingleParagraph(cells[0]);
      const text = headingNodes.map((n) => n.textContent || '').join('').trim();
      if (text) {
        const headingEl = document.createElement('h2');
        headingEl.className = 'accordion-heading';
        headingEl.append(...headingNodes);
        moveInstrumentation(row, headingEl);
        fragment.append(headingEl);
      }
      row.remove();
      return;
    }

    if (cells.length < 2) {
      row.remove();
      return;
    }

    const [labelCell, bodyCell, openCell] = cells;
    const isItemOpen = parseBooleanCell(openCell);
    if (openCell) openCell.remove();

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

    if (isItemOpen || (isFirstOpen && itemIndex === 0)) {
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
    listContainer.append(details);
    itemIndex += 1;
    row.remove();
  });

  fragment.append(listContainer);
  block.replaceChildren(fragment);
}
