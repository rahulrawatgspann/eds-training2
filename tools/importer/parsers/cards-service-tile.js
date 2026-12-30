/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-service-tile.
 * Source: div.services-grid > a.service-card (gspann.com homepage). Each tile is a link
 * with an SVG sprite icon (<use href="#icon-…">), an h3 title and a decorative arrow.
 * Model (blocks/cards-service-tile/_cards-service-tile.json): card rows with
 * image(+imageAlt) in cell 1 and richtext `text` in cell 2.
 * Icons: a real <img> is kept; an inline <svg> (self-contained, or a <use href="#icon-…">
 * sprite reference resolved against the <symbol id> in the document) becomes an
 * <img src="data:image/svg+xml;base64,…" alt=""> (xmlns added, currentColor -> the source's
 * computed icon colour #7c3aed); the import pipeline stores data: SVGs in the DAM. When the
 * icon cannot be resolved (external sprite file, missing symbol) the image cell stays empty.
 * Text cell: heading (title) + paragraph with the tile link (decorator turns it into the overlay link).
 */
const ICON_COLOR = '#7c3aed';
const SVG_NS = 'http://www.w3.org/2000/svg';
const SHAPES = 'path, circle, rect, ellipse, line, polyline, polygon, g';
const ICON_SIZES = { 'icon-sm': 16, 'icon-md': 24, 'icon-lg': 32 };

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

function svgToDataUri(svg, document) {
  if (!svg) return '';
  let inner = svg.innerHTML;
  let attrs = attrsOf(svg, ['class', 'style', 'aria-hidden', 'focusable', 'role', 'xmlns']);
  const use = svg.querySelector('use');
  if (use && !svg.querySelector(SHAPES)) {
    const ref = use.getAttribute('href') || use.getAttribute('xlink:href') || '';
    if (!ref.startsWith('#')) return '';
    const symbol = document.getElementById(ref.slice(1));
    if (!symbol) return '';
    inner = symbol.innerHTML;
    attrs = attrsOf(symbol, ['id', 'class', 'style']) + attrs;
  }
  if (!/<(path|circle|rect|ellipse|line|polyline|polygon|g)\b/i.test(inner)) return '';
  if (!svg.hasAttribute('width')) {
    const sizeClass = Object.keys(ICON_SIZES).find((c) => svg.classList.contains(c));
    if (sizeClass) attrs += ` width="${ICON_SIZES[sizeClass]}" height="${ICON_SIZES[sizeClass]}"`;
  }
  const markup = `<svg xmlns="${SVG_NS}"${attrs}>${inner}</svg>`
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/currentColor/gi, ICON_COLOR);
  return `data:image/svg+xml;base64,${toBase64(markup)}`;
}

export default function parse(element, { document }) {
  const cells = [];

  let cards = [...element.querySelectorAll('a.service-card')];
  if (!cards.length) cards = [...element.querySelectorAll(':scope > a[href], :scope > div')];

  cards.forEach((card) => {
    const titleEl = card.querySelector('.service-title, h2, h3, h4');
    const title = titleEl ? titleEl.textContent.replace(/\s+/g, ' ').trim() : '';
    const linkEl = card.matches('a[href]') ? card : card.querySelector('a[href]');

    // Image cell: a real <img> icon, else the inline / sprite SVG as a data: URI
    let imageCell = '';
    const icon = card.querySelector('.service-icon img, img');
    const svgSrc = icon ? '' : svgToDataUri(card.querySelector('.service-icon svg, svg'), document);
    if (icon || svgSrc) {
      const img = document.createElement('img');
      img.src = icon ? (icon.getAttribute('src') || icon.src) : svgSrc;
      img.alt = icon ? (icon.getAttribute('alt') || '') : '';
      imageCell = document.createDocumentFragment();
      imageCell.appendChild(document.createComment(' field:image '));
      imageCell.appendChild(img);
    }

    const textCell = document.createDocumentFragment();
    textCell.appendChild(document.createComment(' field:text '));
    if (title) {
      const h3 = document.createElement('h3');
      h3.textContent = title;
      textCell.appendChild(h3);
    }
    if (linkEl) {
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = linkEl.getAttribute('href');
      // Source link label is the arrow glyph (span.service-link); the decorator
      // clears the label and uses the heading for aria-label.
      const arrow = card.querySelector('.service-link');
      a.textContent = (arrow && arrow.textContent.trim()) || (title ? '→' : linkEl.textContent.trim());
      p.appendChild(a);
      textCell.appendChild(p);
    }

    cells.push([imageCell, textCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-service-tile', cells });
  element.replaceWith(block);
}
