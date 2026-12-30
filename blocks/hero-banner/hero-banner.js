import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const pictures = [...block.querySelectorAll('picture')];
  const picture = pictures[0];

  // collect all non-image content into one content wrapper
  const content = document.createElement('div');
  content.className = 'hero-banner-content';
  [...block.children].forEach((row) => {
    [...row.children].forEach((cell) => {
      if (cell.querySelector('picture') && !cell.textContent.trim()) return;
      while (cell.firstChild) content.append(cell.firstChild);
    });
  });
  // pictures left inside text cells are moved to the media slot
  content.querySelectorAll('picture').forEach((pic) => {
    const p = pic.parentElement;
    pic.remove();
    if (p && p.tagName === 'P' && !p.textContent.trim() && !p.children.length) p.remove();
  });

  const children = [];
  if (picture) {
    const media = document.createElement('div');
    media.className = 'hero-banner-media';
    const img = picture.querySelector('img');
    let finalPic = picture;
    if (img) {
      const url = new URL(img.src, window.location.href);
      if (url.origin === window.location.origin && !/\.svg$/i.test(url.pathname)) {
        finalPic = createOptimizedPicture(img.src, img.alt, true, [{ width: '2000' }]);
        moveInstrumentation(img, finalPic.querySelector('img'));
      }
    }
    // optional second image (imageMobile field) is shown below 768px
    const mobileImg = pictures[1] && pictures[1].querySelector('img');
    if (mobileImg && mobileImg.src) {
      const mUrl = new URL(mobileImg.src, window.location.href);
      const sameOrigin = mUrl.origin === window.location.origin && !/\.svg$/i.test(mUrl.pathname);
      const source = document.createElement('source');
      source.setAttribute('media', '(max-width: 767px)');
      source.setAttribute('srcset', sameOrigin
        ? `${mUrl.pathname}?width=750&format=webply&optimize=medium`
        : mobileImg.src);
      finalPic.prepend(source);
    }
    media.append(finalPic);
    children.push(media);
    block.classList.add('hero-banner-has-image');
  }
  children.push(content);
  block.replaceChildren(...children);
}
