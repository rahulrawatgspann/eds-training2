/* eslint-disable */
/* global WebImporter */

/**
 * Parser: carousel-related
 * Source: #insights > div.container (section-header + resource-carousel-inline)
 * Block model: text (richtext, heading/intro); item model: image (reference), text (richtext)
 * Row 1: [heading/intro | ''] ; then one row per resource card: [image | text]
 * Prev/next buttons are UI chrome and are dropped.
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

function para(document, text) {
  const p = document.createElement('p');
  p.textContent = text;
  return p;
}

export default function parse(element, { document }) {
  const cells = [];
  // pageInstances may point at the inner div.resource-carousel-inline; the block spans the container
  const root = (element.closest && element.closest('#insights > .container')) || element;

  // Row 1: heading / intro
  // homepage: .section-header ; landing pages: .rc-header-text (nav buttons are dropped)
  const header = root.querySelector('.section-header') || root.querySelector('.rc-header-text');
  const introNodes = [];
  if (header) {
    const tag = header.querySelector('.section-tag');
    if (tag && tag.textContent.trim()) introNodes.push(para(document, tag.textContent.trim()));
    const heading = header.querySelector('h1, h2, h3');
    if (heading) {
      const h2 = document.createElement('h2');
      h2.textContent = heading.textContent.replace(/\s+/g, ' ').trim();
      introNodes.push(h2);
    }
    header.querySelectorAll('p').forEach((p) => {
      if (p.textContent.trim()) introNodes.push(para(document, p.textContent.trim()));
    });
  }
  cells.push([introNodes.length ? withHint(document, 'text', introNodes) : '']);

  // Card rows
  root.querySelectorAll('.resource-card').forEach((card) => {
    let imageCell = '';
    const srcImg = card.querySelector('.resource-card-image img, img');
    if (srcImg && srcImg.getAttribute('src')) {
      const img = document.createElement('img');
      img.src = resolveImageSrc(srcImg.getAttribute('src'));
      img.alt = srcImg.getAttribute('alt') || '';
      imageCell = withHint(document, 'image', img);
    }

    const textNodes = [];
    const badge = card.querySelector('.resource-type-badge');
    if (badge && badge.textContent.trim()) textNodes.push(para(document, badge.textContent.trim()));
    const title = card.querySelector('h1, h2, h3, h4, .resource-card-title');
    if (title && title.textContent.trim()) {
      const h3 = document.createElement('h3');
      h3.textContent = title.textContent.trim();
      textNodes.push(h3);
    }
    const excerpt = card.querySelector('.resource-card-excerpt');
    if (excerpt && excerpt.textContent.trim()) textNodes.push(para(document, excerpt.textContent.trim()));
    const link = card.querySelector('a[href]') || card.closest('a[href]');
    if (link) {
      const more = card.querySelector('.resource-card-readmore');
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = link.getAttribute('href');
      a.textContent = more ? more.textContent.replace(/\s+/g, ' ').trim() : 'Read More';
      p.append(a);
      textNodes.push(p);
    }

    if (!imageCell && !textNodes.length) return;
    cells.push([imageCell, textNodes.length ? withHint(document, 'text', textNodes) : '']);
  });

  const purple = !!(root.closest && root.closest('#insights, .resource-carousel-section'))
    || !!root.querySelector('.resource-carousel-inline, .rc-track');
  const name = purple ? 'carousel-related (purple-shadow)' : 'carousel-related';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });

  if (root !== element && root.contains(element)) {
    [...root.children].forEach((child) => { if (child !== element) child.remove(); });
  }
  element.replaceWith(block);
}
