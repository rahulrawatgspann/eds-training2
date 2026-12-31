import { buildBlock } from '../../scripts/aem.js';
import { p } from '../../scripts/dom-builder.js';

const DUMMY_QUOTE = 'This is a sample quote added automatically by the blog page template. Replace it with a real quote from your article.';

/**
 * Builds the quote block for blog pages.
 * It goes after the first paragraph that follows the page heading,
 * or at the end of the first section if there is no such paragraph.
 * Called from buildAutoBlocks() in scripts.js, before sections and blocks are decorated.
 * @param {Element} main The main element
 */
// eslint-disable-next-line import/prefer-default-export
export function buildAutoBlocks(main) {
  // decorateMain() also runs on fragments (header nav, footer, fragment blocks), which are
  // built in a detached <main>; only the page's own content area gets the quote
  if (!main.matches('body > main')) return;

  // an authored quote block takes precedence over the template's default one
  if (main.querySelector('.quote')) return;

  const firstSection = main.querySelector(':scope > div');
  if (!firstSection) return;

  const quote = buildBlock('quote', [[p(DUMMY_QUOTE)]]);
  const anchor = firstSection.querySelector('h1 ~ p');
  if (anchor) anchor.after(quote);
  else firstSection.append(quote);
}
