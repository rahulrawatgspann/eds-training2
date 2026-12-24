import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const rows = [...block.children];

  rows.forEach((row) => {
    const cells = [...row.children];
    if (cells.length < 2) return;

    const [labelCell, bodyCell] = cells;

    const details = document.createElement('details');
    details.className = 'accordion-item';

    const summary = document.createElement('summary');
    summary.className = 'accordion-label';
    summary.append(...labelCell.childNodes);

    const panel = document.createElement('div');
    panel.className = 'accordion-panel';
    panel.append(...bodyCell.childNodes);

    moveInstrumentation(row, details);
    details.append(summary, panel);
    row.replaceWith(details);
  });
}
