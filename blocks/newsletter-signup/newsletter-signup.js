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

/**
 * Rows (in UE field order): placeholder, button label, form action URL.
 */
export default function decorate(block) {
  const [placeholderRow, buttonRow, actionRow] = [...block.children];
  const placeholder = cellText(placeholderRow) || 'Enter your email address';
  const buttonLabel = cellText(buttonRow) || 'Subscribe';
  const action = safeAction(actionRow);

  const form = document.createElement('form');
  form.className = 'newsletter-signup-form';
  form.noValidate = false;
  if (placeholderRow) moveInstrumentation(placeholderRow, form);
  if (action) {
    form.action = action;
    form.method = 'post';
  }

  const id = `newsletter-signup-email-${Math.random().toString(36).slice(2, 8)}`;
  const label = document.createElement('label');
  label.className = 'newsletter-signup-label';
  label.htmlFor = id;
  label.textContent = placeholder;

  const input = document.createElement('input');
  input.className = 'newsletter-signup-input';
  input.type = 'email';
  input.name = 'email';
  input.id = id;
  input.required = true;
  input.autocomplete = 'email';
  input.placeholder = placeholder;

  const button = document.createElement('button');
  button.className = 'newsletter-signup-button';
  button.type = 'submit';
  button.textContent = buttonLabel;

  const status = document.createElement('p');
  status.className = 'newsletter-signup-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');

  form.addEventListener('submit', (event) => {
    if (!form.checkValidity()) return;
    if (!action) {
      event.preventDefault();
      status.textContent = 'Thank you for subscribing.';
      form.reset();
    }
  });

  form.append(label, input, button);
  block.replaceChildren(form, status);
}
