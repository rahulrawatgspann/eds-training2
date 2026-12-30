/* eslint-disable */
/* global WebImporter */

/**
 * Parser for lead-form.
 * Source: section.contact-form-section form.contact-form (gspann.com/contact):
 *   div.contact-form-row (two half-width fields) / div.contact-form-field > label + input|textarea|select,
 *   div.contact-form-footer > label.contact-form-checkbox + button[type=submit],
 *   p.contact-form-privacy (Privacy Statement link), p.recaptcha-notice.
 * The section heading (h2.contact-form-heading) stays default content outside the block.
 * Model (blocks/lead-form/_lead-form.json), one row per field in the order lead-form.js reads:
 *   1. text     (richtext) optional intro -> none inside the source form, empty row
 *   2. fields   (richtext) <ul>, one <li> per control: "Label* | Placeholder | type [half]"
 *   3. form     (richtext) <p> submit label (plain: the source form has no usable endpoint)
 *   4. consent  (richtext) privacy + reCAPTCHA paragraphs with links
 */
function clean(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

function hinted(document, field, nodes) {
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(` field:${field} `));
  nodes.forEach((n) => frag.appendChild(n));
  return frag;
}

function labelFor(control, form) {
  const id = control.getAttribute('id');
  let label = id ? form.querySelector(`label[for="${id}"]`) : null;
  if (!label) label = control.closest('label');
  if (!label) label = control.parentElement && control.parentElement.querySelector('label');
  let text = '';
  if (label) {
    const span = label.querySelector('span');
    text = clean((span && control.closest('label') === label) ? span.textContent : label.textContent);
  }
  if (!text) text = clean(control.getAttribute('aria-label') || control.getAttribute('placeholder') || control.getAttribute('name'));
  return text;
}

function typeOf(control) {
  const tag = control.tagName.toLowerCase();
  if (tag === 'textarea') return 'textarea';
  if (tag === 'select') return 'text';
  const t = (control.getAttribute('type') || 'text').toLowerCase();
  return ['text', 'email', 'tel', 'url', 'checkbox', 'number'].includes(t) ? t : 'text';
}

export default function parse(element, { document }) {
  const form = element.matches('form') ? element : (element.querySelector('form') || element);

  // Fields row
  const ul = document.createElement('ul');
  const controls = [...form.querySelectorAll('input, textarea, select')]
    .filter((c) => !['hidden', 'submit', 'button', 'reset', 'image'].includes((c.getAttribute('type') || '').toLowerCase()));
  controls.forEach((control) => {
    let label = labelFor(control, form);
    if (!label) return;
    const required = control.hasAttribute('required') || control.getAttribute('aria-required') === 'true';
    label = label.replace(/\s*\*\s*$/, '');
    if (required) label = `${label}*`;
    const type = typeOf(control);
    const placeholder = type === 'checkbox' ? '' : clean(control.getAttribute('placeholder'));
    // fields grouped in a two-up row on the source are laid out half width
    const row = control.closest('.contact-form-row, [class*="form-row"]');
    const half = !!row && row !== form && row.querySelectorAll('input, textarea, select').length > 1;
    // 'text' is the decorator default and 'email' is inferred from the label: omit them
    // (keeps the authored list short; lead-form.js parseField re-derives both)
    const implicit = type === 'text' || (type === 'email' && /e-?mail/i.test(label));
    const spec = [implicit ? '' : type, half ? 'half' : ''].filter(Boolean).join(' ');
    const parts = [label];
    if (placeholder || spec) parts.push(placeholder);
    if (spec) parts.push(spec);
    const li = document.createElement('li');
    li.textContent = parts.join(' | ');
    ul.appendChild(li);
  });
  const fieldsCell = ul.children.length ? hinted(document, 'fields', [ul]) : '';

  // Form settings row: submit label (no endpoint -> plain paragraph)
  const button = form.querySelector('button[type="submit"], input[type="submit"], button');
  const buttonLabel = clean(button && (button.matches('input') ? button.value : button.textContent));
  let formCell = '';
  if (buttonLabel) {
    const p = document.createElement('p');
    p.textContent = buttonLabel;
    formCell = hinted(document, 'form', [p]);
  }

  // Consent row: every paragraph inside the form (privacy statement, reCAPTCHA notice)
  const consentNodes = [...form.querySelectorAll('p')]
    .filter((p) => clean(p.textContent))
    .map((p) => {
      const out = document.createElement('p');
      [...p.childNodes].forEach((n) => {
        if (n.nodeType === 1 && n.tagName === 'A') {
          const a = document.createElement('a');
          a.href = n.getAttribute('href') || '';
          a.textContent = clean(n.textContent);
          out.appendChild(a);
        } else if (n.nodeType === 1 || n.nodeType === 3) {
          out.appendChild(document.createTextNode(n.textContent.replace(/\s+/g, ' ')));
        }
      });
      return out;
    });
  const consentCell = consentNodes.length ? hinted(document, 'consent', consentNodes) : '';

  const cells = [[''], [fieldsCell], [formCell], [consentCell]];
  const block = WebImporter.Blocks.createBlock(document, { name: 'lead-form', cells });
  element.replaceWith(block);
}
