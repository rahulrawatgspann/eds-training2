import { buildBlock } from '../../scripts/aem.js';

export default function decorateTemplate(doc) {
  const main = doc.querySelector('main');
  if (!main) return;

  main.classList.add('product-landing-page-main');

  // Automatically create Hero block
  if (!main.querySelector('[data-template-auto-block="hero"]')) {
    const section = document.createElement('div');

    const hero = buildBlock('hero', '<p>Product Hero</p>');

    hero.dataset.templateAutoBlock = 'hero';

    section.append(hero);
    main.prepend(section);
  }

  // Automatically create Quote block
  if (!main.querySelector('[data-template-auto-block="quote"]')) {
    const section = document.createElement('div');

    const quote = buildBlock('quote', '<p>Product quote text</p>');

    quote.dataset.templateAutoBlock = 'quote';

    section.append(quote);
    main.append(section);
  }

  // Apply classes to existing sections
  main.querySelector('.hero')
    ?.closest('.section')
    ?.classList.add('product-page-hero');

  main.querySelector('.carousel')
    ?.closest('.section')
    ?.classList.add('product-page-carousel');

  main.querySelector('.article')
    ?.closest('.section')
    ?.classList.add('product-page-articles');
}
