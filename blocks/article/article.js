import { moveInstrumentation } from '../../scripts/scripts.js';
import { createOptimizedPicture } from '../../scripts/aem.js';

export default function decorate(block) {
  const rows = [...block.children];

  if (!rows.length) return;

  const articleList = document.createElement('div');
  articleList.className = 'article-list grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6';

  rows.forEach((row) => {
    const columns = [...row.children];

    const card = document.createElement('article');
    moveInstrumentation(row, card);
    card.className = 'article-card overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm';

    // Article image
    const imageColumn = columns[0];
    const image = imageColumn?.querySelector('picture img');

    if (image) {
      const media = document.createElement('div');
      media.className = 'article-media overflow-hidden';

      const optimizedPicture = createOptimizedPicture(
        image.src,
        image.alt || 'Article image',
        false,
        [{ width: '750' }],
      );

      moveInstrumentation(image, optimizedPicture.querySelector('img'));
      media.append(optimizedPicture);
      card.append(media);
    }

    // Article content
    const body = document.createElement('div');
    body.className = 'article-body p-5';

    // Title
    const titleColumn = columns[1];
    const title = titleColumn?.textContent.trim();
    const titleLink = titleColumn?.querySelector('a');

    if (title) {
      const heading = document.createElement('h2');
      heading.className = 'article-title mb-2 text-xl font-semibold';

      if (titleLink) {
        const link = titleLink.cloneNode(true);
        link.textContent = title;
        link.className = 'hover:underline';
        heading.append(link);
      } else {
        heading.textContent = title;
      }

      body.append(heading);
    }

    // Publication date
    const date = columns[2]?.textContent.trim();

    if (date) {
      const time = document.createElement('time');
      time.className = 'article-date block mb-2 text-sm text-gray-500';
      time.textContent = date;
      body.append(time);
    }

    // Author
    const author = columns[3]?.textContent.trim();

    if (author) {
      const authorElement = document.createElement('p');
      authorElement.className = 'article-author mb-3 text-sm text-gray-600';
      authorElement.textContent = `By ${author}`;
      body.append(authorElement);
    }

    // Description
    const description = columns[4];

    if (description) {
      const summary = document.createElement('div');
      summary.className = 'article-summary mb-4 text-gray-700';

      while (description.firstElementChild) {
        summary.append(description.firstElementChild);
      }

      body.append(summary);
    }

    // Read more link
    const linkColumn = columns[5];
    const readMoreLink = linkColumn?.querySelector('a');

    if (readMoreLink) {
      const link = readMoreLink.cloneNode(true);
      link.className = 'article-read-more inline-block font-medium text-blue-600 hover:underline';
      link.textContent = link.textContent.trim() || 'Read more';
      body.append(link);
    }

    card.append(body);
    articleList.append(card);
  });

  block.replaceChildren(articleList);
}
