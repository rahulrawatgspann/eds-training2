import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const firstRow = block.firstElementChild;
  const cols = firstRow ? [...firstRow.children] : [];
  block.classList.add(`columns-content-${cols.length}-cols`);

  [...block.children].forEach((row) => {
    row.classList.add('columns-content-row');
    [...row.children].forEach((col) => {
      col.classList.add('columns-content-col');
      const pic = col.querySelector('picture');
      if (pic) {
        const picWrapper = pic.closest('div');
        if (picWrapper && picWrapper.children.length === 1) {
          picWrapper.classList.add('columns-content-img-col');
        } else {
          col.classList.add('columns-content-has-img');
        }
      }
    });
  });

  block.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, optimizedPic.querySelector('img'));
    img.closest('picture').replaceWith(optimizedPic);
  });

  // an image-only column holding two pictures = desktop + mobile (< 768px) renditions
  block.querySelectorAll('.columns-content-col').forEach((col) => {
    const pics = [...col.querySelectorAll('picture')];
    if (pics.length !== 2 || col.textContent.trim()) return;
    const [desktop, mobile] = pics;
    const mobileImg = mobile.querySelector('img');
    if (!mobileImg) return;
    const source = document.createElement('source');
    source.setAttribute('media', '(max-width: 767px)');
    source.setAttribute('srcset', mobileImg.getAttribute('src'));
    desktop.prepend(source);
    const wrapper = mobile.parentElement;
    mobile.remove();
    if (wrapper && wrapper !== col && !wrapper.children.length && !wrapper.textContent.trim()) {
      wrapper.remove();
    }
    const picWrapper = desktop.closest('div');
    if (picWrapper && picWrapper.children.length === 1) {
      picWrapper.classList.add('columns-content-img-col');
      col.classList.remove('columns-content-has-img');
    }
  });
}
