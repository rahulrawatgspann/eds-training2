import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, true, [{ media: '(min-width: 900px)', width: '2000' }, { width: '900' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });
}

function buildPrompt(placeholder, link) {
  const form = document.createElement('form');
  form.className = 'hero-home-prompt';
  form.setAttribute('role', 'search');
  const action = link?.getAttribute('href');
  if (action) form.action = action;
  form.method = 'get';

  const input = document.createElement('input');
  input.type = 'text';
  input.name = 'q';
  input.className = 'hero-home-prompt-input';
  input.placeholder = placeholder || '';
  input.setAttribute('aria-label', placeholder || link?.textContent.trim() || 'Ask a question');

  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'hero-home-prompt-submit';
  submit.setAttribute('aria-label', link?.textContent.trim() || 'Submit');

  form.append(input, submit);
  form.addEventListener('submit', (event) => {
    if (!input.value.trim()) event.preventDefault();
  });
  return form;
}

export default function decorate(block) {
  const rows = [...block.children];
  const mediaRow = rows.find((row) => row.querySelector('picture'));
  const contentRows = rows.filter((row) => row !== mediaRow);

  const media = document.createElement('div');
  media.className = 'hero-home-media';
  if (mediaRow) {
    moveInstrumentation(mediaRow, media);
    media.append(...mediaRow.querySelectorAll('picture'));
  }

  const content = document.createElement('div');
  content.className = 'hero-home-content';

  // first non-image row is the rich text; remaining rows are prompt placeholder / prompt link
  const [textRow, ...promptRows] = contentRows;
  if (textRow) {
    moveInstrumentation(textRow, content);
    const cell = textRow.firstElementChild || textRow;
    content.append(...cell.childNodes);
    const firstP = content.querySelector(':scope > p:first-child');
    if (firstP && firstP.nextElementSibling?.matches('h1, h2')) firstP.classList.add('hero-home-eyebrow');
  }

  let placeholder = '';
  let link = null;
  promptRows.forEach((row) => {
    const a = row.querySelector('a');
    if (a) link = a;
    else if (row.textContent.trim()) placeholder = row.textContent.trim();
  });
  if (placeholder || link) content.append(buildPrompt(placeholder, link));

  optimizeImages(media);
  block.replaceChildren(media, content);
}
