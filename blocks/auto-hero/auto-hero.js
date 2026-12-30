import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const row = block.querySelector(':scope > div');
  if (!row) return;

  const cells = [...row.children];

  const image = cells[0]?.querySelector('picture');
  const heading = cells[1]?.querySelector('h1, h2, h3')
    || cells[1];

  const container = document.createElement('div');

  container.className = [
    'auto-hero-container',
    'relative',
    'grid',
    'grid-cols-1',
    'lg:grid-cols-2',
    'items-center',
    'gap-8',
    'rounded-2xl',
    'overflow-hidden',
    'bg-slate-900',
    'text-white',
    'p-6',
    'md:p-12',
  ].join(' ');

  if (image) {
    const media = document.createElement('div');
    media.className = 'auto-hero-media';

    image.classList.add('w-full', 'h-full');

    const img = image.querySelector('img');

    if (img) {
      img.classList.add(
        'w-full',
        'h-full',
        'object-cover',
        'rounded-xl',
      );
    }

    media.append(image);
    container.append(media);
  }

  if (heading) {
    const content = document.createElement('div');
    content.className = 'auto-hero-content';

    const title = document.createElement('h1');

    title.className = [
      'text-3xl',
      'md:text-5xl',
      'font-bold',
      'leading-tight',
      'mb-4',
    ].join(' ');

    // Preserve heading content, including links and inline markup
    while (heading.firstChild) {
      title.append(heading.firstChild);
    }

    moveInstrumentation(heading, title);

    content.append(title);
    container.append(content);
  }

  moveInstrumentation(row, container);

  block.replaceChildren(container);
}
