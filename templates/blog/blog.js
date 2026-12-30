import { buildBlock } from '../../scripts/aem.js';

export default function decorate(main, templateName) {
  if (main.querySelector('.blog')) return;

  let targetSection = main.querySelector(':scope > div');
  if (!targetSection) {
    targetSection = document.createElement('div');
    main.append(targetSection);
  }

  const block = buildBlock('blog', [
    [
      'Welcome to the Blog',
      'January 1, 2026',
      '<p>A starter blog post generated automatically by the Blog page template.</p>',
      'Read post',
      '#welcome',
    ],
    [
      'Another Blog Story',
      'January 8, 2026',
      '<p>This default content can be replaced or extended by authors.</p>',
      'Read post',
      '#another-story',
    ],
  ]);
  block.classList.add(`template-${templateName}`);
  targetSection.append(block);
}
