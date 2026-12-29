import { moveInstrumentation } from '../../scripts/scripts.js';

const FIELD_TYPES = ['text', 'email', 'tel', 'textarea', 'checkbox', 'select'];

function text(cell) {
  return cell ? cell.textContent.trim() : '';
}

function safeAction(cell) {
  const href = cell?.querySelector('a')?.getAttribute('href') || text(cell);
  if (!href) return '';
  try {
    const url = new URL(href, window.location.href);
    return /^https?:$/.test(url.protocol) ? url.href : '';
  } catch (e) {
    return '';
  }
}

function slug(value, fallback) {
  const s = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return s || fallback;
}

/**
 * Field item row cells: label, name, type, placeholder (or select options, comma separated),
 * required (true/false), width (full/half).
 */
function buildField(row, index, uid) {
  const [
    labelCell, nameCell, typeCell, placeholderCell, requiredCell, widthCell,
  ] = [...row.children];
  const labelText = text(labelCell);
  const typeRaw = text(typeCell).toLowerCase();
  const type = FIELD_TYPES.includes(typeRaw) ? typeRaw : 'text';
  const name = slug(text(nameCell) || labelText, `field-${index + 1}`);
  const required = /^(true|yes|required)$/i.test(text(requiredCell));
  const id = `${uid}-${name}`;

  const wrapper = document.createElement('div');
  wrapper.className = `download-form-field download-form-field-${type}`;
  if (text(widthCell).toLowerCase() === 'half') wrapper.classList.add('download-form-field-half');
  moveInstrumentation(row, wrapper);

  const label = document.createElement('label');
  label.htmlFor = id;
  label.textContent = labelText;
  // source renders the required marker inline in the label text ("Full name*")
  if (required && type !== 'checkbox') label.textContent = `${labelText}*`;

  let control;
  if (type === 'textarea') {
    control = document.createElement('textarea');
    control.rows = 3;
  } else if (type === 'select') {
    control = document.createElement('select');
    const options = text(placeholderCell).split(',').map((o) => o.trim()).filter(Boolean);
    [''].concat(options).forEach((o) => {
      const option = document.createElement('option');
      option.value = o;
      option.textContent = o || 'Select';
      control.append(option);
    });
  } else {
    control = document.createElement('input');
    control.type = type;
    if (type === 'email') control.autocomplete = 'email';
  }
  control.id = id;
  control.name = name;
  control.required = required;
  if (type !== 'checkbox' && type !== 'select' && text(placeholderCell)) {
    control.placeholder = text(placeholderCell);
  }

  if (type === 'checkbox') {
    control.value = 'true';
    wrapper.append(control, label);
  } else {
    wrapper.append(label, control);
  }
  return wrapper;
}

/**
 * Block rows: single-cell config rows (form action URL, submit label, consent text) in UE
 * field order, followed by one multi-cell row per form field.
 */
export default function decorate(block) {
  const rows = [...block.children];
  const configRows = rows.filter((row) => row.children.length < 2);
  const fieldRows = rows.filter((row) => row.children.length >= 2);
  const [actionRow, submitRow, consentRow] = configRows;
  const action = safeAction(actionRow);
  const uid = `download-form-${Math.random().toString(36).slice(2, 8)}`;

  const form = document.createElement('form');
  form.className = 'download-form-form';
  if (action) {
    form.action = action;
    form.method = 'post';
  }

  const fields = document.createElement('div');
  fields.className = 'download-form-fields';
  fieldRows.forEach((row, index) => fields.append(buildField(row, index, uid)));

  const footer = document.createElement('div');
  footer.className = 'download-form-footer';
  // checkboxes sit beside the submit button
  fields.querySelectorAll('.download-form-field-checkbox').forEach((cb) => footer.append(cb));

  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'download-form-submit';
  submit.textContent = text(submitRow) || 'Submit';
  if (submitRow) moveInstrumentation(submitRow, submit);
  footer.append(submit);

  const status = document.createElement('p');
  status.className = 'download-form-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');

  form.append(fields, footer);

  if (consentRow && consentRow.textContent.trim()) {
    const consent = document.createElement('div');
    consent.className = 'download-form-consent';
    moveInstrumentation(consentRow, consent);
    const cell = consentRow.firstElementChild || consentRow;
    while (cell.firstChild) consent.append(cell.firstChild);
    form.append(consent);
  }
  form.append(status);

  form.addEventListener('submit', (event) => {
    if (!form.checkValidity()) return;
    if (!action) {
      event.preventDefault();
      status.textContent = 'Thank you. Your request has been received.';
      form.reset();
    }
  });

  if (actionRow) moveInstrumentation(actionRow, form);
  block.replaceChildren(form);
}
