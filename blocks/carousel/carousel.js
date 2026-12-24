import { createOptimizedPicture } from '../../scripts/aem.js';
import {
  a,
  button,
  div,
  li,
  p,
  ul,
} from '../../scripts/dom-builder.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

const CTA_BASE_CLASSES = [
  'inline-flex items-center justify-center rounded-full font-semibold transition-colors',
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
  'focus-visible:outline-blue-default',
].join(' ');

const CTA_STYLES = {
  primary: 'bg-blue-default px-5 py-3 text-white hover:bg-blue-hover',
  secondary: 'border-2 border-blue-default px-5 py-3 text-blue-default hover:bg-blue-5',
  tertiary: 'px-2 py-2 text-blue-default underline-offset-4 hover:underline',
};

const SLIDE_OPTIONS = new Set([
  'carousel-slide',
  'showheading',
  'showdescription',
  'showcta',
  'primary',
  'secondary',
  'tertiary',
]);

function getRowText(row) {
  return row?.textContent.trim() || '';
}

function getBoolean(row, fallback = false) {
  const value = getRowText(row).toLowerCase();
  if (value === 'true') return true;
  if (value === 'false') return false;
  return fallback;
}

function getSlideOptions(cells) {
  const optionCell = cells.find((cell) => {
    const values = getRowText(cell).toLowerCase().split(',').map((value) => value.trim());
    return values.includes('carousel-slide')
      || values.filter((value) => SLIDE_OPTIONS.has(value)).length > 1;
  });
  const values = getRowText(optionCell).toLowerCase().split(',').map((value) => value.trim());
  return { cell: optionCell, values: new Set(values) };
}

function createIconButton(label, text, positionClass) {
  return button({
    type: 'button',
    class: `absolute ${positionClass} grid h-11 w-11 place-items-center rounded-full border border-grey-10 bg-white text-2xl text-grey-40 transition-colors hover:bg-grey-5 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-default`,
    'aria-label': label,
  }, text);
}

function decorateSlide(row, index, slideCount) {
  const cells = [...row.children];
  const { cell: optionsCell, values: options } = getSlideOptions(cells);
  const imageCell = cells.find((cell) => cell.querySelector('picture, img'));
  const showCTA = options.has('showcta');
  const ctaCell = showCTA
    ? [...cells].reverse().find((cell) => (
      cell !== imageCell && cell !== optionsCell && cell.querySelector('a')
    ))
    : null;
  const contentCell = cells.find((cell) => (
    cell !== imageCell && cell !== optionsCell && cell !== ctaCell
  ));
  const ctaLink = ctaCell?.querySelector('a');
  const ctaHref = ctaLink?.getAttribute('href');
  const ctaText = ctaLink?.textContent.trim();
  const ctaStyle = ['primary', 'secondary', 'tertiary']
    .find((style) => options.has(style)) || 'primary';
  const slide = li({
    class: 'grid flex-[0_0_100%] grid-cols-1 snap-start snap-always items-center overflow-hidden border border-grey-10 bg-white lg:grid-cols-2',
    role: 'group',
    'aria-roledescription': 'slide',
    'aria-label': `Slide ${index + 1} of ${slideCount}`,
  });
  const image = imageCell?.querySelector('picture > img') || imageCell?.querySelector('img');
  const contentClasses = image
    ? 'grid content-center gap-4 p-6 lg:p-12'
    : 'col-span-full grid content-center gap-4 p-6 lg:p-12';
  const content = div({ class: contentClasses });

  moveInstrumentation(row, slide);

  if (contentCell) {
    moveInstrumentation(contentCell, content);
    while (contentCell.firstChild) {
      content.append(contentCell.firstChild);
    }

    content.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((heading) => {
      heading.classList.add(
        'm-0',
        'text-3xl',
        'font-semibold',
        'leading-tight',
        'text-grey-dark',
      );
    });
    content.querySelectorAll('p').forEach((paragraph) => {
      paragraph.classList.add('text-base', 'leading-relaxed', 'text-grey-30');
    });
  }

  if (image) {
    const imageWrapper = div({ class: 'min-w-0 leading-none' });
    const optimizedPicture = createOptimizedPicture(
      image.src,
      image.alt,
      false,
      [{ width: '750' }],
    );
    const optimizedImage = optimizedPicture.querySelector('img');
    optimizedImage.classList.add(
      'block',
      'aspect-video',
      'h-auto',
      'w-full',
      'object-cover',
      'lg:h-[480px]',
      'lg:aspect-auto',
    );
    moveInstrumentation(image, optimizedImage);
    imageWrapper.append(optimizedPicture);
    slide.append(imageWrapper);
  }

  if (showCTA && ctaLink && ctaHref && ctaText) {
    const cta = a({
      href: ctaHref,
      class: `${CTA_BASE_CLASSES} ${CTA_STYLES[ctaStyle]}`,
    }, ctaText);
    moveInstrumentation(ctaLink, cta);
    content.append(cta);
  }

  slide.append(content);
  return slide;
}

export default function decorate(block) {
  const rows = [...block.children];
  const configurationRows = rows.filter((row) => row.children.length === 1);
  const slideRows = rows.filter((row) => row.children.length > 1);
  if (!slideRows.length) {
    block.replaceChildren();
    return;
  }

  const autoplay = getBoolean(configurationRows[0]);
  const configuredInterval = Number(getRowText(configurationRows[1]));
  const interval = Number.isFinite(configuredInterval) && configuredInterval > 0
    ? configuredInterval
    : 5000;
  const showArrows = getBoolean(configurationRows[2], true);
  const showDots = getBoolean(configurationRows[3], true);
  const slides = ul({ class: 'm-0 flex list-none p-0' });

  slideRows.forEach((row, index) => {
    slides.append(decorateSlide(row, index, slideRows.length));
  });

  const viewport = div({
    class: 'relative overflow-x-auto overscroll-x-contain snap-x snap-mandatory no-scrollbar rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-default',
    tabindex: 0,
    role: 'region',
    'aria-roledescription': 'carousel',
    'aria-label': 'Carousel',
  }, slides);
  const slideElements = [...slides.children];
  const status = p({
    class: 'sr-only',
    'aria-live': 'polite',
    'aria-atomic': 'true',
  });
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let activeIndex = 0;
  let scrollFrame;
  let autoplayTimer;
  let previousButton;
  let nextButton;
  let dots;
  let controls;

  function scrollToSlide(index) {
    const targetIndex = Math.max(0, Math.min(index, slideElements.length - 1));
    viewport.scrollTo({
      left: slideElements[targetIndex].offsetLeft,
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }

  if ((showArrows || showDots) && slideElements.length > 1) {
    controls = div({
      class: 'relative mt-4 flex min-h-11 items-center justify-center',
    });

    if (showArrows) {
      previousButton = createIconButton('Previous slide', '\u2039', 'left-0');
      nextButton = createIconButton('Next slide', '\u203a', 'right-0');
      controls.append(previousButton, nextButton);
    }

    if (showDots) {
      dots = div({ class: 'flex items-center justify-center gap-2' });
      slideElements.forEach((slide, index) => {
        const dot = button({
          type: 'button',
          class: 'h-2.5 w-2.5 rounded-full bg-grey-15 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-default',
          'aria-label': `Go to slide ${index + 1}`,
        });
        dot.addEventListener('click', () => {
          scrollToSlide(index);
        });
        dots.append(dot);
      });
      controls.append(dots);
    }
  }

  function updateActiveSlide(index) {
    activeIndex = Math.max(0, Math.min(index, slideElements.length - 1));

    if (dots) {
      [...dots.children].forEach((dot, dotIndex) => {
        if (dotIndex === activeIndex) {
          dot.classList.remove('bg-grey-15');
          dot.classList.add('bg-blue-default');
          dot.setAttribute('aria-current', 'true');
        } else {
          dot.classList.remove('bg-blue-default');
          dot.classList.add('bg-grey-15');
          dot.removeAttribute('aria-current');
        }
      });
    }

    if (previousButton) previousButton.disabled = activeIndex === 0;
    if (nextButton) nextButton.disabled = activeIndex === slideElements.length - 1;
    status.textContent = `Slide ${activeIndex + 1} of ${slideElements.length}`;
  }

  function getClosestSlideIndex() {
    let closestIndex = 0;
    let closestDistance = Number.POSITIVE_INFINITY;

    slideElements.forEach((slide, index) => {
      const distance = Math.abs(slide.offsetLeft - viewport.scrollLeft);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    return closestIndex;
  }

  function stopAutoplay() {
    if (autoplayTimer) {
      window.clearInterval(autoplayTimer);
      autoplayTimer = undefined;
    }
  }

  function startAutoplay() {
    if (!autoplay || reducedMotion || autoplayTimer || slideElements.length < 2) return;
    autoplayTimer = window.setInterval(() => {
      scrollToSlide((activeIndex + 1) % slideElements.length);
    }, interval);
  }

  if (previousButton && nextButton) {
    previousButton.addEventListener('click', () => scrollToSlide(activeIndex - 1));
    nextButton.addEventListener('click', () => scrollToSlide(activeIndex + 1));
  }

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

  block.addEventListener('mouseenter', stopAutoplay);
  block.addEventListener('mouseleave', () => {
    if (!block.contains(document.activeElement)) startAutoplay();
  });
  block.addEventListener('focusin', stopAutoplay);
  block.addEventListener('focusout', (event) => {
    if (!block.contains(event.relatedTarget) && !block.matches(':hover')) startAutoplay();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAutoplay();
    else startAutoplay();
  });

  updateActiveSlide(0);
  startAutoplay();
  block.replaceChildren(viewport, ...(controls ? [controls] : []), status);
}
