import { moveInstrumentation } from '../../scripts/scripts.js';

/*
 * CTA Signup
 * Rows (one cell each, in order):
 *  0 text            heading, intro text, optional CTA link (form-right: left column)
 *  1 formContent     optional heading/intro shown above the form (form-right card)
 *  2 form            form settings, one paragraph each:
 *                    1. email field placeholder, e.g. "Business email address"
 *                    2. submit button label; when authored as a link, its href is the
 *                       form endpoint and FormData is POSTed there
 *                    3+ optional small print below the form (reCAPTCHA / privacy note)
 */

const DEFAULT_SUCCESS = 'Thank you. We will be in touch shortly.';
const DEFAULT_ERROR = 'Something went wrong. Please try again.';

function cellOf(row) {
  return row ? (row.firstElementChild || row) : null;
}

function hasContent(row) {
  const cell = cellOf(row);
  return !!cell && (cell.textContent.trim() !== '' || !!cell.querySelector('picture, img'));
}

function wrapRow(row, className) {
  const wrapper = document.createElement('div');
  wrapper.className = className;
  if (row) {
    moveInstrumentation(row, wrapper);
    const cell = cellOf(row);
    while (cell.firstChild) wrapper.append(cell.firstChild);
  }
  return wrapper;
}

let counter = 0;

export default function decorate(block) {
  counter += 1;
  const rows = [...block.children];
  const [textRow, formRow, configRow] = rows;

  const configCell = cellOf(configRow);
  const configParts = configCell
    ? [...configCell.querySelectorAll(':scope > p, :scope > div')]
    : [];
  if (configCell && !configParts.length && configCell.textContent.trim()) {
    configParts.push(configCell);
  }
  const [placeholderEl, buttonEl, ...noteEls] = configParts;
  const placeholder = placeholderEl?.textContent.trim() || 'Email address';
  const buttonLabel = buttonEl?.textContent.trim() || 'Submit';
  const actionLink = buttonEl?.querySelector('a');
  const action = actionLink ? actionLink.getAttribute('href') : '';
  const successMessage = DEFAULT_SUCCESS;

  const content = wrapRow(textRow, 'cta-signup-content');

  const formWrapper = document.createElement('div');
  formWrapper.className = 'cta-signup-form-wrapper';
  if (hasContent(formRow)) formWrapper.append(wrapRow(formRow, 'cta-signup-form-content'));

  const form = document.createElement('form');
  form.className = 'cta-signup-form';
  form.noValidate = false;
  if (configRow) moveInstrumentation(configRow, form);

  const inputId = `cta-signup-email-${counter}`;
  const label = document.createElement('label');
  label.className = 'cta-signup-sr-only';
  label.htmlFor = inputId;
  label.textContent = placeholder;

  const input = document.createElement('input');
  input.type = 'email';
  input.name = 'email';
  input.id = inputId;
  input.required = true;
  input.autocomplete = 'email';
  input.placeholder = placeholder;
  input.className = 'cta-signup-input';

  const button = document.createElement('button');
  button.type = 'submit';
  button.className = 'cta-signup-button button';
  button.textContent = buttonLabel;

  form.append(label, input, button);
  formWrapper.append(form);

  if (noteEls.length) {
    const note = document.createElement('div');
    note.className = 'cta-signup-note';
    note.append(...noteEls);
    formWrapper.append(note);
  }

  const status = document.createElement('p');
  status.className = 'cta-signup-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  formWrapper.append(status);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    button.disabled = true;
    status.classList.remove('cta-signup-status-error');
    try {
      // Without an authored submit endpoint nothing is sent, so never claim success.
      if (!action) throw new Error('No signup endpoint configured');
      const resp = await fetch(action, { method: 'POST', body: new FormData(form) });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      status.textContent = successMessage;
      form.reset();
    } catch (err) {
      status.textContent = DEFAULT_ERROR;
      status.classList.add('cta-signup-status-error');
    } finally {
      button.disabled = false;
    }
  });

  block.replaceChildren(content, formWrapper);
}
