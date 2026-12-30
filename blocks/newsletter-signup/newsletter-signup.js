import { moveInstrumentation } from '../../scripts/scripts.js';

/*
 * Newsletter Signup
 * Rows (one cell each, in order):
 *  0 placeholder     email field placeholder, e.g. "Enter your email address"
 *  1 buttonLabel     submit button label, e.g. "Subscribe"
 *  2 action          optional form endpoint (link); POSTs FormData when present
 *  3 successMessage  message shown after a successful submit
 * Without an authored action nothing is sent, so the block reports that the
 * signup is unavailable instead of claiming success.
 */

const DEFAULT_SUCCESS = 'Thank you for subscribing.';
const DEFAULT_ERROR = 'Something went wrong. Please try again.';
const NO_ENDPOINT_ERROR = 'Online signup is not available yet. Please try again later.';

function textOf(row) {
  const cell = row ? (row.firstElementChild || row) : null;
  return cell ? cell.textContent.trim() : '';
}

let counter = 0;

export default function decorate(block) {
  counter += 1;
  const [placeholderRow, buttonRow, actionRow, successRow] = [...block.children];

  const placeholder = textOf(placeholderRow) || 'Enter your email address';
  const actionLink = actionRow?.querySelector('a');
  const action = actionLink ? actionLink.getAttribute('href') : textOf(actionRow);
  const successMessage = textOf(successRow) || DEFAULT_SUCCESS;

  const form = document.createElement('form');
  form.className = 'newsletter-signup-form';
  if (placeholderRow) moveInstrumentation(placeholderRow, form);

  const inputId = `newsletter-signup-email-${counter}`;
  const label = document.createElement('label');
  label.className = 'newsletter-signup-sr-only';
  label.htmlFor = inputId;
  label.textContent = placeholder;

  const input = document.createElement('input');
  input.type = 'email';
  input.name = 'email';
  input.id = inputId;
  input.required = true;
  input.autocomplete = 'email';
  input.placeholder = placeholder;
  input.className = 'newsletter-signup-input';

  const button = document.createElement('button');
  button.type = 'submit';
  button.className = 'newsletter-signup-button';
  button.textContent = textOf(buttonRow) || 'Subscribe';
  if (buttonRow) moveInstrumentation(buttonRow, button);

  form.append(label, input, button);

  const status = document.createElement('p');
  status.className = 'newsletter-signup-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    button.disabled = true;
    status.classList.remove('newsletter-signup-status-error');
    try {
      // No authored endpoint: nothing would be sent, so never show a success message.
      if (!action) {
        status.textContent = NO_ENDPOINT_ERROR;
        status.classList.add('newsletter-signup-status-error');
        return;
      }
      const resp = await fetch(action, { method: 'POST', body: new FormData(form) });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      status.textContent = successMessage;
      form.reset();
    } catch (err) {
      status.textContent = DEFAULT_ERROR;
      status.classList.add('newsletter-signup-status-error');
    } finally {
      button.disabled = false;
    }
  });

  block.replaceChildren(form, status);
}
