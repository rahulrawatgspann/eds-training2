import { createOptimizedPicture, getMetadata } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

// turns a plain text field into the given element, keeping editor attributes
function textElement(cell, tag, className) {
  if (!cell) return null;
  const source = cell.querySelector('p') || cell;
  const element = document.createElement(tag);
  element.className = className;
  moveInstrumentation(source, element);
  element.append(...source.childNodes);
  return element;
}

function addByline(block) {
  const text = [getMetadata('author'), getMetadata('publication-date')]
    .filter(Boolean).join(' | ');
  if (!text) return;

  const byline = document.createElement('p');
  byline.className = 'article-meta';
  byline.textContent = text;

  const heading = block.querySelector('h1, h2');
  if (heading) heading.after(byline);
  else block.prepend(byline);
}

export default function decorate(block) {
  const [media, category, heading, author, date, body] = [...block.children]
    .map((row) => row.firstElementChild);

  const article = document.createElement('article');
  article.className = 'article-card';

  const header = document.createElement('header');
  header.className = 'article-header';
  const meta = document.createElement('div');
  meta.className = 'article-meta';
  meta.append(...[
    textElement(author, 'span', 'article-author'),
    textElement(date, 'span', 'article-date'),
  ].filter(Boolean));
  header.append(...[
    textElement(category, 'p', 'article-category'),
    textElement(heading, 'h2', 'article-title'),
    meta,
  ].filter(Boolean));

  const img = media?.querySelector('img');
  if (img) {
    const picture = createOptimizedPicture(img.src, img.alt, false, [{ width: '1600' }]);
    const optimized = picture.querySelector('img');
    optimized.className = 'article-image';
    moveInstrumentation(img, optimized);
    img.closest('picture').replaceWith(picture);
    media.className = 'article-media';
    article.append(media);
  }
  const content = document.createElement('div');
  content.className = 'article-content';
  content.append(header);
  if (body) {
    body.className = 'article-body';
    content.append(body);
  }
  article.append(content);

  block.replaceChildren(article);

  if (document.body.classList.contains('article-page')) addByline(block);
}
