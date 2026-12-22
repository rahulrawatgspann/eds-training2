export default function decorate(block) {
  const slides = [...block.children];
  if (!slides.length) return;

  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'carousel');
  block.setAttribute('aria-label', 'Carousel');

  slides.forEach((slide, index) => {
    slide.classList.add('overflow-hidden', 'rounded-2xl', 'bg-grey-5');
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `${index + 1} of ${slides.length}`);
    slide.hidden = index !== 0;

    [...slide.children].forEach((cell) => {
      if (cell.querySelector('picture') && !cell.textContent.trim()) {
        cell.querySelectorAll('img').forEach((image) => {
          image.classList.add('block', 'h-64', 'w-full', 'object-cover', 'min-[900px]:h-96');
        });
      } else {
        cell.classList.add('p-6', 'min-[900px]:p-10');
      }
    });
  });

  if (slides.length < 2) return;

  const controls = document.createElement('div');
  controls.classList.add('mt-4', 'flex', 'items-center', 'justify-center', 'gap-4');
  const previous = document.createElement('button');
  const next = document.createElement('button');
  const status = document.createElement('span');

  [previous, next].forEach((button) => {
    button.type = 'button';
    button.classList.add(
      'rounded-full',
      'border',
      'border-solid',
      'border-grey-dark',
      'px-5',
      'py-2',
      'font-semibold',
      'text-grey-dark',
      'hover:bg-grey-dark',
      'hover:text-white',
      'focus-visible:outline',
      'focus-visible:outline-2',
      'focus-visible:outline-offset-2',
    );
  });
  previous.textContent = 'Previous';
  previous.setAttribute('aria-label', 'Previous slide');
  next.textContent = 'Next';
  next.setAttribute('aria-label', 'Next slide');
  status.setAttribute('aria-live', 'polite');
  status.setAttribute('aria-atomic', 'true');

  let current = 0;
  const showSlide = (index) => {
    slides[current].hidden = true;
    current = (index + slides.length) % slides.length;
    slides[current].hidden = false;
    status.textContent = `Slide ${current + 1} of ${slides.length}`;
  };
  status.textContent = `Slide 1 of ${slides.length}`;
  previous.addEventListener('click', () => showSlide(current - 1));
  next.addEventListener('click', () => showSlide(current + 1));
  controls.append(previous, status, next);
  block.append(controls);
}
