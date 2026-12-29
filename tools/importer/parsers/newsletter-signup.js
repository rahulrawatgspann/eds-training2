/* eslint-disable */
/* global WebImporter */

/**
 * Parser: newsletter-signup
 * Source: #approach div.cta-banner-form-wrapper (form: email input + submit button)
 * Block model: placeholder (text), buttonLabel (text), action (text)
 * Row 1: [placeholder] ; Row 2: [button label] ; Row 3: [form action URL — empty when none]
 * The heading/subtitle around the form stay default content.
 */
function textCell(document, name, value) {
  if (!value) return '';
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(` field:${name} `));
  frag.appendChild(document.createTextNode(value));
  return frag;
}

export default function parse(element, { document }) {
  const form = element.querySelector('form') || element;
  const input = form.querySelector('input[type="email"]') || form.querySelector('input:not([type="hidden"])');
  const button = form.querySelector('button[type="submit"]') || form.querySelector('button, input[type="submit"]');

  const placeholder = input ? (input.getAttribute('placeholder') || '').trim() : '';
  const buttonLabel = button
    ? (button.textContent.replace(/\s+/g, ' ').trim() || (button.getAttribute('value') || '').trim())
    : '';

  // only carry a real http(s) action; the source form posts via JS (no action attribute)
  let action = (form.getAttribute && form.getAttribute('action')) || '';
  if (action && !/^https?:\/\//i.test(action) && !action.startsWith('/')) action = '';

  const cells = [
    [textCell(document, 'placeholder', placeholder)],
    [textCell(document, 'buttonLabel', buttonLabel)],
    [textCell(document, 'action', action)],
  ];

  const block = WebImporter.Blocks.createBlock(document, { name: 'newsletter-signup', cells });
  element.replaceWith(block);
}
