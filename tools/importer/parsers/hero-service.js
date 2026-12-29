/* eslint-disable */
/* global WebImporter */

/**
 * Parser: hero-service
 * Source: section.service-hero (background <picture> with art-directed <source>s, h1, p, CTA "#connect")
 * Block model: image (reference) [+ imageAlt, imageMimeType collapsed], text (richtext)
 * Row 1: [image] ; Row 2: [h1 + description + CTA]
 * The model holds a single image: the largest desktop <source> (e.g. 1920x600) is used;
 * the tablet (1024x768) and mobile (750x750) crops have no field and are not carried.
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

/** Largest candidate of a srcset ("url 640w, url 1920w" or a single url). */
function largestFromSrcset(srcset) {
  if (!srcset) return null;
  let best = null;
  let bestW = -1;
  srcset.split(/,\s+(?=\S)/).forEach((entry) => {
    const [url, desc] = entry.trim().split(/\s+/);
    if (!url) return;
    const w = desc && /w$/.test(desc) ? parseInt(desc, 10) : 0;
    if (w > bestW) { bestW = w; best = url; }
  });
  return best;
}

function minWidth(source) {
  const m = (source.getAttribute('media') || '').match(/min-width:\s*(\d+)/);
  return m ? parseInt(m[1], 10) : 0;
}

function pickHeroImage(element, document) {
  const picture = element.querySelector('.service-hero-background picture') || element.querySelector('picture');
  const fallback = element.querySelector('.service-hero-background img') || element.querySelector('img');
  let src = null;
  if (picture) {
    const sources = [...picture.querySelectorAll('source')]
      .filter((s) => s.getAttribute('srcset') || s.getAttribute('src'))
      .sort((a, b) => minWidth(b) - minWidth(a));
    if (sources.length) {
      const s = sources[0];
      src = s.getAttribute('src') || largestFromSrcset(s.getAttribute('srcset'));
    }
  }
  if (!src && fallback) {
    src = largestFromSrcset(fallback.getAttribute('srcset')) || fallback.getAttribute('src');
  }
  if (!src) return null;
  const img = document.createElement('img');
  img.src = resolveImageSrc(src);
  img.alt = (fallback && fallback.getAttribute('alt')) || '';
  return img;
}

export default function parse(element, { document }) {
  const cells = [];

  // Row 1: image
  const img = pickHeroImage(element, document);
  if (img) {
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(' field:image '));
    frag.appendChild(img);
    cells.push([frag]);
  } else {
    cells.push(['']);
  }

  // Row 2: text (h1, description, CTA links)
  const content = element.querySelector('.service-hero-content') || element;
  const nodes = [];
  const h1 = content.querySelector('h1') || content.querySelector('h2');
  if (h1 && h1.textContent.trim()) {
    const h = document.createElement('h1');
    h.textContent = h1.textContent.replace(/\s+/g, ' ').trim();
    nodes.push(h);
  }
  content.querySelectorAll('p').forEach((p) => {
    const t = p.textContent.replace(/\s+/g, ' ').trim();
    if (!t || p.querySelector('a')) return;
    const np = document.createElement('p');
    np.textContent = t;
    nodes.push(np);
  });
  const ctas = content.querySelector('.service-hero-ctas');
  const links = ctas ? [...ctas.querySelectorAll('a[href]')] : [...content.querySelectorAll('a.btn[href]')];
  links.forEach((link) => {
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = link.getAttribute('href');
    a.textContent = link.textContent.replace(/\s+/g, ' ').trim();
    p.append(a);
    nodes.push(p);
  });

  if (nodes.length) {
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(' field:text '));
    nodes.forEach((n) => frag.appendChild(n));
    cells.push([frag]);
  } else {
    cells.push(['']);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-service', cells });
  element.replaceWith(block);
}
