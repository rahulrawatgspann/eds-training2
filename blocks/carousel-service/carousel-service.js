import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

// "20+", "7+", "$5M", "99.9%", and slash forms such as "24/7/365".
const STAT_VALUE = /^[^\d\s]{0,2}\d[\d.,]*(?:\/\d+)*\s*[+%xkKmM]*$/;

/**
 * Optimizes same-origin, non-SVG images only. Remote or SVG images keep
 * their authored <picture>.
 * @param {Element} root
 */
function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '1200' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });
}

/**
 * Groups trailing "value + label" paragraph pairs (e.g. "20+" followed by
 * "Microservices implementations delivered") into a stats row.
 * @param {Element} content
 */
function decorateStats(content) {
  const children = [...content.children];
  const stats = [];
  for (let i = 0; i < children.length; i += 1) {
    const el = children[i];
    const next = children[i + 1];
    const valueText = el.textContent.trim();
    const isValue = (el.tagName === 'P' || /^H[1-6]$/.test(el.tagName))
      && STAT_VALUE.test(valueText) && !el.querySelector('a, picture');
    if (isValue && next && next.tagName === 'P') {
      stats.push([el, next]);
      i += 1;
    }
  }
  if (!stats.length) return;

  const list = document.createElement('ul');
  list.className = 'carousel-service-stats';
  stats[0][0].before(list);
  stats.forEach(([value, label]) => {
    const li = document.createElement('li');
    li.className = 'carousel-service-stat';
    value.classList.add('carousel-service-stat-value');
    label.classList.add('carousel-service-stat-label');
    li.append(value, label);
    list.append(li);
  });
  const hr = list.previousElementSibling;
  if (hr && hr.tagName === 'HR') hr.classList.add('carousel-service-stats-divider');
}

function updateActiveSlide(block, slideIndex) {
  block.dataset.activeSlide = slideIndex;
  block.querySelectorAll('.carousel-service-slide').forEach((slide, idx) => {
    const active = idx === slideIndex;
    slide.classList.toggle('active', active);
    slide.setAttribute('aria-hidden', !active);
    slide.querySelectorAll('a, button').forEach((el) => {
      if (active) el.removeAttribute('tabindex');
      else el.setAttribute('tabindex', '-1');
    });
  });
  block.querySelectorAll('.carousel-service-indicator button').forEach((btn, idx) => {
    btn.classList.toggle('active', idx === slideIndex);
    if (idx === slideIndex) btn.setAttribute('aria-current', 'true');
    else btn.removeAttribute('aria-current');
  });
}

/**
 * Shows one slide. The source swaps the card content instantly (no slide
 * transition), so the active slide is toggled by class rather than scrolled.
 * @param {Element} block
 * @param {number} slideIndex wraps around at both ends
 */
function showSlide(block, slideIndex) {
  const count = block.querySelectorAll('.carousel-service-slide').length;
  const index = ((slideIndex % count) + count) % count;
  updateActiveSlide(block, index);
}

function bindEvents(block) {
  block.querySelector('.carousel-service-controls').addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    const current = parseInt(block.dataset.activeSlide, 10) || 0;
    if (button.classList.contains('carousel-service-prev')) {
      showSlide(block, current - 1);
    } else if (button.classList.contains('carousel-service-next')) {
      showSlide(block, current + 1);
    } else {
      const indicator = button.closest('.carousel-service-indicator');
      const indicators = [...block.querySelectorAll('.carousel-service-indicator')];
      if (indicator) showSlide(block, indicators.indexOf(indicator));
    }
  });
}

function createSlide(row, slideIndex, carouselId) {
  const slide = document.createElement('li');
  slide.className = 'carousel-service-slide';
  slide.dataset.slideIndex = slideIndex;
  slide.id = `carousel-service-${carouselId}-slide-${slideIndex}`;
  // Slides stay plain list items (no role override) so the list keeps valid semantics.

  [...row.children].forEach((cell) => {
    const hasPicture = !!cell.querySelector('picture, img');
    const hasText = !!cell.textContent.trim();
    if (!hasPicture && !hasText) return;
    if (hasPicture && !hasText) {
      cell.className = 'carousel-service-slide-image';
    } else {
      cell.className = 'carousel-service-slide-content';
      decorateStats(cell);
    }
    slide.append(cell);
  });

  const heading = slide.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading) {
    if (!heading.id) heading.id = `${slide.id}-title`;
    slide.setAttribute('aria-labelledby', heading.id);
  }
  return slide;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Chevron icon for the prev/next buttons, built with DOM APIs.
 * @param {string} d path data
 * @returns {SVGElement}
 */
function chevron(d) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', '20');
  svg.setAttribute('height', '20');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const pathEl = document.createElementNS(SVG_NS, 'path');
  pathEl.setAttribute('d', d);
  svg.append(pathEl);
  return svg;
}

let carouselId = 0;

/**
 * Service carousel: each row is one slide with a content column (heading,
 * description, capability list, stats) and an image column. Slides are
 * navigated with prev/next buttons and pill indicators shown above the card
 * (only when there is more than one slide). The "light" option is kept for
 * authoring compatibility and renders the same light controls.
 * @param {Element} block
 */
export default function decorate(block) {
  carouselId += 1;
  const rows = [...block.querySelectorAll(':scope > div')];
  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'Carousel');

  const slidesWrapper = document.createElement('ul');
  slidesWrapper.className = 'carousel-service-slides';

  rows.forEach((row, idx) => {
    const slide = createSlide(row, idx, carouselId);
    moveInstrumentation(row, slide);
    slidesWrapper.append(slide);
    row.remove();
  });

  const container = document.createElement('div');
  container.className = 'carousel-service-slides-container';
  container.append(slidesWrapper);
  block.replaceChildren(container);

  if (rows.length > 1) {
    const controls = document.createElement('div');
    controls.className = 'carousel-service-controls';

    const prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'carousel-service-prev';
    prev.setAttribute('aria-label', 'Previous slide');
    prev.append(chevron('M15 18l-6-6 6-6'));

    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'carousel-service-next';
    next.setAttribute('aria-label', 'Next slide');
    next.append(chevron('M9 18l6-6-6-6'));

    const nav = document.createElement('nav');
    nav.setAttribute('aria-label', 'Carousel slide controls');
    const indicators = document.createElement('ol');
    indicators.className = 'carousel-service-indicators';
    rows.forEach((_, idx) => {
      const li = document.createElement('li');
      li.className = 'carousel-service-indicator';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', `Show slide ${idx + 1} of ${rows.length}`);
      btn.setAttribute('aria-controls', `carousel-service-${carouselId}-slide-${idx}`);
      li.append(btn);
      indicators.append(li);
    });
    nav.append(indicators);

    controls.append(prev, nav, next);
    // controls sit above the slide card, as on the source
    block.prepend(controls);
    bindEvents(block);
  }

  updateActiveSlide(block, 0);
  optimizeImages(block);
}
