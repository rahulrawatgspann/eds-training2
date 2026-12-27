/* eslint-disable */
/* global WebImporter */

/**
 * Parser for hero-service. Base: hero.
 * Source: https://www.gspann.com/services/application-services-and-modernization
 * Selector: section.service-hero
 * Model (xwalk): image (reference) + imageAlt (collapsed), text (richtext).
 * Rows: 1) background image  2) heading, description, CTA links.
 */
export default function parse(element, { document }) {
  const cells = [];

  // Row 1: background image - prefer the largest / desktop <source> rendition.
  const picture = element.querySelector('.service-hero-background picture, picture');
  const fallbackImg = picture ? picture.querySelector('img') : element.querySelector('img');
  let image = null;
  if (fallbackImg) {
    let src = fallbackImg.getAttribute('src');
    if (picture) {
      const sources = Array.from(picture.querySelectorAll('source'));
      let best = null;
      let bestMin = -1;
      sources.forEach((s) => {
        const srcset = s.getAttribute('srcset') || '';
        const url = srcset.split(',')[0].trim().split(/\s+/)[0];
        if (!url) return;
        const m = (s.getAttribute('media') || '').match(/min-width:\s*(\d+)/);
        const min = m ? parseInt(m[1], 10) : 0;
        if (min > bestMin) {
          bestMin = min;
          best = url;
        }
      });
      if (best) src = best;
    }
    image = document.createElement('img');
    image.setAttribute('src', src);
    image.setAttribute('alt', fallbackImg.getAttribute('alt') || '');
  }

  const imageFrag = document.createDocumentFragment();
  if (image) {
    imageFrag.appendChild(document.createComment(' field:image '));
    imageFrag.appendChild(image);
  }
  cells.push([imageFrag]);

  // Row 2: richtext - title, description, CTAs.
  const textFrag = document.createDocumentFragment();
  const title = element.querySelector('.service-hero-title, h1, h2');
  const description = element.querySelector('.service-hero-description');
  const ctas = Array.from(element.querySelectorAll('.service-hero-ctas a'));
  if (title || description || ctas.length) {
    textFrag.appendChild(document.createComment(' field:text '));
    if (title) {
      const h = document.createElement('h1');
      h.innerHTML = title.innerHTML;
      textFrag.appendChild(h);
    }
    if (description) {
      const p = document.createElement('p');
      p.innerHTML = description.innerHTML;
      textFrag.appendChild(p);
    }
    ctas.forEach((a) => {
      const p = document.createElement('p');
      const link = document.createElement('a');
      link.setAttribute('href', a.getAttribute('href') || '#');
      link.textContent = a.textContent.trim();
      p.appendChild(link);
      textFrag.appendChild(p);
    });
  }
  cells.push([textFrag]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-service', cells });
  element.replaceWith(block);
}
