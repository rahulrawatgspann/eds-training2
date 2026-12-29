/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-logo (custom cards, logo strip).
 * Source: https://www.gspann.com/  Selector: section.partners div.partners-marquee
 * Model (_cards-logo.json, cards-logo-card): image (reference), text (richtext)
 * One row per unique logo. The marquee repeats the logo set to loop the animation,
 * so logos are de-duplicated by resolved image URL.
 */
const ORIGIN = 'https://www.gspann.com';

function resolveImageSrc(src) {
  if (!src) return src;
  try {
    const url = new URL(src, ORIGIN);
    if (url.pathname.startsWith('/_next/image')) {
      const inner = url.searchParams.get('url');
      if (inner) return new URL(inner, ORIGIN).href;
    }
    return url.href;
  } catch (e) {
    return src;
  }
}

export default function parse(element, { document }) {
  const logos = Array.from(element.querySelectorAll('.partner-logo img'));
  // The catalog also maps the webinar banner section to this block on the homepage;
  // it holds no logo strip, so leave it as default content.
  if (!logos.length) return;

  const seen = new Set();
  const cells = [];
  logos.forEach((srcImg) => {
    const src = resolveImageSrc(srcImg.getAttribute('src') || '');
    if (!src || seen.has(src)) return;
    seen.add(src);

    const img = document.createElement('img');
    img.src = src;
    img.alt = srcImg.getAttribute('alt') || '';

    const imageFrag = document.createDocumentFragment();
    imageFrag.appendChild(document.createComment(' field:image '));
    imageFrag.appendChild(img);

    const link = srcImg.closest('a[href]');
    if (link) {
      const a = document.createElement('a');
      a.href = link.getAttribute('href');
      a.textContent = img.alt || link.getAttribute('href');
      const p = document.createElement('p');
      p.append(a);
      const textFrag = document.createDocumentFragment();
      textFrag.appendChild(document.createComment(' field:text '));
      textFrag.appendChild(p);
      cells.push([imageFrag, textFrag]);
    } else {
      cells.push([imageFrag, '']);
    }
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-logo', cells });
  element.replaceWith(block);
}
