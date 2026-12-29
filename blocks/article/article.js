import { buildBlock, getMetadata } from '../../scripts/aem.js';

/**
 * Article template.
 * Runs inside buildAutoBlocks(), before sections and blocks are decorated,
 * so anything built here gets decorated and loaded like an authored block.
 * Must stay synchronous: it re-runs whenever Universal Editor re-renders main.
 * @param {Element} main
 */
export default function decorate(main) {
  const h1 = main.querySelector('h1');
  if (!h1 || main.querySelector('.article-byline')) return;

  // 1. Byline built from page metadata (author, publication-date).
  const author = getMetadata('author');
  const date = getMetadata('publication-date');
  if (author || date) {
    const byline = document.createElement('p');
    byline.className = 'article-byline';
    const parts = [];
    if (author) parts.push(`By ${author}`);
    if (date) {
      const parsed = new Date(date);
      parts.push(Number.isNaN(parsed.getTime())
        ? date
        : parsed.toLocaleDateString(document.documentElement.lang || 'en', { dateStyle: 'long' }));
    }
    byline.textContent = parts.join(' · ');
    h1.after(byline);
  }

  // 2. Auto block: append a "related-articles" block at the end of every article page,
  //    driven by the "related-tag" metadata. Needs a matching /blocks/related-articles block.
  const tag = getMetadata('related-tag');
  if (tag && !main.querySelector('.related-articles')) {
    const section = document.createElement('div');
    section.append(buildBlock('related-articles', [['Tag', tag]]));
    main.append(section);
  }
}
