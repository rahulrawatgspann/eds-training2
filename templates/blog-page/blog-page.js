export default function decorateTemplate(doc) {
  const main = doc.querySelector('main');
  if (!main) return;

  main.classList.add('mx-auto', 'px-6');

  const sections = [...main.children].filter((child) => child.classList.contains('section'));
  sections.forEach((section, index) => {
    if (index === 0) {
      section.classList.add('mt-10', 'mb-8');
      section.querySelectorAll('picture img, img').forEach((image) => {
        image.classList.add(
          'block',
          'max-h-[520px]',
          'w-full',
          'rounded-lg',
          'object-cover',
        );
      });
      return;
    }

    if (section.querySelector('.cards')) {
      section.classList.add('mt-14', 'max-w-none', 'border-t', 'border-grey-10', 'pt-8');
      return;
    }

    section.classList.add('mx-auto', 'my-8', 'max-w-[720px]');
    section.querySelectorAll('p').forEach((paragraph) => {
      paragraph.classList.add('leading-7');
    });
  });
}
