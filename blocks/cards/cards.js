import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

const CARD_STYLES = ['featured', 'compact'];

function moveCellContent(cell, target) {
  if (!cell) return;
  moveInstrumentation(cell, target);
  target.append(...cell.childNodes);
}

function createCellWrapper(cell, className) {
  const wrapper = document.createElement('div');
  wrapper.className = className;
  moveCellContent(cell, wrapper);
  return wrapper;
}

function getCardStyle(row, styleCell) {
  const style = styleCell?.textContent.trim();
  const rowStyle = CARD_STYLES.find((className) => row.classList.contains(className));
  return CARD_STYLES.includes(style) ? style : rowStyle;
}

function decorateCardContent(content) {
  const textElements = [...content.querySelectorAll('p, h1, h2, h3, h4, h5, h6')];
  const headingIndex = textElements.findIndex((element) => /^H[1-6]$/.test(element.tagName));

  if (headingIndex === -1) return;

  textElements[headingIndex].classList.add('cards-card-heading');
  const category = textElements
    .slice(0, headingIndex)
    .find((element) => element.tagName === 'P');
  if (category) category.classList.add('cards-card-category');
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    moveInstrumentation(row, li);
    const cells = [...row.children];
    const imageIndex = cells[0]?.querySelector('picture img, img') ? 0 : -1;
    const imageCell = imageIndex === -1 ? null : cells[imageIndex];
    const contentCell = cells[1] || cells.find((cell, index) => index !== imageIndex);
    const styleCell = cells.find((cell, index) => index > 1
      && CARD_STYLES.includes(cell.textContent.trim()));
    const linkCell = cells.find((cell, index) => index > 1 && cell.querySelector('a[href]'));
    const hasExtendedFields = cells.length >= 4
      || styleCell
      || linkCell
      || CARD_STYLES.some((className) => row.classList.contains(className));
    const style = getCardStyle(row, styleCell);

    if (style) li.classList.add(style);

    if (imageCell) {
      const image = createCellWrapper(imageCell, 'cards-card-image');
      if (!image.querySelector('picture img, img')) image.hidden = true;
      li.append(image);
    }

    const body = document.createElement('div');
    body.className = 'cards-card-body';

    if (contentCell) {
      const content = createCellWrapper(contentCell, 'cards-card-content');
      if (hasExtendedFields) decorateCardContent(content);
      body.append(content);
    }

    if (linkCell) body.append(createCellWrapper(linkCell, 'cards-card-cta'));
    if (styleCell) moveInstrumentation(styleCell, li);

    li.append(body);
    ul.append(li);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, optimizedPic.querySelector('img'));
    img.closest('picture').replaceWith(optimizedPic);
  });
  block.replaceChildren(ul);
}
