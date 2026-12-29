/* eslint-disable */
/* global WebImporter */

/**
 * Parser: download-form
 * Source: #main-content > section.contact-form-section form.contact-form [contact]
 *   div.contact-form-row (two half-width fields), div.contact-form-field (label + input/textarea),
 *   div.contact-form-footer (label.contact-form-checkbox + submit button),
 *   p.contact-form-privacy (with Privacy Statement link), p.recaptcha-notice
 * Block model (collection): action (text), submitLabel (text), consent (richtext)
 * Item model download-form-field: label | name | type | placeholder | required | width
 * Rows: [action] ; [submitLabel] ; [consent] ; then one 6-cell row per form field
 * (matches blocks/download-form/download-form.js: single-cell config rows, multi-cell field rows).
 */
function hint(document, name, value) {
  if (!value) return '';
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(` field:${name} `));
  (Array.isArray(value) ? value : [value]).forEach((v) => {
    if (!v) return;
    frag.appendChild(typeof v === 'string' ? document.createTextNode(v) : v);
  });
  return frag;
}

const TYPES = ['text', 'email', 'tel', 'textarea', 'checkbox', 'select'];

function fieldType(control) {
  if (control.tagName === 'TEXTAREA') return 'textarea';
  if (control.tagName === 'SELECT') return 'select';
  const t = (control.getAttribute('type') || 'text').toLowerCase();
  return TYPES.includes(t) ? t : 'text';
}

function clean(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

export default function parse(element, { document }) {
  const form = element.matches('form') ? element : (element.querySelector('form') || element);
  const cells = [];

  // Config rows (block model order): action, submitLabel, consent
  let action = form.getAttribute('action') || '';
  if (action && !/^https?:\/\//i.test(action) && !action.startsWith('/')) action = '';
  cells.push([hint(document, 'action', action)]);

  const submit = form.querySelector('button[type="submit"], input[type="submit"], button');
  const submitLabel = submit ? (clean(submit.textContent) || clean(submit.getAttribute('value'))) : '';
  cells.push([hint(document, 'submitLabel', submitLabel || 'Submit')]);

  const consentNodes = [];
  form.querySelectorAll('p').forEach((p) => {
    if (!clean(p.textContent)) return;
    const np = document.createElement('p');
    p.childNodes.forEach((n) => {
      if (n.nodeType === 1 && n.tagName === 'A' && n.getAttribute('href')) {
        const a = document.createElement('a');
        a.href = n.getAttribute('href');
        a.textContent = clean(n.textContent);
        np.append(a);
      } else {
        np.append(document.createTextNode((n.textContent || '').replace(/\s+/g, ' ')));
      }
    });
    consentNodes.push(np);
  });
  cells.push([hint(document, 'consent', consentNodes)]);

  // Field rows, in document order
  form.querySelectorAll('input, textarea, select').forEach((control) => {
    const type = (control.getAttribute('type') || '').toLowerCase();
    if (['hidden', 'submit', 'button', 'reset', 'image'].includes(type)) return;
    const kind = fieldType(control);

    let labelText = '';
    const id = control.getAttribute('id');
    const forLabel = id && form.querySelector(`label[for="${id}"]`);
    const wrapLabel = control.closest('label');
    if (forLabel) labelText = clean(forLabel.textContent);
    else if (wrapLabel) labelText = clean(wrapLabel.textContent);
    // the block adds its own required marker
    labelText = labelText.replace(/\s*\*\s*$/, '');

    const required = control.hasAttribute('required');
    const half = !!control.closest('.contact-form-row');
    const placeholder = kind === 'checkbox' ? '' : clean(control.getAttribute('placeholder'));

    cells.push([
      hint(document, 'label', labelText),
      hint(document, 'name', control.getAttribute('name') || ''),
      hint(document, 'type', kind),
      hint(document, 'placeholder', placeholder),
      // model defaults (not required, full width) are left empty
      hint(document, 'required', required ? 'true' : ''),
      hint(document, 'width', half ? 'half' : ''),
    ]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'download-form', cells });
  element.replaceWith(block);
}
