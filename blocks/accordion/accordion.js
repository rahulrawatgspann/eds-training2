import { moveInstrumentation } from '../../scripts/scripts.js';

let accordionCounter = 0;
const VALID_HEADINGS = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6']);

function normalizeHeadingTag(rawValue, fallback = 'h3') {
  const normalized = (rawValue || '').trim().toLowerCase();
  return VALID_HEADINGS.has(normalized) ? normalized : fallback;
}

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

function isHeadingLevelCell(cell) {
  if (!cell) return false;
  const text = cell.textContent.trim().toLowerCase();
  return VALID_HEADINGS.has(text);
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

  let pendingBlockHeadingNodes = null;
  let pendingBlockHeadingRow = null;
  let pendingBlockHeadingLevel = 'h2';
  let itemIndex = 0;

  rows.forEach((row) => {
    const cells = [...row.children];

    // Block-level heading row (1 cell)
    if (cells.length === 1) {
      const nodes = unwrapSingleParagraph(cells[0]);
      const text = nodes.map((n) => n.textContent || '').join('').trim();

      // If a previous 1-cell row held the heading text and this 1-cell row is its h1-h6 level
      if (pendingBlockHeadingNodes && isHeadingLevelCell(cells[0])) {
        pendingBlockHeadingLevel = normalizeHeadingTag(text, 'h2');
        row.remove();
        return;
      }

      if (text) {
        pendingBlockHeadingNodes = nodes;
        pendingBlockHeadingRow = row;
      }
      row.remove();
      return;
    }

    if (cells.length < 2) {
      row.remove();
      return;
    }

    // Check if cell[1] is a headingLevel (h1-h6) from the item model:
    // Model order: [heading, headingLevel, panel, openByDefault]
    const labelCell = cells[0];
    let itemHeadingLevel = 'h3';
    let bodyCell = cells[1];
    let openCell = cells[2];

    if (isHeadingLevelCell(cells[1]) && cells.length >= 3) {
      itemHeadingLevel = normalizeHeadingTag(cells[1].textContent, 'h3');
      [, , bodyCell, openCell] = cells;
    }

    const isItemOpen = parseBooleanCell(openCell);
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

    const itemHeadingEl = document.createElement(itemHeadingLevel);
    itemHeadingEl.className = 'accordion-item-heading';
    itemHeadingEl.append(...labelNodes);
    summary.append(itemHeadingEl);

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

  if (pendingBlockHeadingNodes) {
    const blockHeadingEl = document.createElement(pendingBlockHeadingLevel);
    blockHeadingEl.className = 'accordion-heading';
    blockHeadingEl.append(...pendingBlockHeadingNodes);
    if (pendingBlockHeadingRow) {
      moveInstrumentation(pendingBlockHeadingRow, blockHeadingEl);
    }
    fragment.append(blockHeadingEl);
  }

  fragment.append(listContainer);
  block.replaceChildren(fragment);
}
