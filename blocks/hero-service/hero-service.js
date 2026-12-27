import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * Service hero: full-bleed background image with a heading, intro text and
 * a call-to-action button over it.
 * @param {Element} block
 */
export default function decorate(block) {
  const picture = block.querySelector('picture');
  const content = document.createElement('div');
  content.className = 'hero-service-content';

  [...block.querySelectorAll(':scope > div > div')].forEach((cell) => {
    [...cell.childNodes].forEach((node) => {
      const isElement = node.nodeType === Node.ELEMENT_NODE;
      // skip the image (bare or wrapped in an otherwise empty paragraph)
      if (isElement && (node.tagName === 'PICTURE' || (node.querySelector('picture') && !node.textContent.trim()))) return;
      if (!isElement && !node.textContent.trim()) return;
      content.append(node);
    });
  });

  content.querySelectorAll('a').forEach((link) => {
    const p = link.closest('p');
    if (p && p.textContent.trim() === link.textContent.trim()) {
      p.classList.add('hero-service-cta');
      link.classList.add('hero-service-button');
    }
  });

  const children = [];
  if (picture) {
    const media = document.createElement('div');
    media.className = 'hero-service-image';
    const img = picture.querySelector('img');
    const url = img ? new URL(img.src, window.location.href) : null;
    if (img && url.origin === window.location.origin && !/\.svg$/i.test(url.pathname)) {
      const optimized = createOptimizedPicture(img.src, img.alt, true, [
        { media: '(min-width: 900px)', width: '2000' },
        { width: '900' },
      ]);
      const optimizedImg = optimized.querySelector('img');
      moveInstrumentation(img, optimizedImg);
      // The hero image is the LCP element: fetch it ahead of other images.
      optimizedImg.setAttribute('fetchpriority', 'high');
      media.append(optimized);
    } else {
      if (img) {
        img.loading = 'eager';
        img.setAttribute('fetchpriority', 'high');
      }
      media.append(picture);
    }
    children.push(media);
  }
  children.push(content);
  block.replaceChildren(...children);
}
