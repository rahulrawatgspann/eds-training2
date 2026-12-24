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
    slide.className = 'carousel-slide relative overflow-hidden';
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

  const autoplayToggle = document.createElement('button');
  autoplayToggle.type = 'button';
  autoplayToggle.className = 'carousel-autoplay-control';
  autoplayToggle.setAttribute('aria-pressed', 'false');

  let activeIndex = 0;
  let autoplayTimer;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let autoplayEnabled = rows.length > 1 && !reducedMotion.matches;

  const positionSlides = () => {
    const slide = track.children[0];
    if (!slide) return;
    const sidePadding = Math.max(0, (viewport.clientWidth - slide.offsetWidth) / 2);
    track.style.paddingLeft = `${sidePadding}px`;
    track.style.paddingRight = `${sidePadding}px`;
  };

  const update = (index) => {
    activeIndex = (index + rows.length) % rows.length;
    const activeSlide = track.children[activeIndex];
    if (activeSlide) {
      const target = (viewport.clientWidth / 2)
        - (activeSlide.offsetLeft + (activeSlide.offsetWidth / 2));
      track.style.transform = `translateX(${target}px)`;
    }
    [...track.children].forEach((slide, slideIndex) => {
      slide.setAttribute('aria-hidden', slideIndex === activeIndex ? 'false' : 'true');
      slide.classList.toggle('is-active', slideIndex === activeIndex);
    });
    [...dots.children].forEach((dot, dotIndex) => {
      dot.setAttribute('aria-current', dotIndex === activeIndex ? 'true' : 'false');
    });
  };

  const setAutoplayButton = () => {
    const label = autoplayEnabled ? 'Pause autoplay' : 'Play autoplay';
    autoplayToggle.textContent = autoplayEnabled ? 'Pause' : 'Play';
    autoplayToggle.setAttribute('aria-label', label);
    autoplayToggle.setAttribute('aria-pressed', autoplayEnabled ? 'true' : 'false');
  };

  const stopAutoplay = () => {
    window.clearInterval(autoplayTimer);
    autoplayTimer = undefined;
  };

  const startAutoplay = () => {
    stopAutoplay();
    if (!autoplayEnabled || document.hidden) return;
    autoplayTimer = window.setInterval(() => {
      update(activeIndex + 1);
    }, 2000);
  };

  const restartAutoplay = () => {
    if (autoplayEnabled) startAutoplay();
  };

  const navigate = (index) => {
    update(index);
    restartAutoplay();
  };

  rows.forEach((row, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel-dot';
    dot.setAttribute('aria-label', `Go to slide ${index + 1}`);
    dot.setAttribute('aria-current', index === 0 ? 'true' : 'false');
    dot.addEventListener('click', () => navigate(index));
    dots.append(dot);
  });

  previous.addEventListener('click', () => navigate(activeIndex - 1));
  next.addEventListener('click', () => navigate(activeIndex + 1));

  autoplayToggle.addEventListener('click', () => {
    autoplayEnabled = !autoplayEnabled;
    setAutoplayButton();
    if (autoplayEnabled) startAutoplay();
    else stopAutoplay();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAutoplay();
    else startAutoplay();
  });

  let pointerStart = null;
  viewport.addEventListener('pointerdown', (event) => {
    pointerStart = event.clientX;
  });
  viewport.addEventListener('pointerup', (event) => {
    if (pointerStart === null) return;
    const distance = event.clientX - pointerStart;
    if (Math.abs(distance) > 50) navigate(activeIndex + (distance < 0 ? 1 : -1));
    pointerStart = null;
  });

  block.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') navigate(activeIndex - 1);
    if (event.key === 'ArrowRight') navigate(activeIndex + 1);
  });
  block.tabIndex = 0;

  controls.prepend(previous);
  controls.append(next);
  controls.append(autoplayToggle);
  block.append(controls);
  controls.insertBefore(dots, next);
  if (rows.length < 2) autoplayToggle.hidden = true;
  setAutoplayButton();
  positionSlides();
  update(0);
  startAutoplay();

  window.addEventListener('resize', () => {
    positionSlides();
    update(activeIndex);
  });
}
