import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const rows = [...block.children];

  if (!rows.length) return;

  const list = document.createElement('div');
  list.className = 'article-list grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6';

  rows.forEach((row) => {
    const columns = [...row.children];

    const card = document.createElement('article');
    moveInstrumentation(row, card);
    card.className = 'article-card overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm';

    // Image
    const image = columns[0]?.querySelector('picture');

    if (image) {
      const media = document.createElement('div');
      media.className = 'article-media overflow-hidden';
      media.append(image);
      card.append(media);
    }

    // Article body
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
      time.className = 'article-date block mb-3 text-sm text-gray-500';
      time.textContent = date;
      body.append(time);
    }

    // Article details: author, description and read-more link
    const details = columns[3];

    if (details) {
      const content = document.createElement('div');
      content.className = 'article-details text-gray-700';

      while (details.firstElementChild) {
        content.append(details.firstElementChild);
      }

      body.append(content);
    }

    card.append(body);
    list.append(card);
  });

  block.replaceChildren(list);
}
