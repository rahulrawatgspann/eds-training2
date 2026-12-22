import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

function createButton(className, label, text) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.setAttribute('aria-label', label);
  button.textContent = text;
  return button;
}

export default function decorate(block) {
  const track = document.createElement('ul');
  track.className = 'carousel-track';

  [...block.children].forEach((row) => {
    const slide = document.createElement('li');
    slide.className = 'carousel-slide';
    moveInstrumentation(row, slide);

    const [media, content] = row.children;
    if (media) {
      media.className = 'carousel-media';
      slide.append(media);
    }
    if (content) {
      content.className = 'carousel-content';
      slide.append(content);
    }
    track.append(slide);
  });

  track.querySelectorAll('picture > img').forEach((img) => {
    const picture = createOptimizedPicture(img.src, img.alt, false, [{ width: '1600' }]);
    moveInstrumentation(img, picture.querySelector('img'));
    img.closest('picture').replaceWith(picture);
  });

  block.replaceChildren(track);
  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'carousel');

  const slides = [...track.children];
  if (slides.length < 2) return;

  let current = 0;
  const goTo = (index, behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth') => {
    const next = (index + slides.length) % slides.length;
    track.scrollTo({ left: slides[next].offsetLeft, behavior });
  };

  const nav = document.createElement('div');
  nav.className = 'carousel-nav';
  const prev = createButton('carousel-arrow', 'Previous slide', '‹');
  const nextButton = createButton('carousel-arrow', 'Next slide', '›');
  const dots = slides.map((slide, i) => {
    const dot = createButton('carousel-dot', `Show slide ${i + 1}`, '');
    dot.addEventListener('click', () => goTo(i));
    return dot;
  });
  nav.append(prev, ...dots, nextButton);
  block.append(nav);

  prev.addEventListener('click', () => goTo(current - 1));
  nextButton.addEventListener('click', () => goTo(current + 1));

  const setActive = (index) => {
    current = index;
    dots.forEach((dot, i) => dot.setAttribute('aria-current', i === index));
    slides.forEach((slide, i) => { slide.inert = i !== index; });
  };
  setActive(0);

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setActive(slides.indexOf(entry.target));
    });
  }, { root: track, threshold: 0.6 });
  slides.forEach((slide) => observer.observe(slide));

  // Universal Editor: show the slide the author selects
  block.addEventListener('aue:ui-select', (event) => {
    const slide = event.target.closest('.carousel-slide');
    if (slide) goTo(slides.indexOf(slide), 'instant');
  });
}
