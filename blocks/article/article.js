import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;

  const list = document.createElement('div');
  list.className = 'article-list grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3';

  rows.forEach((row) => {
    const columns = [...row.children];
    const card = document.createElement('article');
    moveInstrumentation(row, card);
    card.className = 'article-card overflow-hidden rounded-xl bg-white shadow-lg';

    const image = columns[0]?.querySelector('picture');
    const titleColumn = columns[1];
    const title = titleColumn?.textContent.trim();
    const date = columns[2]?.textContent.trim();
    const description = columns[3];
    const linkLabel = columns[4]?.textContent.trim();
    const linkPath = columns[5]?.textContent.trim();

    if (image) {
      const media = document.createElement('div');
      media.className = 'article-media aspect-video overflow-hidden';
      media.append(image);
      card.append(media);
    }

    const body = document.createElement('div');
    body.className = 'article-body flex h-full flex-col p-6';

    if (title) {
      const heading = document.createElement('h2');
      heading.className = 'article-title mb-3 text-xl font-bold leading-tight text-gray-900';
      heading.textContent = title;
      body.append(heading);
    }

    if (date) {
      const time = document.createElement('time');
      time.className = 'article-date mb-4 block text-xs font-semibold uppercase tracking-wider text-blue-700';
      time.textContent = date;
      body.append(time);
    }

    if (description) {
      const summary = document.createElement('div');
      summary.className = 'article-summary mb-5 text-sm leading-6 text-gray-600';
      while (description.firstElementChild) summary.append(description.firstElementChild);
      body.append(summary);
    }

    if (linkLabel && linkPath) {
      const link = document.createElement('a');
      link.className = 'article-link mt-auto inline-flex items-center font-semibold';
      link.href = linkPath;
      link.textContent = linkLabel;
      body.append(link);
    }

    card.append(body);
    list.append(card);
  });

  block.replaceChildren(list);
}
