/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-insights.
 * Source: https://www.gspann.com/services/digital-commerce
 * Selector: div.rc-track
 * Model (xwalk cards-insights-card): image (reference, +imageAlt), tag (text),
 *   text (richtext).
 * One row per card: [image] [tag e.g. CASE STUDY] [text: h3, teaser, Read More link].
 * The source card is wrapped in a single <a>; its href becomes the Read More link.
 */
export default function parse(element, { document }) {
  const slides = [...element.querySelectorAll(':scope > .rc-slide')];
  const cells = [];

  slides.forEach((slide) => {
    const card = slide.querySelector('.resource-card') || slide;
    const link = card.querySelector('a.resource-card-link[href], a[href]');
    const href = link ? link.getAttribute('href') : '';
    const srcImg = card.querySelector('.resource-card-image img, img');
    const tag = card.querySelector('.resource-type-badge');
    const title = card.querySelector('.resource-card-title, h3');
    const excerpt = card.querySelector('.resource-card-excerpt');
    const readMore = card.querySelector('.resource-card-readmore');

    const imageFrag = document.createDocumentFragment();
    if (srcImg) {
      const img = document.createElement('img');
      img.setAttribute('src', srcImg.getAttribute('src'));
      img.setAttribute('alt', srcImg.getAttribute('alt') || '');
      imageFrag.appendChild(document.createComment(' field:image '));
      imageFrag.appendChild(img);
    }

    const tagFrag = document.createDocumentFragment();
    if (tag && tag.textContent.trim()) {
      tagFrag.appendChild(document.createComment(' field:tag '));
      tagFrag.appendChild(document.createTextNode(tag.textContent.trim()));
    }

    const textFrag = document.createDocumentFragment();
    textFrag.appendChild(document.createComment(' field:text '));
    if (title) {
      const h3 = document.createElement('h3');
      h3.textContent = title.textContent.trim();
      textFrag.appendChild(h3);
    }
    if (excerpt) {
      const p = document.createElement('p');
      p.textContent = excerpt.textContent.trim();
      textFrag.appendChild(p);
    }
    if (href) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.setAttribute('href', href);
      const ctaText = readMore ? readMore.textContent.replace(/[→\s]+$/, '').trim() : '';
      a.textContent = ctaText || 'Read More';
      p.appendChild(a);
      textFrag.appendChild(p);
    }

    cells.push([imageFrag, tagFrag, textFrag]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-insights', cells });
  element.replaceWith(block);
}
