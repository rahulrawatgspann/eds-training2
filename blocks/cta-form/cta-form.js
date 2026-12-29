import { moveInstrumentation } from '../../scripts/scripts.js';

function cellText(row) {
  return row ? row.textContent.trim() : '';
}

function safeAction(row) {
  const href = row?.querySelector('a')?.getAttribute('href') || cellText(row);
  if (!href) return '';
  try {
    const url = new URL(href, window.location.href);
    return /^https?:$/.test(url.protocol) ? url.href : '';
  } catch (e) {
    return '';
  }
}

function takeContent(row, className) {
  if (!row || !row.textContent.trim()) return null;
  const div = document.createElement('div');
  div.className = className;
  moveInstrumentation(row, div);
  const cell = row.firstElementChild || row;
  while (cell.firstChild) div.append(cell.firstChild);
  return div;
}

function buildForm({ placeholder, buttonLabel, action }) {
  const form = document.createElement('form');
  form.className = 'cta-form-form';
  if (action) {
    form.action = action;
    form.method = 'post';
  }

  const id = `cta-form-email-${Math.random().toString(36).slice(2, 8)}`;
  const label = document.createElement('label');
  label.className = 'cta-form-label';
  label.htmlFor = id;
  label.textContent = placeholder;

  const input = document.createElement('input');
  input.className = 'cta-form-input';
  input.type = 'email';
  input.name = 'email';
  input.id = id;
  input.required = true;
  input.autocomplete = 'email';
  input.placeholder = placeholder;

  const button = document.createElement('button');
  button.className = 'cta-form-submit';
  button.type = 'submit';
  button.textContent = buttonLabel;

  const status = document.createElement('p');
  status.className = 'cta-form-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');

  form.addEventListener('submit', (event) => {
    if (!form.checkValidity()) return;
    if (!action) {
      event.preventDefault();
      status.textContent = 'Thank you. We will be in touch shortly.';
      form.reset();
    }
  });

  form.append(label, input, button);
  return { form, status };
}

/**
 * Rows (in UE field order): text, link (+ label), form text, email placeholder,
 * button label, disclaimer, form action URL.
 * Option `split`: text and link on the left, form box (form text + form) on the right.
 */
export default function decorate(block) {
  const [
    textRow, linkRow, formTextRow, placeholderRow, buttonRow, disclaimerRow, actionRow,
  ] = [...block.children];

  const isSplit = block.classList.contains('split');
  const content = takeContent(textRow, 'cta-form-content');
  const link = takeContent(linkRow, 'cta-form-actions');
  link?.querySelectorAll('a').forEach((a) => a.classList.add('cta-form-button'));
  const formText = takeContent(formTextRow, 'cta-form-box-content');
  const disclaimer = takeContent(disclaimerRow, 'cta-form-disclaimer');

  const { form, status } = buildForm({
    placeholder: cellText(placeholderRow) || 'Business email address',
    buttonLabel: cellText(buttonRow) || 'Submit',
    action: safeAction(actionRow),
  });
  if (placeholderRow) moveInstrumentation(placeholderRow, form);

  const box = document.createElement('div');
  box.className = 'cta-form-box';
  box.append(...[formText, form, status, disclaimer].filter(Boolean));

  if (isSplit) {
    const main = document.createElement('div');
    main.className = 'cta-form-main';
    main.append(...[content, link].filter(Boolean));
    block.replaceChildren(main, box);
  } else {
    block.replaceChildren(...[content, link, box].filter(Boolean));
  }
}
