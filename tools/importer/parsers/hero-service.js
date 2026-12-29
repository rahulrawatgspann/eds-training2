/* eslint-disable */
/* global WebImporter */

/**
 * Parser for hero-service.
 * Source: https://www.gspann.com/services/digital-commerce
 * Selector: section.service-hero
 * Model (xwalk hero-service): image (reference, +imageAlt), text (richtext).
 * Rows: [image] / [text: h1, intro paragraph, CTA link].
 *
 * The source <picture> carries three art-directed crops (1920x600 desktop,
 * 1024x768 tablet, 750x750 mobile). The model has a single image field, so the
 * desktop crop (min-width: 1200px branch) is used; the fallback mobile <img>
 * is used only when no desktop branch exists.
 */
export default function parse(element, { document }) {
  const picture = element.querySelector('.service-hero-background picture, picture');
  const fallbackImg = element.querySelector('.service-hero-background img, img');

  let imgEl = null;
  if (fallbackImg) {
    const desktopSource = picture
      ? [...picture.querySelectorAll('source[media]')].find((s) => /min-width:\s*1200px/.test(s.getAttribute('media') || ''))
      : null;
    const desktopSrc = desktopSource
      ? (desktopSource.getAttribute('src') || (desktopSource.getAttribute('srcset') || '').split(',')[0].trim().split(/\s+/)[0])
      : '';
    imgEl = document.createElement('img');
    imgEl.setAttribute('src', desktopSrc || fallbackImg.getAttribute('src'));
    imgEl.setAttribute('alt', fallbackImg.getAttribute('alt') || '');
  }

  const heading = element.querySelector('.service-hero-title, h1');
  const description = element.querySelector('.service-hero-description');
  const ctas = [...element.querySelectorAll('.service-hero-ctas a[href]')];

  const cells = [];

  const imageFrag = document.createDocumentFragment();
  if (imgEl) {
    imageFrag.appendChild(document.createComment(' field:image '));
    imageFrag.appendChild(imgEl);
  }
  cells.push([imageFrag]);

  const textFrag = document.createDocumentFragment();
  textFrag.appendChild(document.createComment(' field:text '));
  if (heading) {
    const h1 = document.createElement('h1');
    h1.textContent = heading.textContent.trim();
    textFrag.appendChild(h1);
  }
  if (description) {
    const p = document.createElement('p');
    p.textContent = description.textContent.trim();
    textFrag.appendChild(p);
  }
  ctas.forEach((cta) => {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.setAttribute('href', cta.getAttribute('href'));
    a.textContent = cta.textContent.trim();
    p.appendChild(a);
    textFrag.appendChild(p);
  });
  cells.push([textFrag]);

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-service', cells });
  element.replaceWith(block);
}
