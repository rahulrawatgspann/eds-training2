/* eslint-disable */
/* global WebImporter */

/**
 * Parser: logo-marquee
 * Source: section.partners div.partners-marquee (infinite scroll track, logos repeated)
 * Item model fields: image (reference), link (aem-content, optional)
 * One row per unique logo: [image | link]
 */
function resolveImageSrc(src) {
  if (!src) return src;
  try {
    const u = new URL(src.replace(/&amp;/g, '&'), 'https://www.gspann.com');
    if (/\/_next\/image$/.test(u.pathname) && u.searchParams.get('url')) {
      return new URL(u.searchParams.get('url'), 'https://www.gspann.com').href;
    }
    return u.href;
  } catch (e) {
    return src;
  }
}

function withHint(document, name, nodes) {
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(` field:${name} `));
  (Array.isArray(nodes) ? nodes : [nodes]).forEach((n) => n && frag.appendChild(n));
  return frag;
}

export default function parse(element, { document }) {
  const cells = [];
  const seen = new Set();

  const logos = [...element.querySelectorAll('.partner-logo')];
  const units = logos.length ? logos : [...element.querySelectorAll('img')];

  units.forEach((unit) => {
    const srcImg = unit.tagName === 'IMG' ? unit : unit.querySelector('img');
    if (!srcImg) return;
    const src = resolveImageSrc(srcImg.getAttribute('src'));
    if (!src) return;
    const alt = (srcImg.getAttribute('alt') || '').trim();
    const key = src.split('?')[0];
    if (seen.has(key)) return; // de-duplicate the repeated (cloned) marquee track
    seen.add(key);

    const img = document.createElement('img');
    img.src = src;
    img.alt = alt;

    const srcLink = unit.closest('a[href]') || unit.querySelector('a[href]');
    let linkCell = '';
    if (srcLink) {
      const a = document.createElement('a');
      a.href = srcLink.getAttribute('href');
      a.textContent = srcLink.getAttribute('href');
      linkCell = withHint(document, 'link', a);
    }
    cells.push([withHint(document, 'image', img), linkCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'logo-marquee', cells });
  element.replaceWith(block);
}
