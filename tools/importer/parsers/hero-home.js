/* eslint-disable */
/* global WebImporter */

/**
 * Parser: hero-home
 * Source: section.hero-section (homepage)
 * Model fields: image (reference), text (richtext), promptPlaceholder (text), promptLink (aem-content)
 * Rows: [image] [text] [promptPlaceholder] [promptLink]
 */
function resolveImageSrc(src) {
  if (!src) return src;
  try {
    const u = new URL(src, 'https://www.gspann.com');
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
  // pageInstances may point at the inner div.hero-background; the block spans the whole section
  const root = (element.closest && element.closest('section.hero-section')) || element;

  // Row 1: background image
  const bg = root.querySelector('.hero-background img, img.hero-bg-image');
  if (bg) {
    const img = document.createElement('img');
    img.src = resolveImageSrc(bg.getAttribute('src'));
    img.alt = bg.getAttribute('alt') || '';
    cells.push([withHint(document, 'image', img)]);
  } else {
    cells.push(['']);
  }

  // Row 2: rich text (eyebrow, h1, description)
  const textNodes = [];
  const tag = root.querySelector('.hero-tag');
  if (tag && tag.textContent.trim()) {
    const p = document.createElement('p');
    p.textContent = tag.textContent.trim();
    textNodes.push(p);
  }
  const title = root.querySelector('h1, .hero-title');
  if (title) {
    const h1 = document.createElement('h1');
    h1.innerHTML = title.innerHTML;
    textNodes.push(h1);
  }
  const desc = root.querySelector('.hero-description');
  if (desc) {
    const p = document.createElement('p');
    p.innerHTML = desc.innerHTML;
    textNodes.push(p);
  }
  cells.push(textNodes.length ? [withHint(document, 'text', textNodes)] : ['']);

  // Row 3: prompt placeholder
  const input = root.querySelector('form input[type="text"], form input:not([type]), .hs-input');
  const placeholder = input
    ? (input.getAttribute('aria-label') || input.getAttribute('placeholder') || '').trim() // placeholder is animated (typing effect), aria-label is stable
    : '';
  cells.push(placeholder ? [withHint(document, 'promptPlaceholder', document.createTextNode(placeholder))] : ['']);

  // Row 4: prompt action link (form action, if any)
  const form = root.querySelector('form');
  const action = form && form.getAttribute('action');
  if (action) {
    const a = document.createElement('a');
    a.href = action;
    const btn = form.querySelector('button[aria-label]');
    a.textContent = btn ? btn.getAttribute('aria-label') : action;
    cells.push([withHint(document, 'promptLink', a)]);
  } else {
    cells.push(['']);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-home', cells });
  if (root !== element && root.contains(element)) {
    // matched on an inner node: drop the rest of the section, put the block where the match was
    [...root.children].forEach((child) => { if (child !== element) child.remove(); });
    element.replaceWith(block);
  } else {
    element.replaceWith(block);
  }
}
