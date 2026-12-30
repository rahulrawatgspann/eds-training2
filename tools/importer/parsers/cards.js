/* eslint-disable */
/* global WebImporter */

/**
 * Parser for the standard cards block (existing shared block, item model card: image | text).
 * Source: https://www.nrg.com/en/about/about-us
 * Library convention: one row per card, cell 1 = image (may be empty), cell 2 = rich text.
 * Handles both source card grids:
 *   - .benefit items ("NRG by the numbers" stats, "Get to know us better" link boxes): the
 *     inline SVG icon becomes the card image, from the icons uploaded to AEM Author
 *     (/content/dam/eds-training-2/eds-demo/icons/nrg-*.svg, same files as /icons/).
 *   - .card-component items (brand logo grid): logo image, plus the brand link as CTA.
 */
const ICON_FOLDER = '/content/dam/eds-training-2/eds-demo/icons/';
function iconName(title) {
  return `nrg-${title.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .split('-')
    .filter(Boolean)
    .slice(0, 4)
    .join('-')}`;
}

function trimTrailingBreaks(el) {
  let last = el.lastChild;
  while (last && ((last.nodeType === 3 && !last.textContent.replace(/\u00a0/g, ' ').trim())
    || (last.nodeType === 1 && last.tagName === 'BR'))) {
    last.remove();
    last = el.lastChild;
  }
}

function card(document, img, textNodes) {
  const imageCell = document.createDocumentFragment();
  if (img) {
    imageCell.appendChild(document.createComment(' field:image '));
    imageCell.appendChild(img);
  }
  const textCell = document.createDocumentFragment();
  if (textNodes.length) {
    textCell.appendChild(document.createComment(' field:text '));
    textNodes.forEach((n) => textCell.appendChild(n));
  }
  return [imageCell, textCell];
}

function benefitCard(document, item) {
  const titleEl = item.querySelector('.benefit__text .rich-text-header > *');
  const titleText = titleEl ? titleEl.textContent.replace(/\s+/g, ' ').trim() : '';
  let img = item.querySelector('.benefit__image-container img');
  if (!img && item.querySelector('.benefit__image-container svg') && titleText) {
    img = document.createElement('img');
    img.setAttribute('src', `${ICON_FOLDER}${iconName(titleText)}.svg`);
    img.setAttribute('alt', '');
  }
  const textNodes = [];
  if (titleEl) textNodes.push(titleEl);
  item.querySelectorAll('.benefit__text .rich-text-body > *').forEach((el) => {
    trimTrailingBreaks(el);
    if (el.textContent.trim()) textNodes.push(el);
  });
  const href = item.tagName === 'A' ? item.getAttribute('href') : null;
  if (href) {
    const labelEl = item.querySelector('.link');
    const label = (labelEl && labelEl.textContent.trim()) || item.getAttribute('aria-label') || titleText;
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.setAttribute('href', href);
    a.textContent = label;
    p.appendChild(a);
    textNodes.push(p);
  }
  return card(document, img, textNodes);
}

function logoCard(document, item) {
  const img = item.querySelector('img');
  const textNodes = [...item.querySelectorAll('.rich-text-header > *, .rich-text-body > *')]
    .filter((el) => el.textContent.trim());
  const linkEl = item.querySelector('a[href]');
  if (linkEl) {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.setAttribute('href', linkEl.getAttribute('href'));
    const alt = img && (img.getAttribute('alt') || '').replace(/\s*logo\s*$/i, '').trim();
    a.textContent = alt || linkEl.getAttribute('aria-label') || linkEl.getAttribute('href');
    p.appendChild(a);
    textNodes.push(p);
  }
  return card(document, img, textNodes);
}

export default function parse(element, { document }) {
  const benefits = [...element.querySelectorAll('.benefit')];
  const cells = benefits.length
    ? benefits.map((item) => benefitCard(document, item))
    : [...element.querySelectorAll('.card-component')].map((item) => logoCard(document, item));

  const block = WebImporter.Blocks.createBlock(document, { name: 'Cards', cells });
  element.replaceWith(block);
}
