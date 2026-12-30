export default function decorate(block) {
  if (!block) return;

  const rows = [...block.children];
  if (!rows.length) return;

  const hero = document.createElement('div');
  hero.className = 'grid grid-cols-1 md:grid-cols-2 items-center gap-8 lg:gap-12 max-w-7xl mx-auto px-6 py-12 md:py-16';

  const content = document.createElement('div');
  content.className = 'flex flex-col items-start gap-4 md:gap-6';

  const media = document.createElement('div');
  media.className = 'w-full overflow-hidden rounded-xl';

  rows.forEach((row) => {
    [...row.children].forEach((cell) => {
      if (cell.querySelector('picture, img')) {
        media.append(cell);
      } else {
        content.append(cell);
      }
    });
  });

  content.querySelectorAll('h1, h2').forEach((heading) => {
    heading.classList.add(
      'text-3xl',
      'md:text-5xl',
      'font-bold',
      'leading-tight',
      'text-gray-900',
    );
  });

  content.querySelectorAll('p').forEach((paragraph) => {
    paragraph.classList.add(
      'text-base',
      'md:text-lg',
      'leading-relaxed',
      'text-gray-600',
    );
  });

  content.querySelectorAll('a').forEach((link) => {
    link.classList.add(
      'inline-flex',
      'items-center',
      'justify-center',
      'rounded-lg',
      'bg-blue-600',
      'px-6',
      'py-3',
      'font-semibold',
      'text-white',
      'transition-colors',
      'hover:bg-blue-700',
    );
  });

  media.querySelectorAll('picture, img').forEach((image) => {
    image.classList.add(
      'block',
      'w-full',
      'h-full',
      'object-cover',
      'rounded-xl',
    );
  });

  if (content.children.length) {
    hero.append(content);
  }

  if (media.children.length) {
    hero.append(media);
  }

  block.replaceChildren(hero);
}
