/* eslint-disable */
/* global WebImporter */

/**
 * Parser for columns-feature (two-column feature split).
 * Source (about page): section.csr-section > .csr-content
 *   .csr-text: span.section-tag (eyebrow), h2, p.csr-description, p.csr-content-text,
 *              .csr-focus-areas > .csr-focus-item (inline <svg> icon, h4, p)
 *   .csr-image: img
 * -> columns-feature (purple): one content row with two column cells (text | image).
 * Columns convention: every row has the same number of cells; no field hints in xwalk.
 * Focus-area icons become <img src="data:image/svg+xml;base64,..."> (currentColor -> brand purple);
 * the import script moves them into the DAM.
 */
const ICON_COLOR = '#7c3aed';
const SVG_NS = 'http://www.w3.org/2000/svg';

function clean(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

function toBase64(str) {
  if (typeof btoa === 'function') return btoa(unescape(encodeURIComponent(str)));
  return Buffer.from(str, 'utf8').toString('base64');
}

function svgToDataUri(svg, document) {
  if (!svg) return '';
  const skip = ['class', 'style', 'aria-hidden', 'focusable', 'role', 'xmlns'];
  const attrsOf = (el, sk) => [...el.attributes].filter((a) => !sk.includes(a.name))
    .map((a) => ` ${a.name}="${a.value.replace(/"/g, '&quot;')}"`).join('');
  let inner = svg.innerHTML;
  let attrs = attrsOf(svg, skip);
  const use = svg.querySelector('use');
  if (use && !svg.querySelector('path, circle, rect, ellipse, line, polyline, polygon, g')) {
    const ref = use.getAttribute('href') || use.getAttribute('xlink:href') || '';
    const symbol = ref.startsWith('#') ? document.getElementById(ref.slice(1)) : null;
    if (!symbol) return '';
    inner = symbol.innerHTML;
    attrs = attrsOf(symbol, ['id', 'class', 'style']) + attrs;
  }
  if (!/<(path|circle|rect|ellipse|line|polyline|polygon|g)\b/i.test(inner)) return '';
  const markup = `<svg xmlns="${SVG_NS}"${attrs}>${inner}</svg>`
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/currentColor/gi, ICON_COLOR);
  return `data:image/svg+xml;base64,${toBase64(markup)}`;
}

function variantOf(element) {
  const has = (sel) => element.matches(sel) || !!element.querySelector(sel);
  if (has('.csr-content, .csr-text')) return 'purple';
  return null;
}

function para(document, text, tag = 'p') {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
}

export default function parse(element, { document }) {
  const textSrc = element.querySelector('.csr-text') || element;
  const imageSrc = element.querySelector('.csr-image img')
    || [...element.querySelectorAll('img')].find((i) => !i.closest('.csr-text'));

  // Column 1: eyebrow, heading, paragraphs, focus areas
  const textCell = document.createElement('div');
  const tag = textSrc.querySelector('.section-tag');
  if (tag && clean(tag.textContent)) textCell.appendChild(para(document, clean(tag.textContent)));

  const heading = textSrc.querySelector('h1, h2, h3');
  if (heading && clean(heading.textContent)) {
    textCell.appendChild(para(document, clean(heading.textContent), heading.tagName.toLowerCase()));
  }

  [...textSrc.querySelectorAll('p')].forEach((p) => {
    if (p.closest('.csr-focus-item')) return;
    if (clean(p.textContent)) textCell.appendChild(para(document, clean(p.textContent)));
  });

  textSrc.querySelectorAll('.csr-focus-item').forEach((item) => {
    const src = svgToDataUri(item.querySelector('svg'), document);
    if (src) {
      const p = document.createElement('p');
      const img = document.createElement('img');
      img.src = src;
      img.alt = '';
      p.appendChild(img);
      textCell.appendChild(p);
    }
    const h = item.querySelector('h3, h4, h5');
    if (h && clean(h.textContent)) textCell.appendChild(para(document, clean(h.textContent), 'h4'));
    const d = item.querySelector('p');
    if (d && clean(d.textContent)) textCell.appendChild(para(document, clean(d.textContent)));
  });

  // Column 2: image (always emitted so the row keeps two columns)
  const imageCell = document.createElement('div');
  if (imageSrc) {
    const img = document.createElement('img');
    img.src = imageSrc.getAttribute('src') || imageSrc.src;
    img.alt = imageSrc.getAttribute('alt') || '';
    imageCell.appendChild(img);
  }

  const variant = variantOf(element);
  const name = variant ? `columns-feature (${variant})` : 'columns-feature';
  const block = WebImporter.Blocks.createBlock(document, { name, cells: [[textCell, imageCell]] });
  element.replaceWith(block);
}
