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
  wrapper.className = img ? 'grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm md:grid-cols-2' : 'grid rounded-3xl border border-slate-200 bg-slate-50';
  if (img) wrapper.append(media);
  if (content) {
    content.className = 'self-center p-8 leading-relaxed text-slate-600 md:p-12 [&_h2]:text-slate-900 [&_h3]:text-slate-900 [&_a]:text-teal-800 [&_a]:underline [&_a]:underline-offset-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6 [&>:first-child]:mt-0 [&>:last-child]:mb-0';
    wrapper.append(content);
  }
  block.classList.add('my-8');
  block.replaceChildren(wrapper);
}
