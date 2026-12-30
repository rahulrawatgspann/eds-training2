/* eslint-disable */
/* global WebImporter */

/**
 * Parser for newsletter-signup.
 * Source: #approach div.cta-banner-form-wrapper (gspann.com industry pages):
 *   form > input[type=email][placeholder] + button[type=submit].
 * Same markup on gspann.com/contact (section.cta-banner div.cta-banner-form-wrapper).
 * The heading/subtitle above the form stay default content outside the block.
 * Model (blocks/newsletter-signup/_newsletter-signup.json), one row per field in the order
 * newsletter-signup.js reads them:
 *   1. placeholder     (text)        email field placeholder
 *   2. buttonLabel     (text)        submit button label
 *   3. action          (aem-content) form endpoint, only when the source form has an action
 *   4. successMessage  (text)        not present on the source -> empty (decorator default)
 */
function clean(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

function hinted(document, field, node) {
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(` field:${field} `));
  frag.appendChild(node);
  return frag;
}

export default function parse(element, { document }) {
  const form = element.matches('form') ? element : element.querySelector('form');
  const scope = form || element;
  const input = scope.querySelector('input[type="email"], input[name*="email" i], input[type="text"]');
  const button = scope.querySelector('button[type="submit"], button, input[type="submit"]');

  const placeholder = clean(input && input.getAttribute('placeholder'));
  const buttonLabel = clean(button && (button.matches('input') ? button.value : button.textContent));
  const actionAttr = form ? clean(form.getAttribute('action')) : '';

  const placeholderCell = placeholder ? hinted(document, 'placeholder', document.createTextNode(placeholder)) : '';
  const buttonCell = buttonLabel ? hinted(document, 'buttonLabel', document.createTextNode(buttonLabel)) : '';
  let actionCell = '';
  if (actionAttr && !/^javascript:/i.test(actionAttr)) {
    const a = document.createElement('a');
    a.href = actionAttr;
    a.textContent = actionAttr;
    actionCell = hinted(document, 'action', a);
  }

  const cells = [[placeholderCell], [buttonCell], [actionCell], ['']];
  const block = WebImporter.Blocks.createBlock(document, { name: 'newsletter-signup', cells });
  element.replaceWith(block);
}
