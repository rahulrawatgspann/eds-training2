import { createOptimizedPicture } from '../../scripts/aem.js';
import { div } from '../../scripts/dom-builder.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

function createIconButton(label, text) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'carousel-control';
  button.setAttribute('aria-label', label);
  button.textContent = text;
  return button;
}

export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;

  const viewport = div({ class: 'carousel-viewport' });
  viewport.tabIndex = 0;
  viewport.setAttribute('role', 'region');
  viewport.setAttribute('aria-roledescription', 'carousel');
  viewport.setAttribute('aria-label', 'Carousel');

  const slides = document.createElement('ul');
  slides.className = 'carousel-slides';

  rows.forEach((row, index) => {
    const slide = document.createElement('li');
    slide.className = 'carousel-slide';
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `${index + 1} of ${rows.length}`);
    moveInstrumentation(row, slide);

    while (row.firstElementChild) slide.append(row.firstElementChild);

    [...slide.children].forEach((child) => {
      if (child.children.length === 1 && child.querySelector('picture')) {
        child.className = 'carousel-slide-image';
      } else {
        child.className = 'carousel-slide-content';
      }
    });

    slide.querySelectorAll('picture > img').forEach((img) => {
      const optimizedPicture = createOptimizedPicture(
        img.src,
        img.alt,
        false,
        [{ width: '750' }],
      );
      moveInstrumentation(img, optimizedPicture.querySelector('img'));
      img.closest('picture').replaceWith(optimizedPicture);
    });

    slides.append(slide);
  });

  viewport.append(slides);

  const controls = document.createElement('div');
  controls.className = 'carousel-controls';

  const previousButton = createIconButton('Previous slide', '\u2039');
  const nextButton = createIconButton('Next slide', '\u203a');
  const dots = document.createElement('div');
  dots.className = 'carousel-dots';

  const slideElements = [...slides.children];
  slideElements.forEach((slide, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel-dot';
    dot.setAttribute('aria-label', `Go to slide ${index + 1}`);
    dot.addEventListener('click', () => {
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth';
      viewport.scrollTo({ left: slide.offsetLeft, behavior });
    });
    dots.append(dot);
  });

  const status = document.createElement('p');
  status.className = 'carousel-status';
  status.setAttribute('aria-live', 'polite');
  status.setAttribute('aria-atomic', 'true');

  let activeIndex = 0;
  let scrollFrame;

  function updateActiveSlide(index) {
    activeIndex = Math.max(0, Math.min(index, slideElements.length - 1));

    [...dots.children].forEach((dot, dotIndex) => {
      if (dotIndex === activeIndex) {
        dot.setAttribute('aria-current', 'true');
      } else {
        dot.removeAttribute('aria-current');
      }
    });

    previousButton.disabled = activeIndex === 0;
    nextButton.disabled = activeIndex === slideElements.length - 1;
    status.textContent = `Slide ${activeIndex + 1} of ${slideElements.length}`;
  }

  function getClosestSlideIndex() {
    const viewportLeft = viewport.scrollLeft;
    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    slideElements.forEach((slide, index) => {
      const distance = Math.abs(slide.offsetLeft - viewportLeft);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    return closestIndex;
  }

  function scrollToSlide(index) {
    const targetIndex = Math.max(0, Math.min(index, slideElements.length - 1));
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth';
    viewport.scrollTo({ left: slideElements[targetIndex].offsetLeft, behavior });
  }

  previousButton.addEventListener('click', () => scrollToSlide(activeIndex - 1));
  nextButton.addEventListener('click', () => scrollToSlide(activeIndex + 1));

  viewport.addEventListener('scroll', () => {
    if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
    scrollFrame = window.requestAnimationFrame(() => {
      updateActiveSlide(getClosestSlideIndex());
    });
  });

  viewport.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      scrollToSlide(activeIndex - 1);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      scrollToSlide(activeIndex + 1);
    }
  });

  controls.append(previousButton, dots, nextButton);
  block.replaceChildren(viewport, controls, status);
  updateActiveSlide(0);
}
