/* eslint-disable */
/* global WebImporter */

/**
 * Parser for carousel-service. Base: carousel.
 * Source: https://www.gspann.com/services/application-services-and-modernization
 * Selector: section.services .capability-carousel
 * Model (xwalk): container (classes: "" | "light") of carousel-service-item slides,
 *   each with content_text (richtext) and media_image (reference) + media_imageAlt.
 * One row per slide: [content cell, image cell].
 *
 * Source renders only the active slide (.capability-carousel-card) plus nav dots;
 * every rendered card is imported. Catalog variant "light" corresponds to the
 * prev/next/dots controls on a light background (.capability-carousel-nav).
 */

/** Unwrap Next.js image optimizer URLs to the original asset URL. */
function originalImageUrl(src) {
  if (!src) return src;
  try {
    const u = new URL(src, 'https://www.gspann.com');
    if (u.pathname.startsWith('/_next/image')) {
      const orig = u.searchParams.get('url');
      if (orig) return new URL(orig, 'https://www.gspann.com').href;
    }
  } catch (e) {
    // keep original src
  }
  return src;
}

export default function parse(element, { document }) {
  // The catalog captured the carousel as two pieces (controls and slide). Always
  // parse the whole .capability-carousel wrapper once, so the second piece is
  // no longer in the page and the importer skips it (no duplicate block).
  const root = element.closest('.capability-carousel') || element;
  const cards = root.matches('.capability-carousel-card')
    ? [root]
    : Array.from(root.querySelectorAll('.capability-carousel-card'));

  const cells = [];

  // Every slide, from the page data the cleanup transformer kept on the
  // carousel (the source DOM renders only the active slide).
  let slides = [];
  try {
    slides = JSON.parse(root.getAttribute('data-excat-slides') || '[]');
  } catch (e) {
    slides = [];
  }
  if (slides.length > cards.length) {
    slides.forEach((s) => {
      const textFrag = document.createDocumentFragment();
      textFrag.appendChild(document.createComment(' field:content_text '));
      const h = document.createElement('h3');
      h.textContent = s.title;
      textFrag.appendChild(h);
      if (s.description) {
        const p = document.createElement('p');
        p.textContent = s.description;
        textFrag.appendChild(p);
      }
      if (s.capabilities && s.capabilities.length) {
        const h4 = document.createElement('h4');
        h4.textContent = 'Key Capabilities';
        textFrag.appendChild(h4);
        const ul = document.createElement('ul');
        s.capabilities.forEach((c) => {
          const li = document.createElement('li');
          li.textContent = c;
          ul.appendChild(li);
        });
        textFrag.appendChild(ul);
      }
      (s.metrics || []).forEach((mt) => {
        [mt.value, mt.label].forEach((t) => {
          if (!t) return;
          const p = document.createElement('p');
          p.textContent = t;
          textFrag.appendChild(p);
        });
      });
      const imageFrag = document.createDocumentFragment();
      if (s.image) {
        const img = document.createElement('img');
        img.setAttribute('src', originalImageUrl(s.image));
        img.setAttribute('alt', s.title);
        imageFrag.appendChild(document.createComment(' field:media_image '));
        imageFrag.appendChild(img);
      }
      cells.push([textFrag, imageFrag]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-service', cells });
    root.replaceWith(block);
    return;
  }

  cards.forEach((card) => {
    const content = card.querySelector('.capability-carousel-content') || card;

    // Content cell (richtext)
    const textFrag = document.createDocumentFragment();
    textFrag.appendChild(document.createComment(' field:content_text '));
    const heading = content.querySelector(':scope > h2, :scope > h3');
    if (heading) {
      const h = document.createElement('h3');
      h.textContent = heading.textContent.trim();
      textFrag.appendChild(h);
    }
    Array.from(content.querySelectorAll(':scope > p')).forEach((p) => {
      const np = document.createElement('p');
      np.innerHTML = p.innerHTML;
      textFrag.appendChild(np);
    });
    const features = content.querySelector('.capability-carousel-features');
    if (features) {
      const fh = features.querySelector('h4, h3');
      if (fh) {
        const h = document.createElement('h4');
        h.textContent = fh.textContent.trim();
        textFrag.appendChild(h);
      }
      const list = features.querySelector('ul, ol');
      if (list) {
        const ul = document.createElement(list.tagName.toLowerCase());
        Array.from(list.querySelectorAll(':scope > li')).forEach((li) => {
          const nli = document.createElement('li');
          nli.textContent = li.textContent.trim();
          ul.appendChild(nli);
        });
        textFrag.appendChild(ul);
      }
    }
    Array.from(content.querySelectorAll('.capability-carousel-metrics .carousel-metric')).forEach((metric) => {
      const value = metric.querySelector('.carousel-metric-value');
      const label = metric.querySelector('.carousel-metric-label');
      if (value && value.textContent.trim()) {
        const p = document.createElement('p');
        p.textContent = value.textContent.trim();
        textFrag.appendChild(p);
      }
      if (label && label.textContent.trim()) {
        const p = document.createElement('p');
        p.textContent = label.textContent.trim();
        textFrag.appendChild(p);
      }
    });

    // Image cell (reference)
    const imageFrag = document.createDocumentFragment();
    const srcImg = card.querySelector('.capability-carousel-image img, img');
    if (srcImg && srcImg.getAttribute('src')) {
      const img = document.createElement('img');
      img.setAttribute('src', originalImageUrl(srcImg.getAttribute('src')));
      img.setAttribute('alt', srcImg.getAttribute('alt') || '');
      imageFrag.appendChild(document.createComment(' field:media_image '));
      imageFrag.appendChild(img);
    }

    cells.push([textFrag, imageFrag]);
  });

  if (!cells.length) return;
  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-service', cells });
  root.replaceWith(block);
}
