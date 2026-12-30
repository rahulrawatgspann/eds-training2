/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-location.
 * Source (gspann.com/contact), one block per grid:
 *  - section.headquarters-section div.headquarters-grid > .headquarters-card:
 *      div.hq-icon (inline <svg>), h3.hq-title, p.hq-company, optional p.hq-subtitle,
 *      div.hq-address > p (one per line), a.hq-directions (Google Maps).
 *  - section.regional-offices-section / section.delivery-centers-section div.offices-grid > .office-card:
 *      h3.office-city, p.office-company, optional p.office-subtitle ("(Formerly ...)"),
 *      div.office-address > p, optional a.office-phone (tel:), a.office-directions.
 * Repeating unit differs per instance (.headquarters-card / .office-card / .delivery-card.office-card),
 * so items are keyed on '.headquarters-card, .office-card' (non-overlapping classes).
 * Model (blocks/cards-location/_cards-location.json): container of cards-location-card items,
 * each row = [image (+imageAlt collapsed into img alt), text (richtext)]; the image cell stays
 * (empty) for office cards, which have no icon.
 * Inline SVG icons become <img src="data:image/svg+xml;base64,..."> (xmlns added,
 * currentColor -> captured icon colour #4361ee); the import pipeline stores data: SVGs in the DAM.
 * Address lines are kept as one paragraph joined with <br>.
 * The "→" arrow span is dropped: cards-location.css appends it to directions links.
 * Option class: `shadow` only when the DOM carries a shadow marker (none on contact).
 */
const ICON_COLOR = '#4361ee';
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

function svgToDataUri(svg, document) {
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
    .replace(/>\s+</g, '><')
    .replace(/currentColor/gi, ICON_COLOR);
  return `data:image/svg+xml;base64,${toBase64(markup)}`;
}

function textParagraph(document, el) {
  const p = document.createElement('p');
  p.textContent = clean(el.textContent);
  return p;
}

function linkParagraph(document, a) {
  const p = document.createElement('p');
  const link = document.createElement('a');
  link.href = a.getAttribute('href') || '';
  const label = a.cloneNode(true);
  label.querySelectorAll('.arrow').forEach((s) => s.remove());
  link.textContent = clean(label.textContent).replace(/\s*[→›]+\s*$/, '');
  p.appendChild(link);
  return p;
}

export default function parse(element, { document }) {
  const cells = [];
  const items = [...element.querySelectorAll('.headquarters-card, .office-card')];

  items.forEach((item) => {
    // Image cell (headquarters icon only)
    let imageCell = '';
    const iconWrap = item.querySelector('.hq-icon, .office-icon');
    if (iconWrap) {
      const srcImg = iconWrap.querySelector('img');
      const src = srcImg
        ? (srcImg.getAttribute('src') || srcImg.src)
        : svgToDataUri(iconWrap.querySelector('svg'), document);
      if (src) {
        const img = document.createElement('img');
        img.src = src;
        img.alt = srcImg ? (srcImg.getAttribute('alt') || '') : '';
        imageCell = document.createDocumentFragment();
        imageCell.appendChild(document.createComment(' field:image '));
        imageCell.appendChild(img);
      }
    }

    // Text cell
    const nodes = [];
    const title = item.querySelector('.hq-title, .office-city, h2, h3, h4');
    if (title && clean(title.textContent)) {
      const h3 = document.createElement('h3');
      h3.textContent = clean(title.textContent);
      nodes.push(h3);
    }
    item.querySelectorAll('.hq-company, .office-company, .hq-subtitle, .office-subtitle').forEach((el) => {
      if (clean(el.textContent)) nodes.push(textParagraph(document, el));
    });
    const address = item.querySelector('.hq-address, .office-address');
    if (address) {
      const lines = [...address.querySelectorAll('p')].map((p) => clean(p.textContent)).filter(Boolean);
      if (!lines.length && clean(address.textContent)) lines.push(clean(address.textContent));
      if (lines.length) {
        const p = document.createElement('p');
        lines.forEach((line, i) => {
          if (i) p.appendChild(document.createElement('br'));
          p.appendChild(document.createTextNode(line));
        });
        nodes.push(p);
      }
    }
    item.querySelectorAll('a[href]').forEach((a) => {
      if (clean(a.textContent)) nodes.push(linkParagraph(document, a));
    });

    let textCell = '';
    if (nodes.length) {
      textCell = document.createDocumentFragment();
      textCell.appendChild(document.createComment(' field:text '));
      nodes.forEach((n) => textCell.appendChild(n));
    }

    if (imageCell || textCell) cells.push([imageCell, textCell]);
  });

  const shadow = element.matches('.shadow') || !!element.querySelector('.location-card-shadow');
  const name = shadow ? 'cards-location (shadow)' : 'cards-location';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
