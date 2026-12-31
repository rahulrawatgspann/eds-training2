import { moveInstrumentation } from '../../scripts/scripts.js';

const INDEX_URL = '/index/vishal/query-index.json?limit=100';

function createElement(tag, className, text) {
  const element = document.createElement(tag);

  if (className) element.className = className;
  if (text) element.textContent = text;

  return element;
}

function getArticleDate(article) {
  let date;

  if (article.createdOn) {
    date = new Date(article.createdOn);
  }

  if ((!date || Number.isNaN(date.getTime())) && article.lastModified) {
    date = new Date(Number(article.lastModified) * 1000);
  }

  if (!date || Number.isNaN(date.getTime())) return '';

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function createCard(article) {
  const card = createElement(
    'article',
    'flex flex-col overflow-hidden rounded-xl border border-solid border-gray-200 bg-white',
  );

  if (article.image) {
    const imageWrapper = createElement(
      'div',
      'aspect-video w-full overflow-hidden bg-gray-100',
    );

    const image = createElement(
      'img',
      'h-full w-full object-cover',
    );

    image.src = article.image;
    image.alt = article.title || 'Article image';
    image.loading = 'lazy';

    imageWrapper.append(image);
    card.append(imageWrapper);
  }

  const content = createElement(
    'div',
    'flex flex-1 flex-col items-start p-5',
  );

  if (article.category) {
    content.append(
      createElement(
        'span',
        'mb-2 text-xs font-bold uppercase text-[#c43d50]',
        article.category,
      ),
    );
  }

  if (article.title) {
    content.append(
      createElement(
        'h3',
        'mb-3 text-xl font-bold leading-snug text-[#164c70]',
        article.title,
      ),
    );
  }

  if (article.description) {
    content.append(
      createElement(
        'p',
        'mb-4 line-clamp-3 leading-relaxed text-[#536774]',
        article.description,
      ),
    );
  }

  const date = getArticleDate(article);

  if (date) {
    content.append(
      createElement(
        'span',
        'mt-auto text-sm text-gray-500',
        date,
      ),
    );
  }

  if (article.path) {
    const link = createElement(
      'a',
      'mt-4 inline-block font-bold text-[#c43d50] no-underline hover:underline',
      'Read more',
    );

    link.href = article.path;
    link.setAttribute(
      'aria-label',
      `Read more about ${article.title || 'this article'}`,
    );

    content.append(link);
  }

  card.append(content);

  return card;
}

function showMessage(container, message, className) {
  const status = createElement('p', className, message);
  container.append(status);
  return status;
}

async function loadList(container) {
  const loadingMessage = showMessage(
    container,
    'Loading content...',
    'mx-auto max-w-[1200px] text-[#536774]',
  );

  try {
    const response = await fetch(INDEX_URL);

    if (!response.ok) {
      throw new Error(`Query index request failed: ${response.status}`);
    }

    const result = await response.json();
    const articles = Array.isArray(result.data) ? result.data : [];

    loadingMessage.remove();

    if (!articles.length) {
      showMessage(
        container,
        'No articles are currently available.',
        'mx-auto max-w-[1200px] text-[#536774]',
      );
      return;
    }

    const grid = createElement(
      'div',
      'mx-auto grid max-w-[1200px] grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3',
    );

    articles.forEach((article) => {
      grid.append(createCard(article));
    });

    container.append(grid);
  } catch (error) {
    loadingMessage.remove();

    // eslint-disable-next-line no-console
    console.error('Unable to load list:', error);

    showMessage(
      container,
      'Unable to load content. Please try again later.',
      'mx-auto max-w-[1200px] text-red-600',
    );
  }
}

export default async function decorate(block) {
  block.classList.add('list-wrapper');

  const rows = [...block.children];
  const [headingRow, descriptionRow] = rows;

  const container = createElement(
    'div',
    'box-border w-full px-4 py-8 md:px-6 md:py-12',
  );

  if (headingRow) {
    const heading = createElement(
      'div',
      'mx-auto mb-3 max-w-[1200px] text-[#164c70]',
    );

    if (headingRow.firstElementChild) {
      moveInstrumentation(headingRow.firstElementChild, heading);
    }

    while (headingRow.firstChild) {
      heading.append(headingRow.firstChild);
    }

    container.append(heading);
  }

  if (descriptionRow) {
    const description = createElement(
      'div',
      'mx-auto mb-8 max-w-[1200px] leading-relaxed text-[#536774]',
    );

    if (descriptionRow.firstElementChild) {
      moveInstrumentation(descriptionRow.firstElementChild, description);
    }

    while (descriptionRow.firstChild) {
      description.append(descriptionRow.firstChild);
    }

    container.append(description);
  }

  block.replaceChildren(container);

  await loadList(container);
}
