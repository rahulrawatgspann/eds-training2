import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;

  const list = document.createElement('div');
  list.className = 'article-list grid gap-6';

  rows.forEach((row) => {
    const columns = [...row.children];
    const card = document.createElement('article');
    moveInstrumentation(row, card);
    card.className = 'article-card overflow-hidden rounded-lg border border-gray-200';

    const image = columns[0]?.querySelector('picture');
    const titleColumn = columns[1];
    const title = titleColumn?.textContent.trim();
    const date = columns[2]?.textContent.trim();
    const description = columns[3];
    const link = titleColumn?.querySelector('a');

    if (image) {
      const media = document.createElement('div');
      media.className = 'article-media';
      media.append(image);
      card.append(media);
    }

    const body = document.createElement('div');
    body.className = 'article-body p-5';

    if (title) {
      const heading = document.createElement('h2');
      heading.className = 'article-title mb-2';
      heading.textContent = title;

      if (link) {
        const titleLink = link.cloneNode(true);
        titleLink.textContent = title;
        heading.replaceChildren(titleLink);
      }
      body.append(heading);
    }

    if (date) {
      const time = document.createElement('time');
      time.className = 'article-date block mb-3';
      time.textContent = date;
      body.append(time);
    }

    if (description) {
      const summary = document.createElement('div');
      summary.className = 'article-summary';
      while (description.firstElementChild) summary.append(description.firstElementChild);
      body.append(summary);
    }

    card.append(body);
    list.append(card);
  });

  block.replaceChildren(list);
}
