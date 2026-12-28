import { getMetadata } from '../../scripts/aem.js';
import {
  div,
  span,
  time,
} from '../../scripts/dom-builder.js';

function decorateByline(main) {
  if (main.querySelector('[data-blog-page-byline]')) return;

  const author = getMetadata('author').trim();
  const publishDate = getMetadata('publishDate').trim();
  if (!author && !publishDate) return;

  const heading = main.querySelector('.title h1, h1');
  if (!heading) return;

  heading.classList.add('m-0', 'text-4xl', 'leading-tight', 'md:text-6xl');
  const byline = div({
    class: 'mt-3 mb-6 flex flex-wrap items-center gap-2 text-sm text-grey-20',
    'data-blog-page-byline': 'true',
  });

  if (author) {
    byline.append(span({ class: 'font-semibold' }, author));
  }

  if (author && publishDate) {
    byline.append(span({ 'aria-hidden': 'true' }, '·'));
  }

  if (publishDate) {
    byline.append(time({
      class: 'whitespace-nowrap',
      datetime: publishDate,
    }, publishDate));
  }

  heading.insertAdjacentElement('afterend', byline);
}

export default function decorateTemplate(doc) {
  const main = doc.querySelector('main');
  if (!main) return;

  main.classList.add('mx-auto', 'max-w-[840px]', 'px-6');

  const sections = [...main.children].filter((child) => child.classList.contains('section'));
  sections.forEach((section, index) => {
    if (index === 0) {
      section.classList.add('mt-10', 'mb-8');
      section.querySelectorAll('picture img, img').forEach((image) => {
        image.classList.add(
          'block',
          'max-h-[520px]',
          'w-full',
          'rounded-lg',
          'object-cover',
        );
      });
      return;
    }

    if (section.querySelector('.cards')) {
      section.classList.add('mt-14', 'max-w-none', 'border-t', 'border-grey-10', 'pt-8');
      return;
    }

    section.classList.add('mx-auto', 'my-8', 'max-w-[720px]');
    section.querySelectorAll('p').forEach((paragraph) => {
      paragraph.classList.add('leading-7');
    });
  });

  decorateByline(main);
}
