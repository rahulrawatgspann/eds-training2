export default function decorate(block) {
  [...block.children].forEach((item) => {
    item.classList.add(
      'article-content-item',
      'mx-auto',
      'w-full',
      'max-w-4xl',
    );

    const image = item.querySelector('picture img, img');

    if (image) {
      item.classList.add('my-8');
      image.classList.add('block', 'h-auto', 'w-full', 'rounded-lg', 'object-cover');
      image.closest('picture')?.classList.add('block');
      return;
    }

    item.classList.add('mb-6');

    item.querySelectorAll('p').forEach((paragraph) => {
      paragraph.classList.add('mb-4', 'text-lg', 'leading-7');
    });

    item.querySelectorAll('h2, h3, h4').forEach((heading) => {
      heading.classList.add(
        'mt-8',
        'mb-4',
        'text-2xl',
        'font-semibold',
        'leading-tight',
      );
    });

    item.querySelectorAll('ul').forEach((list) => {
      list.classList.add('mb-4', 'list-disc', 'pl-6');
    });

    item.querySelectorAll('ol').forEach((list) => {
      list.classList.add('mb-4', 'list-decimal', 'pl-6');
    });
  });
}
