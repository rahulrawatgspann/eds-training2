/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cta-form
 * Source: #contact (section.contact-section): left copy (h2, subtitle, consultation button)
 *         + right newsletter box (h3, description, email form, privacy note)
 * Model fields (rows, in order): text | link + linkText | formContent | placeholder | buttonLabel | disclaimer | action
 * Variant: split when the section has a left copy column next to the form box.
 */
function withHint(document, name, nodes) {
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(` field:${name} `));
  (Array.isArray(nodes) ? nodes : [nodes]).forEach((n) => n && frag.appendChild(n));
  return frag;
}

function para(document, text) {
  const p = document.createElement('p');
  p.textContent = text;
  return p;
}

// The "Schedule a Consultation" control is a <button> with no URL; the site's contact page is /contact.
const DEFAULT_CTA_HREF = '/contact';

export default function parse(element, { document }) {
  const cells = [];

  const left = element.querySelector('.contact-text') || element;
  const box = element.querySelector('.newsletter-signup') || element.querySelector('form')?.parentElement;

  // Row 1: heading and text
  const textNodes = [];
  const heading = left.querySelector('h1, h2');
  if (heading) {
    const h2 = document.createElement('h2');
    h2.textContent = heading.textContent.replace(/\s+/g, ' ').trim();
    textNodes.push(h2);
  }
  left.querySelectorAll(':scope > p').forEach((p) => {
    if (p.textContent.trim()) textNodes.push(para(document, p.textContent.trim()));
  });
  cells.push([textNodes.length ? withHint(document, 'text', textNodes) : '']);

  // Row 2: button link (linkText is a collapsed suffix field: it comes from the anchor text)
  const cta = left.querySelector(':scope > a[href], :scope > button, .btn');
  if (cta && cta.textContent.trim()) {
    const a = document.createElement('a');
    a.href = cta.getAttribute('href') || DEFAULT_CTA_HREF;
    a.textContent = cta.textContent.trim();
    cells.push([withHint(document, 'link', a)]);
  } else {
    cells.push(['']);
  }

  // Row 3: form box heading and text
  const formTextNodes = [];
  if (box) {
    const h = box.querySelector('h2, h3, h4');
    if (h && h.textContent.trim()) {
      const h3 = document.createElement('h3');
      h3.textContent = h.textContent.trim();
      formTextNodes.push(h3);
    }
    const desc = box.querySelector('.newsletter-description');
    if (desc && desc.textContent.trim()) formTextNodes.push(para(document, desc.textContent.trim()));
  }
  cells.push([formTextNodes.length ? withHint(document, 'formContent', formTextNodes) : '']);

  // Row 4: email placeholder
  const form = (box || element).querySelector('form');
  const input = form && form.querySelector('input[type="email"], input');
  const placeholder = input ? (input.getAttribute('placeholder') || '').trim() : '';
  cells.push([placeholder ? withHint(document, 'placeholder', document.createTextNode(placeholder)) : '']);

  // Row 5: submit label
  const submit = form && form.querySelector('button[type="submit"], button, input[type="submit"]');
  const submitLabel = submit ? (submit.textContent.trim() || submit.getAttribute('value') || '') : '';
  cells.push([submitLabel ? withHint(document, 'buttonLabel', document.createTextNode(submitLabel)) : '']);

  // Row 6: disclaimer
  const note = box && box.querySelector('.privacy-note');
  cells.push([note && note.textContent.trim()
    ? withHint(document, 'disclaimer', para(document, note.textContent.trim()))
    : '']);

  // Row 7: form action URL (optional)
  const action = form && form.getAttribute('action');
  cells.push([action ? withHint(document, 'action', document.createTextNode(action)) : '']);

  const split = !!(element.querySelector('.contact-header-grid') || (left !== element && box));
  const name = split ? 'cta-form (split)' : 'cta-form';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
