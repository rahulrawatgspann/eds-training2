/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cta-signup.
 * Source: section#contact.contact-section (gspann.com homepage): left column with h2,
 * subtitle and a "Schedule a Consultation" <button>; right column newsletter signup
 * (h3, description, email input, Subscribe button, privacy note).
 * Variant: `cta-signup (form-right)` when the newsletter sits beside the text column
 * (div.contact-header-grid); plain `cta-signup` otherwise.
 * Model (blocks/cta-signup/_cta-signup.json) / decorator row order:
 *  1 text        (richtext) heading, intro, CTA link
 *  2 formContent (richtext) form heading + intro
 *  3 form        (richtext) paragraphs: placeholder, button label (link = action URL), small print
 */
// The source CTA is a <button> with no href (opens a modal); point it at the contact page.
const CONTACT_PATH = '/contact';

function clean(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

function withHint(document, field, nodes) {
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(` field:${field} `));
  nodes.forEach((n) => frag.appendChild(n));
  return frag;
}

function para(document, text) {
  const p = document.createElement('p');
  p.textContent = text;
  return p;
}

export default function parse(element, { document }) {
  const cells = [];
  const textCol = element.querySelector('.contact-text') || element;
  const newsletter = element.querySelector('.newsletter-signup');

  // Row 1: text — h2, subtitle, CTA link
  const textNodes = [];
  const h2Src = textCol.querySelector('h2, .section-title');
  if (h2Src) {
    const h2 = document.createElement('h2');
    h2.textContent = clean(h2Src.textContent);
    textNodes.push(h2);
  }
  const subtitle = textCol.querySelector('.section-subtitle, p');
  if (subtitle && clean(subtitle.textContent)) textNodes.push(para(document, clean(subtitle.textContent)));
  const ctaSrc = [...textCol.querySelectorAll('a[href], button')]
    .find((el) => !(newsletter && newsletter.contains(el)) && clean(el.textContent));
  if (ctaSrc) {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = ctaSrc.getAttribute('href') || CONTACT_PATH;
    a.textContent = clean(ctaSrc.textContent);
    p.appendChild(a);
    textNodes.push(p);
  }
  cells.push([textNodes.length ? withHint(document, 'text', textNodes) : '']);

  // Row 2: formContent — newsletter heading + intro
  const formContentNodes = [];
  if (newsletter) {
    const h3Src = newsletter.querySelector('h3, .newsletter-title');
    if (h3Src) {
      const h3 = document.createElement('h3');
      h3.textContent = clean(h3Src.textContent);
      formContentNodes.push(h3);
    }
    const desc = newsletter.querySelector('.newsletter-description');
    if (desc && clean(desc.textContent)) formContentNodes.push(para(document, clean(desc.textContent)));
  }
  cells.push([formContentNodes.length ? withHint(document, 'formContent', formContentNodes) : '']);

  // Row 3: form settings — placeholder, button label (link only when the form has an action), small print
  const formNodes = [];
  if (newsletter) {
    const input = newsletter.querySelector('input[type="email"], input');
    const placeholder = clean(input && input.getAttribute('placeholder')) || 'Email address';
    formNodes.push(para(document, placeholder));

    const form = newsletter.querySelector('form');
    const button = newsletter.querySelector('button[type="submit"], button');
    const label = clean(button && button.textContent) || 'Submit';
    const action = form && form.getAttribute('action');
    if (action) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = action;
      a.textContent = label;
      p.appendChild(a);
      formNodes.push(p);
    } else {
      formNodes.push(para(document, label));
    }

    newsletter.querySelectorAll('.privacy-note, small').forEach((note) => {
      if (clean(note.textContent)) formNodes.push(para(document, clean(note.textContent)));
    });
  }
  cells.push([formNodes.length ? withHint(document, 'form', formNodes) : '']);

  const formRight = !!(newsletter && element.querySelector('.contact-header-grid'));
  const name = formRight ? 'cta-signup (form-right)' : 'cta-signup';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
