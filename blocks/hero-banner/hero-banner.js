import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

function optimizePictures(root, eager) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, eager, [
      { media: '(min-width: 900px)', width: '2000' },
      { width: '900' },
    ]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });
}

function isPictureOnly(row) {
  return !!row.querySelector('picture') && row.textContent.trim() === '';
}

/**
 * Hero Banner
 * Rows (positional, empty rows tolerated):
 *  1. background image (optional; omitted for `dark`)
 *  2. text: eyebrow / heading / intro / CTA links
 *  3. logo image (optional; shown on the right for `logo-right`)
 * Options: logo-right, dark
 */
export default function decorate(block) {
  const rows = [...block.children];
  const textIndex = rows.findIndex((row) => row.textContent.trim() !== '' && !isPictureOnly(row));

  const media = document.createElement('div');
  media.className = 'hero-banner-media';
  const content = document.createElement('div');
  content.className = 'hero-banner-content';
  const logo = document.createElement('div');
  logo.className = 'hero-banner-logo';

  rows.forEach((row, i) => {
    const cell = row.firstElementChild || row;
    if (i === textIndex) {
      moveInstrumentation(row, content);
      content.append(...cell.childNodes);
    } else if (row.querySelector('picture')) {
      const target = textIndex === -1 || i < textIndex ? media : logo;
      moveInstrumentation(row, target);
      target.append(...row.querySelectorAll('picture'));
    }
    row.remove();
  });

  // CTA links: group consecutive button paragraphs into one actions row
  const ctas = [...content.querySelectorAll(':scope > p')].filter((p) => {
    const links = p.querySelectorAll('a');
    return links.length > 0 && p.textContent.trim() === [...links].map((a) => a.textContent.trim()).join('').trim();
  });
  if (ctas.length) {
    const actions = document.createElement('div');
    actions.className = 'hero-banner-actions';
    ctas[0].before(actions);
    actions.append(...ctas);
  }

  const inner = document.createElement('div');
  inner.className = 'hero-banner-inner';
  inner.append(content);
  if (logo.querySelector('picture')) inner.append(logo);

  if (media.querySelector('picture')) {
    block.append(media);
    block.classList.add('hero-banner-has-media');
  }
  block.append(inner);
  optimizePictures(block, true);
}
