import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

function optimizePictures(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, true, [
      { media: '(min-width: 900px)', width: '2000' },
      { width: '900' },
    ]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });
}

/**
 * Builds a decorative 18x18 inline SVG icon.
 * @param {string} d path data
 * @param {boolean} stroked stroke (arrow) or fill (spark) rendering
 */
function createIcon(d, stroked) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', '18');
  svg.setAttribute('height', '18');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  if (stroked) {
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
  } else {
    svg.setAttribute('fill', 'currentColor');
  }
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', d);
  svg.append(path);
  return svg;
}

let promptCount = 0;

/**
 * Hero Prompt
 * Rows:
 *  1. background image (or video poster)
 *  2. text: eyebrow, heading, intro
 *  3. prompt placeholder text
 *  4. action link (href = where the prompt is submitted, link text = button label)
 */
export default function decorate(block) {
  const rows = [...block.children];
  const [imageRow, textRow, placeholderRow, actionRow] = rows;

  const media = document.createElement('div');
  media.className = 'hero-prompt-media';
  const content = document.createElement('div');
  content.className = 'hero-prompt-content';

  const pictureRow = rows.find((r) => r.querySelector('picture') && r.textContent.trim() === '') || imageRow;
  if (pictureRow) {
    moveInstrumentation(pictureRow, media);
    media.append(...pictureRow.querySelectorAll('picture'));
  }
  if (textRow && textRow !== pictureRow) {
    moveInstrumentation(textRow, content);
    content.append(...(textRow.firstElementChild || textRow).childNodes);
  }

  const placeholder = placeholderRow?.textContent.trim() || '';
  const link = actionRow?.querySelector('a');
  const action = link?.getAttribute('href') || '';
  const label = link?.textContent.trim() || actionRow?.textContent.trim() || 'Search';

  promptCount += 1;
  const inputId = `hero-prompt-input-${promptCount}`;

  const form = document.createElement('form');
  form.className = 'hero-prompt-form';
  form.setAttribute('role', 'search');
  if (action) form.action = action;

  const labelEl = document.createElement('label');
  labelEl.className = 'hero-prompt-label';
  labelEl.htmlFor = inputId;
  labelEl.textContent = placeholder || label;

  const spark = document.createElement('span');
  spark.className = 'hero-prompt-spark';
  spark.setAttribute('aria-hidden', 'true');
  spark.append(createIcon('M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2z', false));

  const input = document.createElement('input');
  input.className = 'hero-prompt-input';
  input.id = inputId;
  input.name = 'q';
  input.type = 'text';
  input.autocomplete = 'off';
  input.placeholder = placeholder;

  const button = document.createElement('button');
  button.className = 'hero-prompt-submit';
  button.type = 'submit';
  button.setAttribute('aria-label', label);
  button.append(createIcon('M5 12h14M12 5l7 7-7 7', true));

  form.append(labelEl, spark, input, button);
  if (placeholderRow) moveInstrumentation(placeholderRow, input);
  if (actionRow) moveInstrumentation(actionRow, button);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const value = input.value.trim();
    if (!value || !action) return;
    const url = new URL(action, window.location.href);
    url.searchParams.set('q', value);
    window.location.href = url.href;
  });

  const actions = document.createElement('div');
  actions.className = 'hero-prompt-actions';
  actions.append(form);
  content.append(actions);

  rows.forEach((r) => r.remove());
  if (media.querySelector('picture')) block.append(media);
  block.append(content);
  optimizePictures(block);
}
