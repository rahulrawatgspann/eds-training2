import { buildBlock, decorateBlock, loadBlock } from '../../scripts/aem.js';

export default async function decorateTemplate(doc) {
  const main = doc.querySelector('main');
  if (!main || main.querySelector('.quote')) return;

  main.classList.add('test-template-main');

  const quote = buildBlock('quote', [
    ['This is a dummy quote for buildBlock testing.'],
  ]);

  (main.querySelector(':scope > .section > div') || main).prepend(quote);
  decorateBlock(quote);
  await loadBlock(quote);
}
