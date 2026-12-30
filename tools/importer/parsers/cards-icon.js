/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-icon.
 * Source: #solutions div.offerings-grid > .offering-card (gspann.com industry pages):
 *   div.offering-icon (inline <svg>), h3.offering-title, p.offering-description.
 * Model (blocks/cards-icon/_cards-icon.json): container of cards-icon-card items,
 * each row = [image (+imageAlt collapsed into img alt), text (richtext)].
 * Also: section.contact-options-section div.contact-options-grid > .contact-option-card
 *   (gspann.com/contact, about): div.contact-option-icon (<svg><use href="#icon-..."> sprite),
 *   h3.contact-option-title, p.contact-option-description, a.contact-option-cta (mailto/https).
 *   Centred text cards -> cards-icon (centered-boxed); the CTA link is kept as a trailing <p><a>.
 * Inline SVG icons become <img src="data:image/svg+xml;base64,..."> (xmlns added,
 * currentColor -> captured icon colour: #005dff offering cards, #7c3aed contact-option cards);
 * the import pipeline stores data: SVGs in the DAM.
 * Option class from the DOM:
 *  - .offerings-grid / .offering-card                      -> cards-icon (boxed-stacked)
 *  - .contact-option-card / .centered-boxed / .cards-centered -> cards-icon (centered-boxed)
 *  - anything else                                         -> cards-icon (default, icon-left)
 */
const ICON_COLOR = '#005dff';
const CENTERED_ICON_COLOR = '#7c3aed';
const SVG_NS = 'http://www.w3.org/2000/svg';

function clean(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

function toBase64(str) {
  if (typeof btoa === 'function') return btoa(unescape(encodeURIComponent(str)));
  return Buffer.from(str, 'utf8').toString('base64');
}

function attrsOf(el, skip) {
  return [...el.attributes]
    .filter((a) => !skip.includes(a.name))
    .map((a) => ` ${a.name}="${a.value.replace(/"/g, '&quot;')}"`)
    .join('');
}

// Serialize an inline <svg> (self-contained or <use href="#id"> sprite reference) to a data URI.
function svgToDataUri(svg, document, color = ICON_COLOR) {
  if (!svg) return '';
  const skip = ['class', 'style', 'aria-hidden', 'focusable', 'role', 'xmlns'];
  let inner = svg.innerHTML;
  let attrs = attrsOf(svg, skip);
  const use = svg.querySelector('use');
  if (use && !svg.querySelector('path, circle, rect, ellipse, line, polyline, polygon, g')) {
    const ref = use.getAttribute('href') || use.getAttribute('xlink:href') || '';
    if (!ref.startsWith('#')) return '';
    const symbol = document.getElementById(ref.slice(1));
    if (!symbol) return '';
    inner = symbol.innerHTML;
    attrs = attrsOf(symbol, ['id', 'class', 'style']) + attrs;
  }
  if (!/<(path|circle|rect|ellipse|line|polyline|polygon|g)\b/i.test(inner)) return '';
  const markup = `<svg xmlns="${SVG_NS}"${attrs}>${inner}</svg>`
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/currentColor/gi, color);
  return `data:image/svg+xml;base64,${toBase64(markup)}`;
}

function variantOf(element) {
  const has = (sel) => element.matches(sel) || !!element.querySelector(sel);
  if (has('.offerings-grid, .offering-card')) return 'boxed-stacked';
  if (has('.contact-option-card, .advantages-grid, .centered-boxed, .cards-centered')) return 'centered-boxed';
  return null;
}

export default function parse(element, { document }) {
  const cells = [];

  const variant = variantOf(element);
  const centered = variant === 'centered-boxed';
  // repeating unit: offering cards (industry) or contact-option cards (contact / about)
  let items = [...element.querySelectorAll('.offering-card')];
  if (!items.length) items = [...element.querySelectorAll('.contact-option-card')];
  if (!items.length) items = [...element.children];

  items.forEach((item) => {
    // Icon cell
    let imageCell = '';
    const iconWrap = item.querySelector('.offering-icon, .contact-option-icon') || item;
    const srcImg = iconWrap.querySelector('img');
    let src = '';
    let alt = '';
    if (srcImg) {
      src = srcImg.getAttribute('src') || srcImg.src;
      alt = srcImg.getAttribute('alt') || '';
    } else {
      src = svgToDataUri(iconWrap.querySelector('svg'), document, centered ? CENTERED_ICON_COLOR : ICON_COLOR);
    }
    if (src) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = alt;
      imageCell = document.createDocumentFragment();
      imageCell.appendChild(document.createComment(' field:image '));
      imageCell.appendChild(img);
    }

    // Text cell
    const nodes = [];
    const titleEl = item.querySelector('.offering-title, .contact-option-title, h2, h3, h4');
    if (titleEl && clean(titleEl.textContent)) {
      const h3 = document.createElement('h3');
      h3.textContent = clean(titleEl.textContent);
      nodes.push(h3);
    }
    item.querySelectorAll('p').forEach((pEl) => {
      if (!clean(pEl.textContent)) return;
      const p = document.createElement('p');
      p.textContent = clean(pEl.textContent);
      nodes.push(p);
    });
    // CTA links outside paragraphs (contact-option cards): trailing <p><a>, href kept as on source
    [...item.querySelectorAll('a[href]')].filter((a) => !a.closest('p') && clean(a.textContent)).forEach((a) => {
      const p = document.createElement('p');
      const link = document.createElement('a');
      link.href = a.getAttribute('href');
      link.textContent = clean(a.textContent);
      p.appendChild(link);
      nodes.push(p);
    });
    let textCell = '';
    if (nodes.length) {
      textCell = document.createDocumentFragment();
      textCell.appendChild(document.createComment(' field:text '));
      nodes.forEach((n) => textCell.appendChild(n));
    }

    if (imageCell || textCell) cells.push([imageCell, textCell]);
  });

  const name = variant ? `cards-icon (${variant})` : 'cards-icon';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
