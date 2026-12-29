/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-profile.
 * Source: https://www.gspann.com/services/digital-commerce
 * Selector: div.leadership-grid
 * Model (xwalk cards-profile-card): image (reference, +imageAlt), text (richtext).
 * One row per card: [image] [text: h3 name, job title, Get In Touch link].
 *
 * The source "Get In Touch" is a <button> (opens the contact form in-page), so
 * the link targets the enclosing contact section anchor.
 */
export default function parse(element, { document }) {
  const cards = [...element.querySelectorAll(':scope > .leader-card')];
  const section = element.closest('section[id]');
  const fallbackHref = section ? `#${section.id}` : '#connect';
  const cells = [];

  cards.forEach((card) => {
    const srcImg = card.querySelector('.leader-image-wrapper img, img');
    const name = card.querySelector('.leader-name, h3');
    const title = card.querySelector('.leader-title');
    const cta = card.querySelector('.leader-contact-link, a[href], button');

    const imageFrag = document.createDocumentFragment();
    if (srcImg) {
      const img = document.createElement('img');
      img.setAttribute('src', srcImg.getAttribute('src'));
      img.setAttribute('alt', srcImg.getAttribute('alt') || '');
      imageFrag.appendChild(document.createComment(' field:image '));
      imageFrag.appendChild(img);
    }

    const textFrag = document.createDocumentFragment();
    textFrag.appendChild(document.createComment(' field:text '));
    if (name) {
      const h3 = document.createElement('h3');
      h3.textContent = name.textContent.trim();
      textFrag.appendChild(h3);
    }
    if (title) {
      const p = document.createElement('p');
      p.textContent = title.textContent.trim();
      textFrag.appendChild(p);
    }
    if (cta) {
      const ctaText = cta.textContent.replace(/[→\s]+$/, '').trim();
      if (ctaText) {
        const p = document.createElement('p');
        const a = document.createElement('a');
        a.setAttribute('href', cta.getAttribute('href') || fallbackHref);
        a.textContent = ctaText;
        p.appendChild(a);
        textFrag.appendChild(p);
      }
    }

    cells.push([imageFrag, textFrag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-profile', cells });
  element.replaceWith(block);
}
