import { moveInstrumentation } from '../../scripts/scripts.js';

/*
 * Lead Form
 * Rows (one cell each, in order):
 *  0 text            optional intro (heading / text) above the form
 *  1 fields          list (ul/ol); each item is "Label | Placeholder | type [half]"
 *                    - a trailing "*" on the label marks the field required
 *                    - type: text (default), email, tel, url, textarea, checkbox
 *                      (email is inferred when the label mentions "email")
 *                    - "half" lays the field out at half width on wider screens
 *  2 form            form settings, one paragraph each:
 *                    1. submit button label; when authored as a link, its href is the
 *                       form endpoint and FormData is POSTed there
 *                    2. optional message shown after a successful submit
 *  3 consent         consent / privacy text with links, shown below the form
 */

const DEFAULT_SUCCESS = 'Thank you. Your request has been received.';
const DEFAULT_ERROR = 'Something went wrong. Please try again.';
const TYPES = ['text', 'email', 'tel', 'url', 'textarea', 'checkbox', 'number'];

function cellOf(row) {
  return row ? (row.firstElementChild || row) : null;
}

function hasContent(row) {
  const cell = cellOf(row);
  return !!cell && cell.textContent.trim() !== '';
}

function wrapRow(row, className) {
  const wrapper = document.createElement('div');
  wrapper.className = className;
  moveInstrumentation(row, wrapper);
  const cell = cellOf(row);
  while (cell.firstChild) wrapper.append(cell.firstChild);
  return wrapper;
}

function toName(label) {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'field';
}

function autocompleteFor(name, type) {
  if (type === 'email') return 'email';
  if (type === 'tel') return 'tel';
  if (/company|organi[sz]ation/.test(name)) return 'organization';
  if (/full-name|^name$|your-name/.test(name)) return 'name';
  if (/first/.test(name)) return 'given-name';
  if (/last|surname/.test(name)) return 'family-name';
  return 'off';
}

function parseField(text) {
  const [rawLabel = '', placeholder = '', spec = ''] = text.split('|').map((s) => s.trim());
  const required = /\*\s*$/.test(rawLabel);
  const label = rawLabel.replace(/\*\s*$/, '').trim();
  const tokens = spec.toLowerCase().split(/\s+/).filter(Boolean);
  let type = tokens.find((t) => TYPES.includes(t));
  if (!type) type = /e-?mail/i.test(label) ? 'email' : 'text';
  return {
    label, placeholder, required, type, half: tokens.includes('half'),
  };
}

function buildField(field, formId, index) {
  const name = toName(field.label);
  const id = `${formId}-${name}-${index}`;
  const wrapper = document.createElement('div');
  wrapper.className = `lead-form-field lead-form-field-${field.type}`;
  if (field.half) wrapper.classList.add('lead-form-field-half');

  const label = document.createElement('label');
  label.htmlFor = id;
  label.className = 'lead-form-label';
  label.textContent = field.label;
  if (field.required) {
    const mark = document.createElement('span');
    mark.className = 'lead-form-required';
    mark.setAttribute('aria-hidden', 'true');
    mark.textContent = '*';
    label.append(mark);
  }

  let control;
  if (field.type === 'textarea') {
    control = document.createElement('textarea');
    control.rows = 4;
  } else {
    control = document.createElement('input');
    control.type = field.type;
  }
  control.id = id;
  control.name = name;
  control.className = 'lead-form-control';
  if (field.required) control.required = true;
  if (field.type === 'checkbox') {
    control.value = 'yes';
    wrapper.append(control, label);
  } else {
    if (field.placeholder) control.placeholder = field.placeholder;
    control.autocomplete = autocompleteFor(name, field.type);
    wrapper.append(label, control);
  }
  return wrapper;
}

let counter = 0;

export default function decorate(block) {
  counter += 1;
  const formId = `lead-form-${counter}`;
  const rows = [...block.children];
  // The intro row is optional: locate the fields row by its list and read the rest after it.
  let fieldsIndex = rows.findIndex((row) => row.querySelector('ul, ol'));
  if (fieldsIndex < 0) fieldsIndex = rows.length > 3 ? 1 : 0;
  const textRow = fieldsIndex > 0 ? rows[fieldsIndex - 1] : null;
  const [fieldsRow, configRow, consentRow] = rows.slice(fieldsIndex);
  const configCell = cellOf(configRow);
  const configParts = configCell
    ? [...configCell.querySelectorAll(':scope > p, :scope > div')]
    : [];
  if (configCell && !configParts.length && configCell.textContent.trim()) {
    configParts.push(configCell);
  }
  const [buttonEl, successEl] = configParts;

  const children = [];
  if (hasContent(textRow)) children.push(wrapRow(textRow, 'lead-form-intro'));

  const form = document.createElement('form');
  form.className = 'lead-form-form';
  form.id = formId;
  if (fieldsRow) moveInstrumentation(fieldsRow, form);

  const items = [...(cellOf(fieldsRow)?.querySelectorAll('li') || [])];
  const fields = items.length
    ? items.map((li) => parseField(li.textContent))
    : [
      {
        label: 'Full name', required: true, type: 'text', half: true,
      },
      {
        label: 'Email address', required: true, type: 'email', half: true,
      },
    ];

  const checkboxes = [];
  fields.forEach((field, i) => {
    const el = buildField(field, formId, i);
    if (field.type === 'checkbox') checkboxes.push(el);
    else form.append(el);
  });

  const actions = document.createElement('div');
  actions.className = 'lead-form-actions';
  actions.append(...checkboxes);

  const button = document.createElement('button');
  button.type = 'submit';
  button.className = 'lead-form-button button';
  button.textContent = buttonEl?.textContent.trim() || 'Submit';
  if (configRow) moveInstrumentation(configRow, button);
  actions.append(button);
  form.append(actions);

  const status = document.createElement('p');
  status.className = 'lead-form-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');

  children.push(form);
  if (hasContent(consentRow)) children.push(wrapRow(consentRow, 'lead-form-consent'));
  children.push(status);

  const actionLink = buttonEl?.querySelector('a');
  const action = actionLink ? actionLink.getAttribute('href') : '';
  const successMessage = successEl?.textContent.trim() || DEFAULT_SUCCESS;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    button.disabled = true;
    status.classList.remove('lead-form-status-error');
    try {
      // Without an authored submit endpoint nothing is sent, so never claim success.
      if (!action) throw new Error('No form endpoint configured');
      const resp = await fetch(action, { method: 'POST', body: new FormData(form) });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      status.textContent = successMessage;
      form.reset();
    } catch (err) {
      status.textContent = DEFAULT_ERROR;
      status.classList.add('lead-form-status-error');
    } finally {
      button.disabled = false;
    }
  });

  block.replaceChildren(...children);
}
