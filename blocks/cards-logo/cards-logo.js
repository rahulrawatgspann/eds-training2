import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * Logo strip: each row is one logo (image, optionally linked, optionally with a name).
 * @param {Element} block
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.querySelector('picture')) {
        div.className = 'cards-logo-image';
      } else if (div.textContent.trim()) {
        div.className = 'cards-logo-body';
      } else {
        div.remove();
      }
    });

    // if the logo has a link (in any cell), wrap the image with it
    const link = li.querySelector('a[href]');
    const picture = li.querySelector('picture');
    if (link && picture && !link.contains(picture)) {
      const a = document.createElement('a');
      a.href = link.href;
      if (link.title) a.title = link.title;
      a.setAttribute('aria-label', link.textContent.trim() || picture.querySelector('img')?.alt || '');
      picture.replaceWith(a);
      a.append(picture);
      const holder = link.closest('.cards-logo-body');
      link.closest('p')?.remove();
      if (holder && !holder.textContent.trim()) holder.remove();
    }
    ul.append(li);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '300' }]);
    moveInstrumentation(img, optimizedPic.querySelector('img'));
    img.closest('picture').replaceWith(optimizedPic);
  });

  // Marquee: a decorative, non-editable copy of the logos follows the list so the
  // track can loop seamlessly by translating -50%. The authored list stays untouched.
  const track = document.createElement('div');
  track.className = 'cards-logo-track';
  track.append(ul);

  const pictures = [...ul.querySelectorAll('picture')];
  if (pictures.length) {
    const copy = document.createElement('div');
    copy.className = 'cards-logo-copy';
    copy.setAttribute('aria-hidden', 'true');
    pictures.forEach((picture) => {
      const item = document.createElement('div');
      item.className = 'cards-logo-item';
      const clone = picture.cloneNode(true);
      [clone, ...clone.querySelectorAll('*')].forEach((el) => {
        [...el.attributes]
          .filter(({ name }) => name.startsWith('data-aue-') || name.startsWith('data-richtext-'))
          .forEach(({ name }) => el.removeAttribute(name));
      });
      clone.querySelectorAll('img').forEach((img) => {
        img.alt = '';
        img.loading = 'lazy';
      });
      item.append(clone);
      copy.append(item);
    });
    track.append(copy);
    block.classList.add('is-marquee');
  }

  block.replaceChildren(track);
}
