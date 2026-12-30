import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * Promo Banner
 * Rows:
 *  1. text: eyebrow, heading, CTA link
 *  2. speaker image
 *  3. speaker details: name, role
 */
export default function decorate(block) {
  const rows = [...block.children];
  const content = document.createElement('div');
  content.className = 'promo-banner-content';
  const speaker = document.createElement('div');
  speaker.className = 'promo-banner-speaker';
  const photo = document.createElement('div');
  photo.className = 'promo-banner-speaker-image';
  const details = document.createElement('div');
  details.className = 'promo-banner-speaker-details';

  let textAssigned = false;
  rows.forEach((row) => {
    const cell = row.firstElementChild || row;
    const hasText = row.textContent.trim() !== '';
    if (row.querySelector('picture') && !hasText) {
      moveInstrumentation(row, photo);
      photo.append(...row.querySelectorAll('picture'));
    } else if (hasText && !textAssigned) {
      moveInstrumentation(row, content);
      content.append(...cell.childNodes);
      textAssigned = true;
    } else if (hasText) {
      moveInstrumentation(row, details);
      details.append(...cell.childNodes);
    }
    row.remove();
  });

  block.append(content);
  if (photo.querySelector('picture')) speaker.append(photo);
  if (details.textContent.trim()) speaker.append(details);
  if (speaker.children.length) block.append(speaker);

  block.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '300' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });
}
