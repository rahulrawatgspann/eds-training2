const SECTION_CLASSES = {
  '.page-tabs': 'training-page-tabs',
  '.media-spotlight': 'training-page-spotlight',
  '.carousel': 'training-page-carousel',
  '.article': 'training-page-articles',
  '.faq': 'training-page-faq',
};

export default function decorateTemplate(doc) {
  const main = doc.querySelector('main');
  if (!main) return;

  main.classList.add('training-page-main');

  // Add a class to every section that holds one of our blocks.
  // On the first call the blocks aren't built yet, so nothing is found and nothing breaks.
  Object.entries(SECTION_CLASSES).forEach(([selector, className]) => {
    main.querySelectorAll(selector).forEach((block) => {
      block.closest('.section')?.classList.add(className);
    });
  });
}
