import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * Stat tiles. Authored cells per item: [value] [suffix] [label]
 * (e.g. "350" "+" "Commerce Engineers"). Two cells are read as [value] [label].
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    moveInstrumentation(row, li);
    const cells = [...row.children];
    const [valueCell] = cells;
    const labelCell = cells.length > 1 ? cells[cells.length - 1] : null;
    const suffixCell = cells.length > 2 ? cells[1] : null;

    const figure = document.createElement('p');
    figure.className = 'cards-stats-value';
    const number = document.createElement('span');
    number.className = 'cards-stats-number';
    number.textContent = valueCell ? valueCell.textContent.trim() : '';
    figure.append(number);
    if (suffixCell && suffixCell.textContent.trim()) {
      const suffix = document.createElement('span');
      suffix.className = 'cards-stats-suffix';
      suffix.textContent = suffixCell.textContent.trim();
      figure.append(suffix);
    }
    li.append(figure);

    if (labelCell && labelCell.textContent.trim()) {
      const label = document.createElement('p');
      label.className = 'cards-stats-label';
      label.textContent = labelCell.textContent.trim();
      li.append(label);
    }
    ul.append(li);
  });
  block.replaceChildren(ul);
}
