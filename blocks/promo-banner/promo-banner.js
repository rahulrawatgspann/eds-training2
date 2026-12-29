import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '400' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });
}

export default function decorate(block) {
  const rows = [...block.children];

  const content = document.createElement('div');
  content.className = 'promo-banner-content';
  const aside = document.createElement('div');
  aside.className = 'promo-banner-aside';

  // rows: [image] [main text: eyebrow, heading, CTA] [caption: name, role]
  const imageRow = rows.find((row) => row.querySelector('picture') && !row.querySelector('h1, h2, h3, h4'));
  const textRows = rows.filter((row) => row !== imageRow);
  const mainRow = textRows.find((row) => row.querySelector('h1, h2, h3, h4')) || textRows[0];
  const captionRows = textRows.filter((row) => row !== mainRow);

  if (mainRow) {
    moveInstrumentation(mainRow, content);
    [...mainRow.children].forEach((cell) => content.append(...cell.childNodes));
    const heading = content.querySelector('h1, h2, h3, h4');
    const prev = heading?.previousElementSibling;
    if (prev?.tagName === 'P' && !prev.querySelector('a, picture')) prev.classList.add('promo-banner-eyebrow');
    content.querySelectorAll('p').forEach((p) => {
      const a = p.querySelector(':scope > a, :scope > strong > a, :scope > em > a');
      if (a && p.textContent.trim() === a.textContent.trim()) p.classList.add('promo-banner-action');
    });
  }

  if (imageRow) {
    const media = document.createElement('div');
    media.className = 'promo-banner-media';
    moveInstrumentation(imageRow, media);
    media.append(...imageRow.querySelectorAll('picture'));
    aside.append(media);
  }

  if (captionRows.length) {
    const caption = document.createElement('div');
    caption.className = 'promo-banner-caption';
    captionRows.forEach((row) => {
      moveInstrumentation(row, caption);
      [...row.children].forEach((cell) => caption.append(...cell.childNodes));
    });
    // first caption line is the speaker name, the rest is the role
    caption.querySelectorAll('p').forEach((p, i) => {
      p.classList.add(i === 0 ? 'promo-banner-name' : 'promo-banner-role');
    });
    aside.append(caption);
  }

  optimizeImages(aside);
  block.replaceChildren(content);
  if (aside.children.length) block.append(aside);
  else block.classList.add('promo-banner-no-aside');
}
