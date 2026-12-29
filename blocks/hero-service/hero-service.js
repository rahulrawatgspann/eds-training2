import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, true, [{ media: '(min-width: 900px)', width: '2000' }, { width: '900' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });
}

export default function decorate(block) {
  const rows = [...block.children];
  const mediaRow = rows.find((row) => row.querySelector('picture') && !row.querySelector('h1, h2, h3'));

  const media = document.createElement('div');
  media.className = 'hero-service-media';
  const content = document.createElement('div');
  content.className = 'hero-service-content';

  if (mediaRow) {
    moveInstrumentation(mediaRow, media);
    media.append(...mediaRow.querySelectorAll('picture'));
  }

  rows.filter((row) => row !== mediaRow).forEach((row) => {
    moveInstrumentation(row, content);
    [...row.children].forEach((cell) => content.append(...cell.childNodes));
  });

  // any pictures authored inside the text become background if no media row exists
  if (!mediaRow) {
    const pic = content.querySelector('picture');
    if (pic) {
      const wrapper = pic.closest('p');
      media.append(pic);
      if (wrapper && !wrapper.textContent.trim()) wrapper.remove();
    }
  }

  const links = [...content.querySelectorAll('a')].filter((a) => {
    const p = a.closest('p');
    return p && p.textContent.trim() === a.textContent.trim();
  });
  if (links.length) {
    const actions = document.createElement('div');
    actions.className = 'hero-service-actions';
    links[0].closest('p').before(actions);
    links.forEach((a) => {
      const p = a.closest('p');
      actions.append(p);
    });
  }

  optimizeImages(media);
  block.replaceChildren(media, content);
  if (!media.children.length) {
    media.remove();
    block.classList.add('hero-service-no-media');
  }
}
