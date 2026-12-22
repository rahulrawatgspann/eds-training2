export default function decorate(block) {
  const slides = [...block.children];
  if (!slides.length) return;

  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'carousel');
  block.setAttribute('aria-label', 'Carousel');

  slides.forEach((slide, index) => {
    slide.classList.add('carousel-slide');
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `${index + 1} of ${slides.length}`);
    slide.hidden = index !== 0;

    [...slide.children].forEach((cell) => {
      if (cell.querySelector('picture') && !cell.textContent.trim()) {
        cell.classList.add('carousel-slide-image');
      } else if (cell.textContent.trim() || cell.querySelector('img, video, iframe')) {
        cell.classList.add('carousel-slide-content');
      }
    });

    if (slide.querySelector('.carousel-slide-image') && slide.querySelector('.carousel-slide-content')) {
      slide.classList.add('carousel-slide-split');
    }
  });

  if (slides.length < 2) return;

  const controls = document.createElement('div');
  controls.className = 'carousel-controls';
  const previous = document.createElement('button');
  const next = document.createElement('button');
  const indicators = document.createElement('div');
  const status = document.createElement('span');

  const makeArrow = (button, label, arrow, before) => {
    button.type = 'button';
    button.className = 'carousel-arrow';
    button.setAttribute('aria-label', `${label} slide`);
    const icon = document.createElement('span');
    icon.className = 'carousel-arrow-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = arrow;
    if (before) button.append(icon, document.createTextNode(label));
    else button.append(document.createTextNode(label), icon);
  };
  makeArrow(previous, 'Previous', '\u2190', true);
  makeArrow(next, 'Next', '\u2192', false);

  indicators.className = 'carousel-indicators';
  indicators.setAttribute('role', 'group');
  indicators.setAttribute('aria-label', 'Choose a slide');
  status.className = 'carousel-status';
  status.setAttribute('aria-live', 'polite');
  status.setAttribute('aria-atomic', 'true');

  let current = 0;
  const dots = slides.map((slide, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel-indicator';
    dot.setAttribute('aria-label', `Go to slide ${index + 1} of ${slides.length}`);
    indicators.append(dot);
    return dot;
  });

  const showSlide = (index) => {
    slides[current].hidden = true;
    dots[current].removeAttribute('aria-current');
    current = (index + slides.length) % slides.length;
    slides[current].hidden = false;
    dots[current].setAttribute('aria-current', 'true');
    status.textContent = `Slide ${current + 1} of ${slides.length}`;
  };
  dots[0].setAttribute('aria-current', 'true');
  status.textContent = `Slide 1 of ${slides.length}`;
  dots.forEach((dot, index) => dot.addEventListener('click', () => showSlide(index)));
  previous.addEventListener('click', () => showSlide(current - 1));
  next.addEventListener('click', () => showSlide(current + 1));
  const progress = document.createElement('div');
  progress.className = 'carousel-progress';
  progress.append(status, indicators);
  controls.append(previous, progress, next);
  block.append(controls);
}
