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
  const list = document.createElement('ul');
  list.className = 'logo-marquee-list';

  [...block.children].forEach((row) => {
    const picture = row.querySelector('picture');
    if (!picture) return;
    const li = document.createElement('li');
    li.className = 'logo-marquee-item';
    moveInstrumentation(row, li);
    const link = row.querySelector('a');
    if (link && !link.contains(picture)) {
      const a = document.createElement('a');
      a.href = link.href;
      a.setAttribute('aria-label', picture.querySelector('img')?.alt || link.textContent.trim());
      a.append(picture);
      li.append(a);
    } else {
      li.append(link && link.contains(picture) ? link : picture);
    }
    list.append(li);
  });

  optimizeImages(list);

  const track = document.createElement('div');
  track.className = 'logo-marquee-track';
  track.append(list);

  // duplicate the list for a seamless loop; the copy is hidden from assistive tech
  const clone = list.cloneNode(true);
  clone.setAttribute('aria-hidden', 'true');
  clone.classList.add('logo-marquee-list-clone');
  clone.querySelectorAll('[data-aue-resource], [data-aue-prop], [data-aue-type], [data-aue-label]').forEach((el) => {
    [...el.attributes].filter(({ name }) => name.startsWith('data-aue-') || name.startsWith('data-richtext-'))
      .forEach(({ name }) => el.removeAttribute(name));
  });
  clone.querySelectorAll('a').forEach((a) => a.setAttribute('tabindex', '-1'));
  track.append(clone);

  const viewport = document.createElement('div');
  viewport.className = 'logo-marquee-viewport';
  viewport.append(track);
  block.replaceChildren(viewport);

  // reduced motion is handled in CSS; a single logo has nothing to loop
  block.classList.toggle('is-static', list.children.length < 2);
}
