import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const list = document.createElement('div');
  list.className = 'blog-list grid grid-cols-1 gap-6 lg:grid-cols-12';

  [...block.children].forEach((row, index) => {
    const columns = [...row.children];
    const post = document.createElement('article');
    moveInstrumentation(row, post);
    post.className = index === 0
      ? 'blog-post blog-post-featured group flex flex-col lg:col-span-7'
      : 'blog-post blog-post-secondary group flex flex-col lg:col-span-5';

    const title = columns[0]?.textContent.trim();
    const date = columns[1]?.textContent.trim();
    const description = columns[2];
    const linkLabel = columns[3]?.textContent.trim();
    const linkPath = columns[4]?.textContent.trim();

    if (title) {
      const heading = document.createElement('h2');
      heading.className = 'blog-post-title mb-3 font-bold leading-tight';
      heading.textContent = title;
      post.append(heading);
    }

    if (date) {
      const time = document.createElement('time');
      time.className = 'blog-post-date mb-5 block text-xs font-semibold uppercase tracking-[0.18em]';
      time.textContent = date;
      post.append(time);
    }

    if (description) {
      const summary = document.createElement('div');
      summary.className = 'blog-post-description mb-6 leading-7';
      while (description.firstElementChild) summary.append(description.firstElementChild);
      if (!summary.childNodes.length) summary.textContent = description.textContent;
      post.append(summary);
    }

    if (linkLabel && linkPath) {
      const link = document.createElement('a');
      link.className = 'blog-post-link mt-auto inline-flex w-fit items-center gap-2 font-semibold';
      link.href = linkPath;
      link.textContent = linkLabel;
      post.append(link);
    }

    list.append(post);
  });

  block.replaceChildren(list);
}
