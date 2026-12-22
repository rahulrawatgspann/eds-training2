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
    slide.className = 'carousel-slide relative min-w-full overflow-hidden';
    slide.setAttribute('aria-label', `Slide ${index + 1} of ${rows.length}`);
    slide.setAttribute('aria-hidden', index === 0 ? 'false' : 'true');

    while (row.firstElementChild) slide.append(row.firstElementChild);
    const picture = slide.querySelector('picture');
    const media = picture?.closest('div') || picture?.closest('p');
    const content = [...slide.children].find((child) => child !== media);

    if (media) {
      media.className = 'carousel-slide-media';
    }
    if (content) {
      content.className = 'carousel-slide-content';
    }
    if (media && content) slide.append(media, content);
    track.append(slide);
  });

  viewport.append(track);
  block.replaceChildren(viewport);

  const controls = document.createElement('div');
  controls.className = 'carousel-controls';

  const previous = document.createElement('button');
  previous.type = 'button';
  previous.className = 'carousel-control carousel-control-prev';
  previous.textContent = '‹';
  previous.setAttribute('aria-label', 'Previous slide');

  const dots = document.createElement('div');
  dots.className = 'carousel-dots';

  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'carousel-control carousel-control-next';
  next.textContent = '›';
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
    dot.className = 'carousel-dot';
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
