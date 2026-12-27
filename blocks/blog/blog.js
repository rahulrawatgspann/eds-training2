import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const list = document.createElement('div');
  list.className = 'blog-list grid grid-cols-1 gap-6 md:grid-cols-2';

  [...block.children].forEach((row) => {
    const columns = [...row.children];
    const post = document.createElement('article');
    moveInstrumentation(row, post);
    post.className = 'blog-post group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl';

    const title = columns[0]?.textContent.trim();
    const date = columns[1]?.textContent.trim();
    const description = columns[2];
    const linkLabel = columns[3]?.textContent.trim();
    const linkPath = columns[4]?.textContent.trim();

    if (title) {
      const heading = document.createElement('h2');
      heading.className = 'blog-post-title mb-3 text-xl font-bold leading-tight text-slate-900 md:text-2xl';
      heading.textContent = title;
      post.append(heading);
    }

    if (date) {
      const time = document.createElement('time');
      time.className = 'blog-post-date mb-4 block text-xs font-semibold uppercase tracking-wider text-blue-700';
      time.textContent = date;
      post.append(time);
    }

    if (description) {
      const summary = document.createElement('div');
      summary.className = 'blog-post-description mb-6 text-sm leading-6 text-slate-600';
      while (description.firstElementChild) summary.append(description.firstElementChild);
      if (!summary.childNodes.length) summary.textContent = description.textContent;
      post.append(summary);
    }

    if (linkLabel && linkPath) {
      const link = document.createElement('a');
      link.className = 'blog-post-link mt-auto inline-flex w-fit items-center gap-2 font-semibold text-blue-700 transition hover:text-blue-900';
      link.href = linkPath;
      link.textContent = linkLabel;
      post.append(link);
    }

    list.append(post);
  });

  block.replaceChildren(list);
}
