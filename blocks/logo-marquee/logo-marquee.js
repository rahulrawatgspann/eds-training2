import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

function stripInstrumentation(root) {
  [root, ...root.querySelectorAll('*')].forEach((el) => {
    [...el.attributes].forEach(({ name }) => {
      if (name.startsWith('data-aue-') || name.startsWith('data-richtext-')) el.removeAttribute(name);
    });
  });
}

/**
 * Logo Marquee
 * Each row is one logo: cell 1 image, optional cell 2 link.
 * Renders an auto-scrolling strip; the list is duplicated (aria-hidden) for a seamless loop.
 */
export default function decorate(block) {
  const list = document.createElement('ul');
  list.className = 'logo-marquee-list';

  [...block.children].forEach((row) => {
    const picture = row.querySelector('picture');
    if (!picture) return;
    const li = document.createElement('li');
    li.className = 'logo-marquee-item';
    moveInstrumentation(row, li);
    const link = row.querySelector('a');
    if (link) {
      const a = document.createElement('a');
      a.href = link.href;
      a.setAttribute('aria-label', picture.querySelector('img')?.alt || link.title || link.textContent.trim());
      a.append(picture);
      li.append(a);
    } else {
      li.append(picture);
    }
    list.append(li);
  });

  list.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '300' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });

  const viewport = document.createElement('div');
  viewport.className = 'logo-marquee-viewport';
  const track = document.createElement('div');
  track.className = 'logo-marquee-track';
  track.append(list);

  if (list.children.length > 1) {
    const clone = list.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    clone.classList.add('logo-marquee-list-clone');
    stripInstrumentation(clone);
    clone.querySelectorAll('a').forEach((a) => a.setAttribute('tabindex', '-1'));
    track.append(clone);
    block.classList.add('logo-marquee-animated');
  }

  viewport.append(track);
  block.replaceChildren(viewport);
}
