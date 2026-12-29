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

function getPublicationDateValue(value) {
  const match = value.match(/^(\d{4}-\d{2}-\d{2})(?:T.*)?$/);
  if (!match) return '';

  const date = new Date(`${match[1]}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== match[1]) {
    return '';
  }

  return match[1];
}

function getMetadataText(row) {
  const textElements = row ? [...row.querySelectorAll('p')] : [];
  const values = textElements.length
    ? textElements.map((element) => element.textContent.trim())
    : [row?.textContent.trim() || ''];
  const publishDateIndex = values.findIndex((value) => getPublicationDateValue(value));
  const authorValues = values.filter((value, index) => index !== publishDateIndex);

  return {
    authorText: authorValues.join(' ').trim(),
    authorElements: textElements.filter((element, index) => index !== publishDateIndex),
    publishDateText: publishDateIndex >= 0 ? values[publishDateIndex] : '',
    publishDateElement: textElements[publishDateIndex],
  };
}

function formatPublicationDate(value) {
  const dateValue = getPublicationDateValue(value);
  if (!dateValue) {
    return { text: value, datetime: '' };
  }

  const date = new Date(`${dateValue}T00:00:00Z`);
  return {
    text: new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(date),
    datetime: dateValue,
  };
}

function decorateMetadata(row) {
  const {
    authorText,
    authorElements,
    publishDateText,
    publishDateElement,
  } = getMetadataText(row);
  if (!authorText && !publishDateText) return null;

  let author;
  let publishDate;
  if (authorText) {
    author = div({ class: 'text-base font-semibold text-blue-80' });
    if (authorElements.length) author.append(...authorElements);
    else author.append(span(authorText));
  }

  if (publishDateText) {
    const formattedDate = formatPublicationDate(publishDateText);
    publishDate = time({
      class: 'text-base text-blue-80',
      ...(formattedDate.datetime ? { datetime: formattedDate.datetime } : {}),
    }, formattedDate.text);
    if (publishDateElement) moveInstrumentation(publishDateElement, publishDate);
  }

  return { author, publishDate };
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
    class: 'flex h-auto w-full max-w-5xl flex-col items-center gap-5 px-6 text-center',
  });
  const hero = div({
    class: 'flex w-full flex-col items-center bg-transparent py-8 md:py-12',
  });

  const metadata = decorateMetadata(metadataRow);
  if (metadata?.publishDate) articleHeader.append(metadata.publishDate);

  if (contentCell) {
    const heading = contentCell.querySelector('h1, h2, h3, h4, h5, h6');
    heading.classList.add(
      'm-0',
      'text-4xl',
      'font-semibold',
      'leading-tight',
      'text-blue-80',
      'md:text-5xl',
    );
    contentCell.querySelectorAll('p').forEach((paragraph) => {
      paragraph.classList.add(
        'm-0',
        'text-lg',
        'leading-relaxed',
        'text-blue-80',
      );
    });
    moveInstrumentation(contentRow, articleHeader);
    while (contentCell.firstChild) {
      articleHeader.append(contentCell.firstChild);
    }
  }

  if (metadata?.author) articleHeader.append(metadata.author);
  hero.append(articleHeader);

  if (image) {
    const picture = createOptimizedPicture(
      image.src,
      image.alt,
      false,
      [{ width: '1200' }],
    );
    const optimizedImage = picture.querySelector('img');
    optimizedImage.classList.add('block', 'w-full', 'rounded-lg', 'object-cover');
    moveInstrumentation(image, optimizedImage);
    const figure = domEl('figure', {
      class: 'm-0 mt-12 w-full max-w-4xl overflow-hidden',
    }, picture);
    moveInstrumentation(imageRow, figure);
    hero.append(figure);
  }

  block.replaceChildren(hero);
}
