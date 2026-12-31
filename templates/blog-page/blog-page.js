import { buildBlock } from '../../scripts/aem.js';

export default function decorateTemplate(doc) {
  const main = doc.querySelector('main');
  if (!main) return;

  main.classList.add('blog-page-main');

  if (!main.querySelector('[data-template-auto-block="quote"]')) {
    const section = document.createElement('div');
    const quote = buildBlock('quote', '<p>Dummy quote text</p>');
    quote.dataset.templateAutoBlock = 'quote';
    section.append(quote);
    main.append(section);
  }

  main.querySelector('.hero')?.closest('.section')?.classList.add('blog-page-hero');
  main.querySelector('.cards')?.closest('.section')?.classList.add('blog-page-related');
}
