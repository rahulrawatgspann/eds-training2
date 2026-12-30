/* eslint-disable */
/* global WebImporter */

/**
 * Parser for logo-marquee.
 * Source: div.partners-marquee > div.partners-track > div.partner-logo > img (gspann.com homepage).
 * The source track repeats every logo (seamless animation loop); the block decorator
 * clones the list itself, so logos are de-duplicated here (first occurrence of src/alt wins).
 * Model (blocks/logo-marquee/_logo-marquee.json): logo-marquee-item rows with
 * image(+imageAlt) in cell 1 and optional link in cell 2.
 */
function imageKey(img) {
  const src = img.getAttribute('src') || '';
  let key = src;
  try {
    // Next.js image proxy: key on the underlying asset, not the rendition width
    const u = new URL(src, 'https://www.gspann.com');
    key = u.searchParams.get('url') || `${u.origin}${u.pathname}`;
  } catch (e) { /* keep raw src */ }
  return key;
}

export default function parse(element, { document }) {
  const cells = [];
  const seenSrc = new Set();
  const seenAlt = new Set();

  let logos = [...element.querySelectorAll('.partner-logo')];
  if (!logos.length) logos = [...element.querySelectorAll('img')].map((img) => img.parentElement);

  logos.forEach((logo) => {
    const srcImg = logo.matches('img') ? logo : logo.querySelector('img');
    if (!srcImg) return;
    const key = imageKey(srcImg);
    const alt = (srcImg.getAttribute('alt') || '').trim();
    if (seenSrc.has(key) || (alt && seenAlt.has(alt.toLowerCase()))) return;
    seenSrc.add(key);
    if (alt) seenAlt.add(alt.toLowerCase());

    const img = document.createElement('img');
    img.src = srcImg.getAttribute('src') || srcImg.src;
    img.alt = alt;
    const imageCell = document.createDocumentFragment();
    imageCell.appendChild(document.createComment(' field:image '));
    imageCell.appendChild(img);

    let linkCell = '';
    const linkEl = logo.closest('a[href]') || logo.querySelector('a[href]');
    if (linkEl) {
      const a = document.createElement('a');
      a.href = linkEl.getAttribute('href');
      a.textContent = alt || a.href;
      linkCell = document.createDocumentFragment();
      linkCell.appendChild(document.createComment(' field:link '));
      linkCell.appendChild(a);
    }

    cells.push([imageCell, linkCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'logo-marquee', cells });
  element.replaceWith(block);
}
