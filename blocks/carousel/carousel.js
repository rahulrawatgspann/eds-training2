import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const rows = [...block.children];

  if (!rows.length) return;

  const container = document.createElement('div');
  container.className = 'relative w-full';

  // Navigation controls
  const controls = document.createElement('div');
  controls.className = 'flex justify-end gap-3 mb-5';

  const prev = document.createElement('button');
  prev.type = 'button';
  prev.className = 'carousel-prev flex items-center justify-center w-10 h-10 rounded-full border border-gray-300 bg-white text-gray-800 hover:bg-gray-900 hover:text-white transition disabled:opacity-40 disabled:cursor-not-allowed';
  prev.setAttribute('aria-label', 'Previous cards');
  prev.textContent = '←';

  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'carousel-next flex items-center justify-center w-10 h-10 rounded-full border border-gray-300 bg-white text-gray-800 hover:bg-gray-900 hover:text-white transition disabled:opacity-40 disabled:cursor-not-allowed';
  next.setAttribute('aria-label', 'Next cards');
  next.textContent = '→';

  controls.append(prev, next);

  // Slider track
  const track = document.createElement('div');
  track.className = 'carousel-track flex gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-4';
  track.style.scrollbarWidth = 'none';
  track.style.msOverflowStyle = 'none';

  rows.forEach((row) => {
    const columns = [...row.children];

    const imageColumn = columns[0];
    const titleColumn = columns[1];
    const descriptionColumn = columns[2];
    const ctaColumn = columns[3];

    const card = document.createElement('article');

    card.className = 'carousel-card flex flex-col flex-none w-[85%] sm:w-[48%] lg:w-[calc((100%-3rem)/3)] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm snap-start';

    moveInstrumentation(row, card);

    // Card image
    if (imageColumn) {
      const image = imageColumn.querySelector('picture, img');

      if (image) {
        const imageWrapper = document.createElement('div');
        imageWrapper.className = 'w-full aspect-video overflow-hidden';

        image.classList.add('w-full', 'h-full', 'object-cover');

        imageWrapper.append(image);
        card.append(imageWrapper);
      }
    }

    // Card content
    const content = document.createElement('div');
    content.className = 'flex flex-col flex-1 p-5';

    // Card title
    const title = titleColumn?.textContent.trim();

    if (title) {
      const heading = document.createElement('h3');
      heading.className = 'text-xl font-semibold text-gray-900 mb-3 leading-snug';
      heading.textContent = title;
      content.append(heading);
    }

    // Card description
    if (descriptionColumn) {
      const description = document.createElement('div');
      description.className = 'text-sm leading-relaxed text-gray-600';

      while (descriptionColumn.firstChild) {
        description.append(descriptionColumn.firstChild);
      }

      content.append(description);
    }

    // CTA link
    const ctaLink = ctaColumn?.querySelector('a');

    if (ctaLink?.getAttribute('href')) {
      const cta = ctaLink.cloneNode(true);

      cta.className = 'inline-flex items-center justify-center mt-5 px-5 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition w-fit';
      cta.setAttribute('aria-label', cta.textContent.trim() || `Learn more about ${title || 'this item'}`);

      content.append(cta);
    }

    card.append(content);
    track.append(card);
  });

  // Update navigation button states
  const updateButtons = () => {
    const maxScroll = track.scrollWidth - track.clientWidth;

    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= maxScroll - 2;
  };

  // Scroll one card at a time
  const scrollCards = (direction) => {
    const card = track.querySelector('.carousel-card');
    if (!card) return;

    const gap = 24;
    const amount = card.getBoundingClientRect().width + gap;

    track.scrollBy({
      left: direction * amount,
      behavior: 'smooth',
    });
  };

  prev.addEventListener('click', () => scrollCards(-1));
  next.addEventListener('click', () => scrollCards(1));

  track.addEventListener('scroll', updateButtons);

  container.append(controls, track);
  block.replaceChildren(container);

  window.addEventListener('resize', updateButtons);
  requestAnimationFrame(updateButtons);
}
