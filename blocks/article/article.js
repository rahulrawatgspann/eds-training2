import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const list = document.createElement('ul');
  list.className = 'm-0 grid list-none grid-cols-1 gap-6 p-0 min-[600px]:grid-cols-2 min-[900px]:grid-cols-3';

  [...block.children].forEach((row) => {
    const item = document.createElement('li');
    item.className = 'flex flex-col overflow-hidden rounded-lg border border-solid border-[#dadada]';
    moveInstrumentation(row, item);

    [...row.children].forEach((cell) => {
      const part = document.createElement('div');
      moveInstrumentation(cell, part);
      while (cell.firstChild) part.append(cell.firstChild);

      const img = part.querySelector('picture > img');
      if (img) {
        const picture = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
        const newImg = picture.querySelector('img');
        newImg.className = 'block aspect-video w-full object-cover';
        moveInstrumentation(img, newImg);
        part.replaceChildren(picture);
      } else {
        part.className = 'px-4 [&_h3]:mb-2 [&_h3]:mt-4 [&_p]:my-2';
      }
      item.append(part);
    });

    item.querySelectorAll('a').forEach((link) => {
      link.className = 'mb-4 inline-block font-semibold text-[var(--link-color)]';
    });
    list.append(item);
  });

  block.replaceChildren(list);
}
