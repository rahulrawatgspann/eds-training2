/* eslint-disable */
/* global WebImporter */

/**
 * Parser for the standard hero block (existing shared block, model: image | text).
 * Source: https://www.nrg.com/en/about/about-us (#hero-container > .hero)
 * Library convention: 1 column, rows = [block name], [background image], [title, subheading, CTA].
 * The standard hero has no mobile image field, so only the desktop rendition is kept.
 */
export default function parse(element, { document }) {
  const img = element.querySelector('.hero-wide__background-image img') || element.querySelector('img');

  const imageCell = document.createDocumentFragment();
  if (img) {
    imageCell.appendChild(document.createComment(' field:image '));
    imageCell.appendChild(img);
  }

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
  const textCell = document.createDocumentFragment();
  if (textNodes.length) {
    textCell.appendChild(document.createComment(' field:text '));
    textNodes.forEach((n) => textCell.appendChild(n));
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'Hero', cells: [[imageCell], [textCell]] });
  element.replaceWith(block);
}
