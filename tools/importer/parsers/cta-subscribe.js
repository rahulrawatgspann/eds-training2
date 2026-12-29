/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cta-subscribe (custom block).
 * Source: https://www.gspann.com/  Selector: section.contact-section (#contact)
 * Model (_cta-subscribe.json), one field per row:
 *   content (richtext), subscribe (richtext), placeholder (text), label (text),
 *   note (richtext), action (aem-content, optional form endpoint)
 */
const CONTACT_URL = 'https://www.gspann.com/contact-us';

function hinted(document, field, nodes) {
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(` field:${field} `));
  nodes.forEach((n) => frag.appendChild(n));
  return frag;
}

function textEl(document, tag, text) {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
}

export default function parse(element, { document }) {
  const cells = [];

  // Row 1: call to action content (heading, subtitle, consultation button as a link)
  const ctaNodes = [];
  const ctaRoot = element.querySelector('.contact-text') || element;
  const h2 = ctaRoot.querySelector('h2');
  if (h2 && h2.textContent.trim()) ctaNodes.push(textEl(document, 'h2', h2.textContent.replace(/\s+/g, ' ').trim()));
  const subtitle = ctaRoot.querySelector('.section-subtitle, p');
  if (subtitle && subtitle.textContent.trim()) ctaNodes.push(textEl(document, 'p', subtitle.textContent.trim()));
  const ctaBtn = ctaRoot.querySelector('a.btn[href], button.btn, a[href], button');
  if (ctaBtn && ctaBtn.textContent.trim()) {
    // The source button has no href (opens a client-side flow); link it to the contact page.
    const a = document.createElement('a');
    a.href = (ctaBtn.tagName === 'A' && ctaBtn.getAttribute('href')) || CONTACT_URL;
    a.textContent = ctaBtn.textContent.trim();
    const p = document.createElement('p');
    p.append(a);
    ctaNodes.push(p);
  }
  cells.push([ctaNodes.length ? hinted(document, 'content', ctaNodes) : '']);

  const panel = element.querySelector('.newsletter-signup') || element;

  // Row 2: subscribe heading + intro
  const subNodes = [];
  const subTitle = panel.querySelector('.newsletter-title, h3');
  if (subTitle && subTitle.textContent.trim()) subNodes.push(textEl(document, 'h3', subTitle.textContent.trim()));
  const subDesc = panel.querySelector('.newsletter-description');
  if (subDesc && subDesc.textContent.trim()) subNodes.push(textEl(document, 'p', subDesc.textContent.trim()));
  cells.push([subNodes.length ? hinted(document, 'subscribe', subNodes) : '']);

  // Row 3: email placeholder
  const input = panel.querySelector('input[type="email"], form input');
  const placeholder = input ? (input.getAttribute('placeholder') || '').trim() : '';
  cells.push([placeholder ? hinted(document, 'placeholder', [document.createTextNode(placeholder)]) : '']);

  // Row 4: button label
  const submit = panel.querySelector('form button[type="submit"], form button');
  const label = submit ? submit.textContent.trim() : '';
  cells.push([label ? hinted(document, 'label', [document.createTextNode(label)]) : '']);

  // Row 5: privacy note
  const note = panel.querySelector('.privacy-note');
  cells.push([note && note.textContent.trim()
    ? hinted(document, 'note', [textEl(document, 'p', note.textContent.trim())])
    : '']);

  // Row 6: optional form endpoint (source form has no action)
  const form = panel.querySelector('form');
  const action = form ? (form.getAttribute('action') || '').trim() : '';
  if (action) {
    const a = document.createElement('a');
    a.href = action;
    a.textContent = action;
    cells.push([hinted(document, 'action', [a])]);
  } else {
    cells.push(['']);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'cta-subscribe', cells });
  element.replaceWith(block);
}
