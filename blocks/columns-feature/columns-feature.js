import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

const PANEL_OPTIONS = ['terminal-panel', 'code-panel', 'diagram-panel'];

function optimizePictures(block) {
  block.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });
}

/**
 * A list whose every item starts with bold text is treated as metrics:
 * <li><strong>20+</strong> Microservices delivered</li>
 */
function decorateMetrics(col) {
  col.querySelectorAll(':scope > ul').forEach((ul) => {
    const items = [...ul.children];
    const isMetrics = items.length > 0 && items.every((li) => {
      const first = li.firstElementChild;
      return first && first.tagName === 'STRONG' && li.textContent.trim().startsWith(first.textContent.trim());
    });
    if (!isMetrics) return;
    ul.classList.add('columns-feature-metrics');
    items.forEach((li) => {
      li.classList.add('columns-feature-metric');
      li.firstElementChild.classList.add('columns-feature-metric-value');
    });
  });
}

/** A short single-line paragraph before the first heading is an eyebrow label. */
function decorateEyebrow(col) {
  const heading = col.querySelector(':scope > h1, :scope > h2, :scope > h3, :scope > h4');
  if (!heading) return;
  const prev = heading.previousElementSibling;
  if (prev && prev.tagName === 'P' && !prev.querySelector('picture, a') && prev.textContent.trim().length < 60) {
    prev.classList.add('columns-feature-eyebrow');
  }
}

/** Terminal / code panels: first paragraph is a header bar, last paragraph a status footer. */
function decoratePanel(col) {
  col.classList.add('columns-feature-panel');
  const children = [...col.children];
  if (children.length < 3) return;
  const [first] = children;
  const last = children[children.length - 1];
  if (first.tagName === 'P') first.classList.add('columns-feature-panel-header');
  if (last.tagName === 'P') last.classList.add('columns-feature-panel-footer');
}

/**
 * Purple variant: each icon paragraph followed by an h4 and its description paragraph
 * becomes a focus-area row (icon + heading/text), all grouped in one list wrapper.
 * Authored content is only regrouped, never changed.
 */
function decorateFocusAreas(col) {
  const iconParas = [...col.children].filter((el) => (
    el.tagName === 'P' && el.querySelector('picture') && !el.textContent.trim()
    && el.nextElementSibling && el.nextElementSibling.tagName === 'H4'
  ));
  if (!iconParas.length) return;
  const group = document.createElement('div');
  group.className = 'columns-feature-focus-areas';
  iconParas[0].before(group);
  iconParas.forEach((iconPara) => {
    const heading = iconPara.nextElementSibling;
    const text = heading.nextElementSibling;
    const item = document.createElement('div');
    item.className = 'columns-feature-focus-item';
    const icon = document.createElement('div');
    icon.className = 'columns-feature-focus-icon';
    const img = iconPara.querySelector('img');
    if (img && img.src) icon.style.setProperty('--columns-feature-icon', `url("${img.src}")`);
    icon.append(iconPara);
    const body = document.createElement('div');
    body.className = 'columns-feature-focus-content';
    body.append(heading);
    if (text && text.tagName === 'P' && !text.querySelector('picture')) body.append(text);
    item.append(icon, body);
    group.append(item);
  });
}

export default function decorate(block) {
  const firstRow = block.firstElementChild;
  if (!firstRow) return;
  const cols = [...firstRow.children];
  block.classList.add(`columns-feature-${cols.length}-cols`);
  const hasPanel = PANEL_OPTIONS.some((opt) => block.classList.contains(opt));

  [...block.children].forEach((row) => {
    row.classList.add('columns-feature-row');
    [...row.children].forEach((col) => {
      const pic = col.querySelector('picture');
      const textContent = col.textContent.trim();
      const isImageCol = pic && !textContent && col.querySelectorAll('picture').length >= 1
        && !col.querySelector('h1, h2, h3, h4, h5, h6, ul, ol, pre');
      if (isImageCol) {
        col.classList.add('columns-feature-img-col');
        return;
      }
      col.classList.add('columns-feature-text-col');
      decorateEyebrow(col);
      decorateMetrics(col);
      if (block.classList.contains('purple')) decorateFocusAreas(col);
    });

    // In panel variants the last non-image column (or the image column for diagrams) is the panel.
    if (hasPanel) {
      const panelCol = [...row.children].reverse().find((col) => (
        block.classList.contains('diagram-panel') || !col.querySelector('h1, h2, h3')
      ));
      if (panelCol && row.children.length > 1) decoratePanel(panelCol);
    }
  });

  optimizePictures(block);
}
