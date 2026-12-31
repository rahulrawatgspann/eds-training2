import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--link-color)]';
const ARROW = `inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-solid border-[var(--dark-color)] bg-[var(--background-color)] p-0 text-[28px] leading-none text-[var(--text-color)] disabled:cursor-not-allowed disabled:opacity-[0.35] ${FOCUS}`;

const DEFAULT_LAYOUT = 'overlay';

/* One set of class names per layout. The author's choice arrives as a block class. */
const LAYOUTS = {
  overlay: {
    carousel: 'max-w-[1000px] overflow-hidden rounded-xl border border-solid border-[#b0b0b0]',
    slide: 'flex-col',
    image: '',
    img: 'aspect-[16/9] max-h-[70vh] object-cover',
    fill: '',
    content: 'min-[600px]:absolute min-[600px]:inset-x-0 min-[600px]:bottom-0 min-[600px]:bg-gradient-to-t min-[600px]:from-black/80 min-[600px]:via-black/50 min-[600px]:to-transparent min-[600px]:px-5 min-[600px]:pb-10 min-[600px]:pt-16',
    light: true,
    controls: 'flex items-center justify-center gap-5 p-3 min-[600px]:contents',
    previous: 'min-[600px]:absolute min-[600px]:left-3 min-[600px]:top-1/2 min-[600px]:-translate-y-1/2',
    next: 'min-[600px]:absolute min-[600px]:right-3 min-[600px]:top-1/2 min-[600px]:-translate-y-1/2',
    dots: 'min-[600px]:absolute min-[600px]:bottom-3 min-[600px]:left-1/2 min-[600px]:-translate-x-1/2',
    dot: 'min-[600px]:bg-white/60',
  },
  split: {
    carousel: 'max-w-[1100px] overflow-hidden rounded-xl border border-solid border-[#b0b0b0] bg-[var(--background-color)]',
    slide: 'flex-col min-[769px]:min-h-[340px] min-[769px]:flex-row',
    image: 'min-[769px]:w-3/5 min-[769px]:shrink-0',
    img: 'aspect-[16/9] object-cover min-[769px]:aspect-auto min-[769px]:h-full',
    fill: 'min-[769px]:h-full',
    content: 'min-[769px]:min-w-0 min-[769px]:p-6 min-[769px]:pb-20',
    light: false,
    controls: 'flex items-center justify-center gap-4 p-3 min-[769px]:absolute min-[769px]:bottom-0 min-[769px]:right-0 min-[769px]:w-2/5 min-[769px]:justify-start min-[769px]:p-6',
    previous: '',
    next: '',
    dots: '',
    dot: '',
  },
  compact: {
    carousel: 'max-w-[900px] overflow-hidden rounded-xl border border-solid border-[#b0b0b0] bg-[var(--background-color)]',
    slide: 'flex-col',
    image: '',
    img: 'aspect-[2/1] object-cover',
    fill: '',
    content: 'min-[769px]:pr-56',
    light: false,
    controls: 'flex items-center justify-center gap-3 p-3 min-[769px]:absolute min-[769px]:bottom-4 min-[769px]:right-4 min-[769px]:p-0',
    previous: '',
    next: '',
    dots: '',
    dot: '',
  },
};

function getLayout(block) {
  const name = Object.keys(LAYOUTS).find((key) => block.classList.contains(`layout-${key}`));
  return LAYOUTS[name || DEFAULT_LAYOUT];
}

function optimizeSlideImages(slide) {
  slide.querySelectorAll('picture > img').forEach((img) => {
    const picture = img.closest('picture');
    const optimizedPicture = createOptimizedPicture(
      img.src,
      img.alt,
      false,
      [{ media: '(min-width: 900px)', width: '1600' }, { width: '750' }],
    );
    moveInstrumentation(img, optimizedPicture.querySelector('img'));
    picture.replaceWith(optimizedPicture);
  });
}

function createSlide(row, index, total, cfg) {
  const slide = document.createElement('li');
  slide.className = `relative box-border flex min-w-0 shrink-0 grow-0 basis-full snap-start overflow-hidden bg-[var(--background-color)] ${cfg.slide}`;
  slide.setAttribute('role', 'group');
  slide.setAttribute('aria-roledescription', 'slide');
  slide.setAttribute('aria-label', `${index + 1} of ${total}`);
  moveInstrumentation(row, slide);

  const hasImage = [...row.children].some((cell) => cell.querySelector('picture'));

  const image = document.createElement('div');
  image.className = `leading-[0] ${cfg.image}`;
  const content = document.createElement('div');
  content.className = `flex flex-1 flex-col items-start p-4 min-[600px]:p-5 ${hasImage ? cfg.content : ''}`;

  [...row.children].forEach((cell, cellIndex) => {
    const target = cell.querySelector('picture') ? image : content;
    const field = document.createElement('div');
    field.className = 'carousel-slide-field w-full';
    moveInstrumentation(cell, field);
    // cells follow the model order: image, title, description, link
    if (cellIndex === 1) field.classList.add('carousel-slide-heading');
    while (cell.firstChild) field.append(cell.firstChild);
    target.append(field);
  });

  if (hasImage) slide.append(image);

  const title = content.querySelector('.carousel-slide-heading p');
  if (title && !title.querySelector('a')) {
    const heading = document.createElement('h3');
    heading.className = 'm-0 mb-3 font-[family-name:var(--heading-font-family)] text-[length:var(--heading-font-size-m)]';
    heading.append(...title.childNodes);
    title.replaceWith(heading);
  }

  content.querySelectorAll('p').forEach((paragraph) => {
    paragraph.classList.add('m-0', 'mb-4', 'text-[length:var(--body-font-size-s)]');
  });

  // the CTA is pushed to the bottom so that it lines up across slides
  content.querySelectorAll('.carousel-slide-field').forEach((field) => {
    if (field.querySelector('a')) field.classList.add('mt-auto');
  });

  content.querySelectorAll('a').forEach((link) => {
    // replaces the global "button" class so that its styles don't apply
    link.className = `inline-flex items-center justify-center rounded-3xl border border-solid border-[var(--link-color)] px-[18px] py-2 text-base font-semibold text-[var(--link-color)] no-underline hover:bg-[var(--link-color)] hover:text-white hover:no-underline focus-visible:bg-[var(--link-color)] focus-visible:text-white ${FOCUS}`;
  });

  // text over the image: white text and a white button
  if (hasImage && cfg.light) {
    content.querySelectorAll('h3, p').forEach((el) => el.classList.add('min-[600px]:text-white'));
    content.querySelectorAll('a').forEach((link) => {
      link.classList.add('min-[600px]:border-white', 'min-[600px]:text-white', 'min-[600px]:hover:bg-white', 'min-[600px]:hover:text-[var(--link-color)]');
    });
  }

  if (content.hasChildNodes()) slide.append(content);

  optimizeSlideImages(slide);
  slide.querySelectorAll('.carousel-slide-field picture, .carousel-slide-field img').forEach((el) => {
    el.classList.add('block', 'w-full');
    if (el.tagName === 'IMG') el.classList.add(...cfg.img.split(' '));
    if (el.tagName === 'PICTURE' && cfg.fill) el.classList.add(cfg.fill);
  });
  if (cfg.fill) {
    image.classList.add(cfg.fill);
    image.querySelectorAll('.carousel-slide-field').forEach((field) => field.classList.add(cfg.fill));
  }
  return slide;
}

function scrollToSlide(viewport, slide) {
  const left = slide.getBoundingClientRect().left
    - viewport.getBoundingClientRect().left
    + viewport.scrollLeft;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  viewport.scrollTo({
    left,
    behavior: reduceMotion ? 'auto' : 'smooth',
  });
}

export default function decorate(block) {
  const cfg = getLayout(block);
  const rows = [...block.children];
  const slides = rows.map((row, index) => createSlide(row, index, rows.length, cfg));

  if (!slides.length) return;

  const carousel = document.createElement('div');
  carousel.className = `relative mx-auto box-border w-full ${cfg.carousel}`;
  carousel.setAttribute('role', 'region');
  carousel.setAttribute('aria-roledescription', 'carousel');
  carousel.setAttribute('aria-label', 'Content carousel');

  const viewport = document.createElement('div');
  viewport.className = 'no-scrollbar snap-x snap-mandatory overflow-x-auto overscroll-x-contain scroll-smooth motion-reduce:scroll-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--link-color)]';
  viewport.tabIndex = 0;
  viewport.setAttribute('aria-label', 'Carousel slides');

  const track = document.createElement('ul');
  track.className = 'm-0 flex list-none p-0';
  slides.forEach((slide) => track.append(slide));
  viewport.append(track);

  const controls = document.createElement('div');
  controls.className = cfg.controls;

  const previous = document.createElement('button');
  previous.className = `${ARROW} ${cfg.previous}`;
  previous.type = 'button';
  previous.setAttribute('aria-label', 'Previous slide');
  previous.textContent = '‹';

  const dots = document.createElement('div');
  dots.className = `flex items-center justify-center gap-2.5 ${cfg.dots}`;
  dots.setAttribute('aria-label', 'Choose a slide');

  const next = document.createElement('button');
  next.className = `${ARROW} ${cfg.next}`;
  next.type = 'button';
  next.setAttribute('aria-label', 'Next slide');
  next.textContent = '›';

  const dotButtons = slides.map((slide, index) => {
    const dot = document.createElement('button');
    dot.className = `h-2.5 w-2.5 cursor-pointer rounded-full border-0 bg-[#c5c5c5] p-0 aria-[current=true]:bg-[var(--link-color)] aria-[current=true]:[transform:scale(1.25)] ${cfg.dot} ${FOCUS}`;
    dot.type = 'button';
    dot.setAttribute('aria-label', `Go to slide ${index + 1}`);
    dot.addEventListener('click', () => scrollToSlide(viewport, slide));
    dots.append(dot);
    return dot;
  });

  let activeIndex = 0;

  const updateControls = () => {
    const viewportLeft = viewport.getBoundingClientRect().left;
    const distances = slides.map(
      (slide) => Math.abs(slide.getBoundingClientRect().left - viewportLeft),
    );
    activeIndex = distances.indexOf(Math.min(...distances));

    const atStart = viewport.scrollLeft <= 2;
    const atEnd = viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 2;
    previous.disabled = atStart;
    next.disabled = atEnd;

    // the last slides can't reach the left edge, so mark the last dot at the end
    const currentDot = atEnd && !atStart ? slides.length - 1 : activeIndex;
    dotButtons.forEach((dot, index) => {
      if (index === currentDot) {
        dot.setAttribute('aria-current', 'true');
      } else {
        dot.removeAttribute('aria-current');
      }
    });
  };

  previous.addEventListener('click', () => {
    if (activeIndex > 0) scrollToSlide(viewport, slides[activeIndex - 1]);
  });

  next.addEventListener('click', () => {
    if (activeIndex < slides.length - 1) scrollToSlide(viewport, slides[activeIndex + 1]);
  });

  viewport.addEventListener('scroll', updateControls, { passive: true });

  controls.append(previous, dots, next);
  carousel.append(viewport, controls);
  block.replaceChildren(carousel);
  // also runs once the hidden section becomes visible, and on every resize
  new ResizeObserver(updateControls).observe(viewport);
}
