import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;

  const viewport = document.createElement('div');
  viewport.className = 'carousel-viewport relative overflow-hidden';

  const track = document.createElement('div');
  track.className = 'carousel-track flex';
  track.setAttribute('aria-live', 'polite');

  rows.forEach((row, index) => {
    const slide = document.createElement('article');
    moveInstrumentation(row, slide);
    slide.className = 'carousel-slide min-w-full';
    slide.setAttribute('aria-label', `Slide ${index + 1} of ${rows.length}`);
    slide.setAttribute('aria-hidden', index === 0 ? 'false' : 'true');

    while (row.firstElementChild) slide.append(row.firstElementChild);
    [...slide.children].forEach((child) => {
      child.classList.add('carousel-slide-content');
    });
    track.append(slide);
  });

  viewport.append(track);
  block.replaceChildren(viewport);

  const controls = document.createElement('div');
  controls.className = 'carousel-controls flex items-center justify-between gap-4 mt-4';

  const previous = document.createElement('button');
  previous.type = 'button';
  previous.className = 'carousel-control rounded-full border border-gray-300 px-4 py-2';
  previous.textContent = 'Previous';
  previous.setAttribute('aria-label', 'Previous slide');

  const dots = document.createElement('div');
  dots.className = 'carousel-dots flex items-center gap-2';

  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'carousel-control rounded-full border border-gray-300 px-4 py-2';
  next.textContent = 'Next';
  next.setAttribute('aria-label', 'Next slide');

  let activeIndex = 0;

  const update = (index) => {
    activeIndex = (index + rows.length) % rows.length;
    track.style.transform = `translateX(-${activeIndex * 100}%)`;
    [...track.children].forEach((slide, slideIndex) => {
      slide.setAttribute('aria-hidden', slideIndex === activeIndex ? 'false' : 'true');
    });
    [...dots.children].forEach((dot, dotIndex) => {
      dot.setAttribute('aria-current', dotIndex === activeIndex ? 'true' : 'false');
    });
  };

  rows.forEach((row, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel-dot h-3 w-3 rounded-full border-0 bg-gray-300';
    dot.setAttribute('aria-label', `Go to slide ${index + 1}`);
    dot.setAttribute('aria-current', index === 0 ? 'true' : 'false');
    dot.addEventListener('click', () => update(index));
    dots.append(dot);
  });

  previous.addEventListener('click', () => update(activeIndex - 1));
  next.addEventListener('click', () => update(activeIndex + 1));

  let pointerStart = null;
  viewport.addEventListener('pointerdown', (event) => {
    pointerStart = event.clientX;
  });
  viewport.addEventListener('pointerup', (event) => {
    if (pointerStart === null) return;
    const distance = event.clientX - pointerStart;
    if (Math.abs(distance) > 50) update(activeIndex + (distance < 0 ? 1 : -1));
    pointerStart = null;
  });

  block.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') update(activeIndex - 1);
    if (event.key === 'ArrowRight') update(activeIndex + 1);
  });
  block.tabIndex = 0;

  controls.prepend(previous);
  controls.append(next);
  block.append(controls);
  controls.insertBefore(dots, next);
  update(0);
}
