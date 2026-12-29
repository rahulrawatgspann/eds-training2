import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * Profile card(s): headshot image, then a body with name (heading),
 * job title (text) and a contact link (e.g. "Get In Touch").
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-profile-list';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-profile-card';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) {
        div.className = 'cards-profile-card-image';
      } else if (!div.textContent.trim() && !div.querySelector('picture')) {
        div.remove();
      } else {
        div.className = 'cards-profile-card-body';
        const links = div.querySelectorAll('a');
        const cta = links[links.length - 1];
        if (cta) {
          (cta.closest('p') || cta).classList.add('cards-profile-card-cta');
          cta.classList.add('cards-profile-card-link');
          if (!cta.querySelector('.cards-profile-card-arrow')) {
            // decorative arrow, matches the source "Get In Touch →" link
            const arrow = document.createElement('span');
            arrow.className = 'cards-profile-card-arrow';
            arrow.setAttribute('aria-hidden', 'true');
            arrow.textContent = '→';
            cta.append(' ', arrow);
          }
        }
      }
    });
    ul.append(li);
  });
  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, optimizedPic.querySelector('img'));
    img.closest('picture').replaceWith(optimizedPic);
  });
  block.replaceChildren(ul);
}
