import { createOptimizedPicture } from '../../scripts/aem.js';
import {
  div,
  domEl,
  span,
  time,
} from '../../scripts/dom-builder.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

function getRowCell(row, selector) {
  return [...row.children].find((cell) => cell.matches(selector) || cell.querySelector(selector));
}

function getMetadataText(row) {
  if (!row) return [];
  const textElements = [...row.querySelectorAll('p')];
  return textElements.length
    ? textElements.map((element) => element.textContent.trim())
    : [row.textContent.trim()];
}

function decorateMetadata(row) {
  const [authorText, publishDateText] = getMetadataText(row);
  const textElements = row ? [...row.querySelectorAll('p')] : [];
  if (!authorText && !publishDateText) return null;

  const metadata = div({
    class: 'flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-grey-20',
  });

  if (authorText) {
    const author = span({ class: 'font-semibold text-grey-30' }, authorText);
    if (textElements[0]) moveInstrumentation(textElements[0], author);
    metadata.append(author);
  }

  if (publishDateText) {
    const isISODate = /^\d{4}-\d{2}-\d{2}$/.test(publishDateText);
    const date = time(
      isISODate ? { datetime: publishDateText } : {},
      publishDateText,
    );
    date.classList.add('whitespace-nowrap');
    if (authorText) {
      metadata.append(span({ 'aria-hidden': 'true' }, '\u00b7'));
    }
    if (textElements[1]) moveInstrumentation(textElements[1], date);
    metadata.append(date);
  }

  return metadata;
}

export default function decorate(block) {
  const rows = [...block.children];
  const imageRow = rows.find((row) => row.querySelector('picture img, img'));
  const contentRow = rows.find((row) => row !== imageRow && row.querySelector('h1, h2, h3, h4, h5, h6'));
  const metadataRow = rows.find((row) => row !== imageRow && row !== contentRow);
  const imageCell = imageRow && getRowCell(imageRow, 'picture, img');
  const image = imageCell?.querySelector('picture img, img');
  const contentCell = contentRow && getRowCell(contentRow, 'h1, h2, h3, h4, h5, h6');
  const articleHeader = domEl('header', {
    class: 'flex flex-col justify-center gap-5 p-6 md:p-10 lg:p-12',
  });
  const hero = div({
    class: 'grid grid-cols-1 overflow-hidden rounded-xl bg-grey-5 md:grid-cols-2',
  });

  if (contentCell) {
    const heading = contentCell.querySelector('h1, h2, h3, h4, h5, h6');
    heading.classList.add(
      'm-0',
      'text-4xl',
      'font-semibold',
      'leading-tight',
      'text-grey-dark',
      'md:text-5xl',
    );
    contentCell.querySelectorAll('p').forEach((paragraph) => {
      paragraph.classList.add('m-0', 'text-base', 'leading-relaxed', 'text-grey-30');
    });
    moveInstrumentation(contentRow, articleHeader);
    while (contentCell.firstChild) {
      articleHeader.append(contentCell.firstChild);
    }
  }

  const metadata = decorateMetadata(metadataRow);
  if (metadata) articleHeader.append(metadata);
  hero.append(articleHeader);

  if (image) {
    const picture = createOptimizedPicture(
      image.src,
      image.alt,
      false,
      [{ width: '1200' }],
    );
    const optimizedImage = picture.querySelector('img');
    optimizedImage.classList.add('h-full', 'min-h-64', 'w-full', 'object-cover');
    moveInstrumentation(image, optimizedImage);
    const figure = domEl('figure', {
      class: 'm-0 min-h-64 overflow-hidden',
    }, picture);
    moveInstrumentation(imageRow, figure);
    hero.append(figure);
  }

  block.replaceChildren(hero);
}
