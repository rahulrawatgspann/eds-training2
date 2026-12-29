/* eslint-disable */
/* global WebImporter */

/**
 * Parser for email-signup.
 * Source: https://www.gspann.com/services/digital-commerce
 * Selector: section.cta-banner div.cta-banner-form-wrapper
 * Model (xwalk email-signup): placeholder (text), label (text), link (aem-content).
 * Rows: [placeholder] / [button label] / [submit target link].
 *
 * The source form submits to a script handler (no action URL), so the target
 * link points at the page's contact section (#connect), which hosts the
 * contact form.
 */
export default function parse(element, { document }) {
  const input = element.querySelector('input[type="email"], input');
  const button = element.querySelector('button[type="submit"], button, input[type="submit"]');
  const form = element.querySelector('form');

  const placeholder = (input && input.getAttribute('placeholder')) || '';
  const label = button ? (button.textContent.trim() || button.getAttribute('value') || '') : '';
  const action = form && form.getAttribute('action');
  const connect = document.querySelector('section#connect, #connect');
  const target = action || (connect ? '#connect' : '');

  const cells = [];

  const placeholderFrag = document.createDocumentFragment();
  if (placeholder) {
    placeholderFrag.appendChild(document.createComment(' field:placeholder '));
    placeholderFrag.appendChild(document.createTextNode(placeholder));
  }
  cells.push([placeholderFrag]);

  const labelFrag = document.createDocumentFragment();
  if (label) {
    labelFrag.appendChild(document.createComment(' field:label '));
    labelFrag.appendChild(document.createTextNode(label));
  }
  cells.push([labelFrag]);

  const linkFrag = document.createDocumentFragment();
  if (target) {
    linkFrag.appendChild(document.createComment(' field:link '));
    const a = document.createElement('a');
    a.setAttribute('href', target);
    a.textContent = label || target;
    linkFrag.appendChild(a);
  }
  cells.push([linkFrag]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'email-signup', cells });
  element.replaceWith(block);
}
