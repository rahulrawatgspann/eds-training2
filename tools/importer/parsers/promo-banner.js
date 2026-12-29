/* eslint-disable */
/* global WebImporter */

/**
 * Parser: promo-banner
 * Source: section.webinar-banner (homepage)
 * Model fields: image (reference), text (richtext), caption (richtext)
 * Rows: [image] [text: eyebrow, heading, CTA] [caption: name, role]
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

function para(document, text) {
  const p = document.createElement('p');
  p.textContent = text;
  return p;
}

export default function parse(element, { document }) {
  const cells = [];

  // Row 1: speaker / portrait image
  const srcImg = element.querySelector('.webinar-speaker img, img');
  if (srcImg) {
    const img = document.createElement('img');
    img.src = resolveImageSrc(srcImg.getAttribute('src'));
    img.alt = srcImg.getAttribute('alt') || '';
    cells.push([withHint(document, 'image', img)]);
  } else {
    cells.push(['']);
  }

  // Row 2: eyebrow, heading, CTA
  const main = element.querySelector('.webinar-card-main') || element;
  const textNodes = [];
  const tag = main.querySelector('.webinar-tag');
  if (tag && tag.textContent.trim()) textNodes.push(para(document, tag.textContent.trim()));
  const heading = main.querySelector('h1, h2, h3, h4');
  if (heading) {
    const h = document.createElement(heading.tagName.toLowerCase());
    h.textContent = heading.textContent.trim();
    textNodes.push(h);
  }
  main.querySelectorAll('a[href]').forEach((link) => {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = link.getAttribute('href');
    a.textContent = link.textContent.trim();
    p.append(a);
    textNodes.push(p);
  });
  cells.push(textNodes.length ? [withHint(document, 'text', textNodes)] : ['']);

  // Row 3: caption (speaker name, role)
  const captionNodes = [];
  const speaker = element.querySelector('.webinar-speaker');
  if (speaker) {
    speaker.querySelectorAll('p').forEach((p) => {
      if (p.textContent.trim()) captionNodes.push(para(document, p.textContent.trim()));
    });
  }
  cells.push(captionNodes.length ? [withHint(document, 'caption', captionNodes)] : ['']);

  const block = WebImporter.Blocks.createBlock(document, { name: 'promo-banner', cells });
  element.replaceWith(block);
}
