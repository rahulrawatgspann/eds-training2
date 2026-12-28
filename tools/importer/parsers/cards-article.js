/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-article (custom cards, insight teasers).
 * Source: https://www.gspann.com/  Selector: section.insights div.rc-track
 * Model (_cards-article.json, cards-article-card): image (reference), text (richtext)
 * One row per article.resource-card: [image, text (type tag, h3 title, teaser, Read More link)].
 */
const ORIGIN = 'https://www.gspann.com';

function resolveImageSrc(src) {
  if (!src) return src;
  try {
    const url = new URL(src, ORIGIN);
    if (url.pathname.startsWith('/_next/image')) {
      const inner = url.searchParams.get('url');
      if (inner) return new URL(inner, ORIGIN).href;
    }
    return url.href;
  } catch (e) {
    return src;
  }
}

function imageSrcOf(img) {
  const src = img.getAttribute('src');
  if (src && !src.startsWith('data:')) return resolveImageSrc(src);
  const srcset = img.getAttribute('srcset') || '';
  const first = srcset.split(',')[0].trim().split(/\s+/)[0];
  return first ? resolveImageSrc(first) : '';
}

export default function parse(element, { document }) {
  const cards = Array.from(element.querySelectorAll('.rc-slide article.resource-card, :scope > article.resource-card'));
  const seen = new Set();
  const cells = [];

  cards.forEach((card) => {
    const linkEl = card.querySelector('a.resource-card-link, a[href]');
    const href = linkEl ? linkEl.getAttribute('href') : '';
    // Guard against carousel clones repeating the same article.
    if (href) {
      if (seen.has(href)) return;
      seen.add(href);
    }

    // Image cell
    let imageCell = '';
    const srcImg = card.querySelector('.resource-card-image img, img');
    const src = srcImg ? imageSrcOf(srcImg) : '';
    if (src) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = srcImg.getAttribute('alt') || '';
      const frag = document.createDocumentFragment();
      frag.appendChild(document.createComment(' field:image '));
      frag.appendChild(img);
      imageCell = frag;
    }

    // Text cell
    const nodes = [];
    const badge = card.querySelector('.resource-type-badge');
    if (badge && badge.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = badge.textContent.trim();
      nodes.push(p);
    }
    const titleEl = card.querySelector('.resource-card-title, h3, h2, h4');
    if (titleEl && titleEl.textContent.trim()) {
      const h = document.createElement('h3');
      h.textContent = titleEl.textContent.trim();
      nodes.push(h);
    }
    const excerpt = card.querySelector('.resource-card-excerpt');
    if (excerpt && excerpt.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = excerpt.textContent.trim();
      nodes.push(p);
    }
    if (href) {
      const more = card.querySelector('.resource-card-readmore');
      const a = document.createElement('a');
      a.href = href;
      a.textContent = more ? more.textContent.replace(/\s+/g, ' ').trim() : 'Read More';
      const p = document.createElement('p');
      p.append(a);
      nodes.push(p);
    }

    let textCell = '';
    if (nodes.length) {
      const frag = document.createDocumentFragment();
      frag.appendChild(document.createComment(' field:text '));
      nodes.forEach((n) => frag.appendChild(n));
      textCell = frag;
    }

    cells.push([imageCell, textCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-article', cells });
  element.replaceWith(block);
}
