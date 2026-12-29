/* eslint-disable */
/* global WebImporter */

/**
 * Parser: columns-media
 * Source: section.csr-section div.csr-content  -> columns-media (purple)
 *   left  .csr-text : span.section-tag eyebrow, h2, p.csr-description, p.csr-content-text,
 *                     .csr-focus-item x3 (inline svg icon, h4, p)
 *   right .csr-image: img
 * Columns block (xwalk columns resource): one row, [text | image]; no field hints.
 * Focus icons are exported to /icons/csr-<slug of h4>.svg and carried as ":csr-<slug>:" paragraphs.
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

function slugify(text) {
  return text.trim().toLowerCase().replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);
}

function getVariant(element) {
  if (element.matches('.csr-content') || element.closest('.csr-section')) return 'purple';
  return null;
}

function buildImage(document, srcImg) {
  if (!srcImg || !srcImg.getAttribute('src')) return null;
  const img = document.createElement('img');
  img.src = resolveImageSrc(srcImg.getAttribute('src'));
  img.alt = srcImg.getAttribute('alt') || '';
  return img;
}

export default function parse(element, { document }) {
  // the element may be div.csr-content or its section wrapper
  const root = element.matches('.csr-content') ? element : (element.querySelector('.csr-content') || element);
  const textCol = root.querySelector('.csr-text')
    || [...root.children].find((c) => !c.querySelector('img') || c.querySelector('h1, h2, h3'));
  const mediaCol = root.querySelector('.csr-image')
    || [...root.children].find((c) => c !== textCol && c.querySelector('img'));

  const text = [];
  if (textCol) {
    const tag = textCol.querySelector('.section-tag');
    if (tag && tag.textContent.trim()) {
      const p = document.createElement('p');
      p.textContent = tag.textContent.trim();
      text.push(p);
    }
    const heading = textCol.querySelector('h1, h2, h3');
    if (heading && heading.textContent.trim()) {
      const h = document.createElement(heading.tagName.toLowerCase());
      h.textContent = heading.textContent.trim();
      text.push(h);
    }
    // intro paragraphs (outside the focus items)
    textCol.querySelectorAll('p').forEach((p) => {
      if (p.closest('.csr-focus-item, .csr-focus-areas') || !p.textContent.trim()) return;
      const np = document.createElement('p');
      np.textContent = p.textContent.trim();
      text.push(np);
    });
    // focus areas: icon token, h4, description
    textCol.querySelectorAll('.csr-focus-item').forEach((item) => {
      const h4 = item.querySelector('h1, h2, h3, h4, h5, h6');
      const title = h4 ? h4.textContent.trim() : '';
      if (title && item.querySelector('svg')) {
        const ip = document.createElement('p');
        ip.textContent = `:csr-${slugify(title)}:`;
        text.push(ip);
      }
      if (title) {
        const nh = document.createElement('h4');
        nh.textContent = title;
        text.push(nh);
      }
      item.querySelectorAll('p').forEach((p) => {
        if (!p.textContent.trim()) return;
        const np = document.createElement('p');
        np.textContent = p.textContent.trim();
        text.push(np);
      });
    });
    // any CTA links in the text column
    textCol.querySelectorAll('a[href]').forEach((link) => {
      if (!link.textContent.trim()) return;
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = link.getAttribute('href');
      a.textContent = link.textContent.trim();
      p.append(a);
      text.push(p);
    });
  }

  const img = buildImage(document, mediaCol && mediaCol.querySelector('img'));

  const cells = [[text.length ? text : '', img || '']];
  const variant = getVariant(element);
  const name = variant ? `columns-media (${variant})` : 'columns-media';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
