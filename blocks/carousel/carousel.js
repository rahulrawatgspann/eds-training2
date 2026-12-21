export default function decorate(block) {
  const slides = [...block.children];
  if (slides.length === 0) return;

  block.classList.add(
    'carousel-track',
    'flex',
    'overflow-x-auto',
    'no-scrollbar',
    'snap-x',
    'snap-mandatory',
    'scroll-smooth',
    'focus-visible:outline-2',
    'focus-visible:outline-offset-[3px]',
    'focus-visible:outline-current',
  );
  block.setAttribute('role', 'region');
  block.setAttribute('aria-label', 'Carousel');
  block.setAttribute('tabindex', '0');

  slides.forEach((slide, index) => {
    slide.classList.add(
      'carousel-slide',
      'w-full',
      'flex-none',
      'snap-start',
      'overflow-hidden',
      'rounded-2xl',
      'border',
      'border-grey-10',
      'bg-white',
      'shadow-sm',
    );
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-label', `Slide ${index + 1} of ${slides.length}`);

    const [imageField, titleField, descriptionField] = slide.children;
    if (imageField) {
      imageField.classList.add('h-64', 'overflow-hidden', 'bg-grey-5', 'md:h-[420px]');
      const picture = imageField.querySelector('picture');
      picture?.classList.add('block', 'h-full', 'w-full');
      picture?.querySelector('img')?.classList.add('h-full', 'w-full', 'object-cover');
    }
    titleField?.classList.add('px-6', 'pt-5', 'md:px-8', 'md:pt-6');
    titleField?.querySelector('p')?.classList.add(
      'm-0',
      'text-2xl',
      'font-semibold',
      'text-grey-dark',
      'md:text-3xl',
    );
    descriptionField?.classList.add('px-6', 'pb-6', 'pt-3', 'md:px-8', 'md:pb-8');
    descriptionField?.querySelector('p')?.classList.add(
      'm-0',
      'text-base',
      'leading-relaxed',
      'text-grey-neutral',
    );
  });

  const controls = document.createElement('div');
  controls.className = 'carousel-controls mt-6 flex items-center justify-center gap-3';

  const previous = document.createElement('button');
  previous.type = 'button';
  previous.className = 'carousel-button rounded-full border border-grey-10 bg-white px-5 py-3 text-sm font-semibold text-grey-40 transition-colors hover:bg-grey-5 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-current disabled:cursor-not-allowed disabled:opacity-50';
  previous.textContent = 'Previous';
  previous.setAttribute('aria-label', 'Previous slide');

  const counter = document.createElement('span');
  counter.className = 'carousel-counter min-w-12 text-center text-sm font-medium text-grey-neutral';
  counter.setAttribute('aria-live', 'polite');

  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'carousel-button rounded-full border border-grey-10 bg-white px-5 py-3 text-sm font-semibold text-grey-40 transition-colors hover:bg-grey-5 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-current disabled:cursor-not-allowed disabled:opacity-50';
  next.textContent = 'Next';
  next.setAttribute('aria-label', 'Next slide');

  controls.append(previous, counter, next);
  block.after(controls);

  let currentIndex = 0;
  const updateControls = () => {
    counter.textContent = `${currentIndex + 1} / ${slides.length}`;
    previous.disabled = currentIndex === 0;
    next.disabled = currentIndex === slides.length - 1;
  };

  const goToSlide = (index) => {
    currentIndex = Math.max(0, Math.min(index, slides.length - 1));
    block.scrollTo({
      left: currentIndex * block.clientWidth,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    });
    updateControls();
  };

  previous.addEventListener('click', () => goToSlide(currentIndex - 1));
  next.addEventListener('click', () => goToSlide(currentIndex + 1));

  block.addEventListener('scroll', () => {
    currentIndex = Math.round(block.scrollLeft / block.clientWidth);
    updateControls();
  });

  block.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goToSlide(currentIndex - 1);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goToSlide(currentIndex + 1);
    }
  });

  updateControls();
  if (slides.length < 2) {
    previous.hidden = true;
    next.hidden = true;
    previous.classList.add('hidden');
    next.classList.add('hidden');
  }
}
