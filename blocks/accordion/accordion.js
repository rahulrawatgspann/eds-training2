export default function decorate(block) {
  const rows = [...block.children];

  rows.forEach((row) => {
    const [labelCell, bodyCell] = [...row.children];
    if (!labelCell || !bodyCell) return;

    const details = document.createElement('details');
    details.className = 'accordion-item';

    const summary = document.createElement('summary');
    summary.className = 'accordion-label';
    summary.append(...labelCell.childNodes);

    const panel = document.createElement('div');
    panel.className = 'accordion-panel';
    panel.append(...bodyCell.childNodes);

    details.append(summary, panel);
    row.replaceWith(details);
  });
}
