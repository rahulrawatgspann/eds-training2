import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const [media, content] = block.children;
  const img = media?.querySelector('img');

  if (img) {
    const picture = createOptimizedPicture(img.src, img.alt, false, [{ width: '1200' }]);
    const optimized = picture.querySelector('img');
    optimized.className = 'aspect-[4/3] h-full w-full object-cover';
    moveInstrumentation(img, optimized);
    img.closest('picture').replaceWith(picture);
  }

  const wrapper = document.createElement('div');
  wrapper.className = img ? 'grid items-center gap-8 md:grid-cols-2' : 'grid';
  if (img) wrapper.append(media);
  if (content) {
    content.className = '[&_a]:underline [&_h2]:mt-0';
    wrapper.append(content);
  }
  block.replaceChildren(wrapper);
}
