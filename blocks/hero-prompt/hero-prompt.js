import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * Row order (matching _hero-prompt.json):
 * 0 image       - background image
 * 1 text        - eyebrow, heading, intro text
 * 2 placeholder - prompt field placeholder
 * 3 action      - optional link the prompt is submitted to (as ?q=...)
 */
function cellOf(row) {
  if (!row) return null;
  return row.children.length ? row.lastElementChild : row;
}

let promptCount = 0;

export default function decorate(block) {
  const rows = [...block.children];
  // the image row is first; it may be empty when no image is authored (4 rows)
  const imageRow = rows[0] && (rows[0].querySelector('picture') || rows.length >= 4)
    ? rows[0] : null;
  const others = rows.filter((row) => row !== imageRow);
  const [textRow, placeholderRow, actionRow] = others;

  // background image
  const media = document.createElement('div');
  media.className = 'hero-prompt-media';
  if (imageRow) {
    moveInstrumentation(imageRow, media);
    const picture = imageRow.querySelector('picture');
    media.append(picture);
  }

  // text content
  const content = document.createElement('div');
  content.className = 'hero-prompt-content';
  if (textRow) {
    moveInstrumentation(textRow, content);
    const cell = cellOf(textRow);
    while (cell.firstChild) content.append(cell.firstChild);
    const heading = content.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading) {
      let prev = heading.previousElementSibling;
      while (prev) {
        if (prev.tagName === 'P') prev.classList.add('hero-prompt-eyebrow');
        prev = prev.previousElementSibling;
      }
    }
  }

  // prompt field
  const placeholder = placeholderRow ? cellOf(placeholderRow).textContent.trim() : '';
  const actionCell = cellOf(actionRow);
  const actionLink = actionCell && actionCell.querySelector('a[href]');
  const actionUrl = actionLink ? actionLink.href : (actionCell?.textContent.trim() || '');

  if (placeholder || actionUrl) {
    promptCount += 1;
    const inputId = `hero-prompt-input-${promptCount}`;
    const form = document.createElement('form');
    form.className = 'hero-prompt-form';
    form.setAttribute('role', 'search');

    const label = document.createElement('label');
    label.className = 'hero-prompt-label';
    label.htmlFor = inputId;
    const accessibleName = placeholder || 'Ask a question';
    label.textContent = accessibleName;

    const icon = document.createElement('span');
    icon.className = 'hero-prompt-icon';
    icon.setAttribute('aria-hidden', 'true');

    const input = document.createElement('input');
    input.type = 'text';
    input.name = 'q';
    input.id = inputId;
    input.placeholder = placeholder;
    input.setAttribute('aria-label', accessibleName);
    input.autocomplete = 'off';
    if (placeholderRow) moveInstrumentation(placeholderRow, input);

    const button = document.createElement('button');
    button.type = 'submit';
    button.className = 'hero-prompt-submit';
    button.setAttribute('aria-label', 'Search');

    form.append(label, icon, input, button);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const query = input.value.trim();
      if (!query) {
        input.focus();
        return;
      }
      if (actionUrl) {
        const url = new URL(actionUrl, window.location.href);
        url.searchParams.set('q', query);
        window.location.href = url.toString();
      } else {
        block.dispatchEvent(new CustomEvent('hero-prompt:submit', {
          bubbles: true,
          detail: { query },
        }));
      }
    });
    content.append(form);
  }

  media.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimizedPic = createOptimizedPicture(img.src, img.alt, true, [{ media: '(min-width: 900px)', width: '2000' }, { width: '900' }]);
    moveInstrumentation(img, optimizedPic.querySelector('img'));
    img.closest('picture').replaceWith(optimizedPic);
  });

  const children = [];
  if (media.childElementCount) children.push(media);
  children.push(content);
  block.replaceChildren(...children);
}
