import { moveInstrumentation } from '../../scripts/scripts.js';

const ANIMATION_DURATION = 300;
const ANIMATION_EASING = 'cubic-bezier(0.4, 0, 0.2, 1)';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// tracks the running height animation per item so a click mid-animation can reverse it
const running = new WeakMap();

/**
 * Opens or closes an accordion item, animating the panel height.
 * @param {HTMLDetailsElement} details The accordion item
 * @param {HTMLElement} panel The panel whose height is animated
 */
function toggleItem(details, panel) {
  const current = running.get(details);
  // if an animation is running, reverse its direction; otherwise flip the open state
  const opening = current ? current.closing : !details.open;
  // drives the icon immediately, while [open] stays set until the close animation ends
  details.classList.toggle('is-open', opening);

  if (reducedMotion.matches) {
    current?.animation.cancel();
    running.delete(details);
    details.open = opening;
    return;
  }

  // start from wherever the panel is right now (0 if fully closed)
  const startHeight = details.open ? panel.getBoundingClientRect().height : 0;
  current?.animation.cancel();

  // the panel must be rendered to measure and animate it
  details.open = true;
  const endHeight = opening ? panel.scrollHeight : 0;

  panel.style.overflow = 'hidden';
  const animation = panel.animate(
    { height: [`${startHeight}px`, `${endHeight}px`] },
    { duration: ANIMATION_DURATION, easing: ANIMATION_EASING },
  );
  running.set(details, { animation, closing: !opening });

  animation.onfinish = () => {
    running.delete(details);
    panel.style.overflow = '';
    if (!opening) details.open = false;
  };
}

/**
 * Reads the "open by default" cell value.
 * @param {Element} [cell] The cell holding the authored boolean
 * @returns {boolean}
 */
function isOpenByDefault(cell) {
  return cell?.textContent.trim().toLowerCase() === 'true';
}

/**
 * loads and decorates the block
 * @param {Element} block The block element
 */
export default function decorate(block) {
  [...block.children].forEach((row) => {
    const [labelCell, bodyCell, openCell] = [...row.children];

    // a single-cell row is the block's own heading (h1-h6 chosen by the author)
    if (labelCell && !bodyCell) {
      if (!labelCell.textContent.trim()) {
        row.remove();
        return;
      }
      const heading = document.createElement('div');
      heading.className = 'accordion-heading';
      heading.append(...labelCell.childNodes);
      moveInstrumentation(row, heading);
      row.replaceWith(heading);
      return;
    }

    if (!labelCell || !bodyCell) return;

    const details = document.createElement('details');
    details.className = 'accordion-item';
    details.open = isOpenByDefault(openCell);
    details.classList.toggle('is-open', details.open);

    // label may be a heading (h1-h6 chosen by the author) or plain text
    const summary = document.createElement('summary');
    summary.className = 'accordion-label';
    summary.append(...labelCell.childNodes);

    const panel = document.createElement('div');
    panel.className = 'accordion-panel';
    const panelContent = document.createElement('div');
    panelContent.className = 'accordion-panel-content';
    panelContent.append(...bodyCell.childNodes);
    panel.append(panelContent);

    summary.addEventListener('click', (e) => {
      e.preventDefault();
      toggleItem(details, panel);
    });

    moveInstrumentation(row, details);
    details.append(summary, panel);
    row.replaceWith(details);
  });
}
