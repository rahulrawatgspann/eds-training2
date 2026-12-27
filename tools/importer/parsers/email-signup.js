/* eslint-disable */
/* global WebImporter */

/**
 * Parser for email-signup.
 * Source: https://www.gspann.com/services/application-services-and-modernization
 * Selector: section.cta-banner .cta-banner-form-wrapper
 * Model (xwalk): placeholder (text), buttonLabel (text), action (aem-content), successMessage (text).
 * One row per field, in model order; optional rows are emitted empty when absent.
 */
export default function parse(element, { document }) {
  const form = element.matches('form') ? element : element.querySelector('form');
  const input = element.querySelector('input[type="email"], input[type="text"], input:not([type="hidden"])');
  const button = element.querySelector('button[type="submit"], button, input[type="submit"]');

  const field = (name, node) => {
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${name} `));
    frag.appendChild(node);
    return frag;
  };

  const cells = [];

  const placeholder = input ? (input.getAttribute('placeholder') || '').trim() : '';
  cells.push([placeholder ? field('placeholder', document.createTextNode(placeholder)) : '']);

  const label = button
    ? (button.textContent || button.getAttribute('value') || '').trim()
    : '';
  cells.push([label ? field('buttonLabel', document.createTextNode(label)) : '']);

  const actionUrl = form ? (form.getAttribute('action') || '').trim() : '';
  if (actionUrl) {
    const a = document.createElement('a');
    a.setAttribute('href', actionUrl);
    a.textContent = actionUrl;
    cells.push([field('action', a)]);
  } else {
    cells.push(['']);
  }

  // No confirmation message is rendered in the source; leave optional row empty.
  cells.push(['']);

  const block = WebImporter.Blocks.createBlock(document, { name: 'email-signup', cells });
  element.replaceWith(block);
}
