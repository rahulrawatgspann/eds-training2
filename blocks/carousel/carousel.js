import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const rows = [...block.children];

  if (!rows.length) return;

  // Main carousel wrapper
  const carousel = document.createElement('div');
  carousel.className = 'carousel relative w-full';

  // Previous arrow
  const previousButton = document.createElement('button');
  previousButton.type = 'button';
  previousButton.className = [
    'carousel-prev',
    'absolute left-0 top-1/2 z-10 -translate-y-1/2',
    'flex h-10 w-10 items-center justify-center rounded-full',
    'bg-white shadow-md border border-gray-200',
    'text-gray-800 hover:bg-gray-100',
    'disabled:opacity-30 disabled:cursor-not-allowed',
  ].join(' ');
  previousButton.setAttribute('aria-label', 'Previous cards');
  previousButton.innerHTML = '&#10094;';

  // Next arrow
  const nextButton = document.createElement('button');
  nextButton.type = 'button';
  nextButton.className = [
    'carousel-next',
    'absolute right-0 top-1/2 z-10 -translate-y-1/2',
    'flex h-10 w-10 items-center justify-center rounded-full',
    'bg-white shadow-md border border-gray-200',
    'text-gray-800 hover:bg-gray-100',
    'disabled:opacity-30 disabled:cursor-not-allowed',
  ].join(' ');
  nextButton.setAttribute('aria-label', 'Next cards');
  nextButton.innerHTML = '&#10095;';

  // Horizontal scrolling track
  const track = document.createElement('div');
  track.className = [
    'carousel-track',
    'flex gap-6 overflow-x-auto scroll-smooth',
    'snap-x snap-mandatory',
    'px-12 pb-4',
  ].join(' ');

  // Build each carousel card
  rows.forEach((row) => {
    const columns = [...row.children];

    const card = document.createElement('article');

    // Preserve Universal Editor instrumentation
    moveInstrumentation(row, card);

    card.className = [
      'carousel-card',
      'flex flex-col flex-none',
      'w-[85%] sm:w-[48%] lg:w-[calc((100%-3rem)/3)]',
      'snap-start overflow-hidden rounded-xl',
      'border border-gray-200 bg-white shadow-sm',
    ].join(' ');

    // Field 1: Image
    const imageColumn = columns[0];
    const picture = imageColumn?.querySelector('picture');

    if (picture) {
      const media = document.createElement('div');
      media.className = 'carousel-media w-full overflow-hidden';

      picture.classList.add('block', 'w-full');

      const image = picture.querySelector('img');

      if (image) {
        image.classList.add(
          'block',
          'w-full',
          'h-52',
          'object-cover',
        );
        image.loading = 'lazy';
      }

      media.append(picture);
      card.append(media);
    }

    // Card content wrapper
    const content = document.createElement('div');
    content.className = 'carousel-content flex flex-1 flex-col p-5';

    // Field 2: Title
    const titleColumn = columns[1];
    const titleText = titleColumn?.textContent.trim();

    if (titleText) {
      const heading = document.createElement('h3');
      heading.className = 'carousel-title mb-3 text-xl font-semibold text-gray-900';
      heading.textContent = titleText;
      content.append(heading);
    }

    // Field 3: Description
    const descriptionColumn = columns[2];

    if (descriptionColumn) {
      const description = document.createElement('div');
      description.className = 'carousel-description text-sm leading-6 text-gray-600';

      // Move authored rich text content into the card
      while (descriptionColumn.firstChild) {
        description.append(descriptionColumn.firstChild);
      }

      content.append(description);
    }

    // Field 4: CTA Rich Text (text + hyperlink)
    const ctaColumn = columns[3];

    if (ctaColumn) {
      const ctaLink = ctaColumn.querySelector('a[href]');

      if (ctaLink) {
        const ctaWrapper = document.createElement('div');
        ctaWrapper.className = 'carousel-cta mt-auto pt-5';

        const link = ctaLink.cloneNode(true);

        link.className = [
          'inline-flex items-center justify-center',
          'rounded-lg px-5 py-2.5',
          'bg-blue-600 text-white text-sm font-semibold',
          'hover:bg-blue-700 transition-colors',
        ].join(' ');

        ctaWrapper.append(link);
        content.append(ctaWrapper);
      } else if (ctaColumn.textContent.trim()) {
        // Display CTA text even when no hyperlink has been authored
        const ctaText = document.createElement('span');
        ctaText.className = 'carousel-cta-text mt-auto pt-5 text-sm font-semibold text-blue-600';
        ctaText.textContent = ctaColumn.textContent.trim();
        content.append(ctaText);
      }
    }

    card.append(content);
    track.append(card);
  });

  // Assemble carousel
  carousel.append(previousButton, track, nextButton);

  // Replace authored block markup
  block.replaceChildren(carousel);

  // Calculate arrow states
  const updateButtons = () => {
    const maxScroll = track.scrollWidth - track.clientWidth;
    const currentScroll = track.scrollLeft;

    previousButton.disabled = currentScroll <= 2;
    nextButton.disabled = currentScroll >= maxScroll - 2;

    // Hide arrows if all cards fit in the available space
    const hasOverflow = maxScroll > 2;

    previousButton.classList.toggle('hidden', !hasOverflow);
    nextButton.classList.toggle('hidden', !hasOverflow);
  };

  // Scroll by approximately one card
  const getScrollAmount = () => {
    const firstCard = track.querySelector('.carousel-card');

    if (!firstCard) return track.clientWidth;

    const cardWidth = firstCard.getBoundingClientRect().width;
    const trackStyle = window.getComputedStyle(track);
    const gap = parseFloat(trackStyle.columnGap) || 0;

    return cardWidth + gap;
  };

  // Previous button
  previousButton.addEventListener('click', () => {
    track.scrollBy({
      left: -getScrollAmount(),
      behavior: 'smooth',
    });
  });

  // Next button
  nextButton.addEventListener('click', () => {
    track.scrollBy({
      left: getScrollAmount(),
      behavior: 'smooth',
    });
  });

  // Update arrows on scroll and resize
  track.addEventListener('scroll', updateButtons, { passive: true });
  window.addEventListener('resize', updateButtons);

  // Initial state
  requestAnimationFrame(updateButtons);
}
