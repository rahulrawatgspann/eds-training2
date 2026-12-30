/* eslint-disable */
/* global WebImporter */

/**
 * Parser for hero-banner (variant: photo-background). Base: hero.
 * Source: https://www.nrg.com/en/about/about-us
 * Selector: #hero-container > .hero
 * Model (xwalk): image, imageMobile, text (Alt/MimeType suffixes collapse).
 * Rows: [desktop image] [mobile image, only when its src differs] [text].
 * hero-banner.js turns the mobile image into a <source media="(max-width: 767px)">.
 */
export default function parse(element, { document }) {
  const bgImgs = [...element.querySelectorAll('.hero-wide__background-image img')];
  // first rendition is the desktop (d-lg-flex) branch, last is the mobile (d-md-none) branch
  const desktopImg = bgImgs[0] || element.querySelector('img');
  const mobileCandidate = bgImgs.length > 1 ? bgImgs[bgImgs.length - 1] : null;
  const mobileImg = mobileCandidate && desktopImg
    && mobileCandidate.getAttribute('src') !== desktopImg.getAttribute('src') ? mobileCandidate : null;

  const imageCell = document.createDocumentFragment();
  if (desktopImg) {
    imageCell.appendChild(document.createComment(' field:image '));
    imageCell.appendChild(desktopImg);
  }

  const mobileCell = document.createDocumentFragment();
  if (mobileImg) {
    mobileCell.appendChild(document.createComment(' field:imageMobile '));
    mobileCell.appendChild(mobileImg);
  }

  const textCell = document.createDocumentFragment();
  const textNodes = [];
  const title = element.querySelector('.hero-wide__title h1, .hero-wide__title h2, .hero-wide__panel h1, .hero-wide__panel h2, h1');
  if (title) textNodes.push(title);
  element.querySelectorAll('.hero-wide__panel .rich-text-body > *').forEach((el) => {
    if (el.textContent.trim()) textNodes.push(el);
  });
  element.querySelectorAll('.hero-wide__cta a[href]').forEach((a) => {
    if (!a.textContent.trim()) return;
    const p = document.createElement('p');
    p.appendChild(a);
    textNodes.push(p);
  });
  if (textNodes.length) {
    textCell.appendChild(document.createComment(' field:text '));
    textNodes.forEach((n) => textCell.appendChild(n));
  }

  const cells = [[imageCell], [mobileCell], [textCell]];
  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-banner (photo-background)', cells });
  element.replaceWith(block);
}
