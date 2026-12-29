import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

/*
 * Capability slider. One item per slide, authored cells:
 *   [image] [text: heading, description, "Key Capabilities" heading + list] [stats]
 * Stats cell: one stat per list item or paragraph pair; the first bold/strong
 * run (or first paragraph of each pair) is the figure, the rest is its label.
 * Controls (prev arrow, dots, next arrow) render above the slides.
 */

function buildStats(cell) {
  const stats = [];
  const items = cell.querySelectorAll('li');
  if (items.length) {
    items.forEach((item) => {
      const strong = item.querySelector('strong, b');
      const link = item.querySelector('a[href]');
      const value = strong ? strong.textContent.trim() : '';
      if (strong) strong.remove();
      stats.push({ value, label: item.textContent.trim(), link });
    });
  } else {
    const paras = [...cell.querySelectorAll('p')].filter((p) => p.textContent.trim());
    const startsStat = (p) => {
      const strong = p.querySelector('strong, b');
      return strong && strong.textContent.trim() === p.textContent.trim();
    };
    const usesStrong = paras.some(startsStat);
    let current = null;
    paras.forEach((p, i) => {
      const isValue = usesStrong ? startsStat(p) : i % 2 === 0;
      if (isValue || !current) {
        current = { value: isValue ? p.textContent.trim() : '', label: isValue ? '' : p.textContent.trim() };
        stats.push(current);
      } else {
        current.label = [current.label, p.textContent.trim()].filter(Boolean).join(' ');
      }
    });
  }
  if (!stats.length) return null;
  const list = document.createElement('ul');
  list.className = 'carousel-services-stats';
  stats.forEach(({ value, label, link }) => {
    const li = document.createElement('li');
    const v = document.createElement('p');
    v.className = 'carousel-services-stat-value';
    v.textContent = value;
    const l = document.createElement('p');
    l.className = 'carousel-services-stat-label';
    l.textContent = label;
    if (link) {
      // keep the authored case-study link around the whole metric
      link.className = 'carousel-services-stat-link';
      link.replaceChildren(v, l);
      li.append(link);
    } else {
      li.append(v, l);
    }
    list.append(li);
  });
  return list;
}

function setActive(block, index) {
  const slides = [...block.querySelectorAll('.carousel-services-slide')];
  const count = slides.length;
  if (!count) return null;
  const active = ((index % count) + count) % count;
  block.dataset.activeSlide = active;
  // instant swap like the source: only the active slide is rendered, so the
  // state never depends on an in-flight scroll and rapid clicks stay exact
  slides.forEach((slide, i) => {
    const isActive = i === active;
    slide.classList.toggle('is-active', isActive);
    slide.setAttribute('aria-hidden', !isActive);
  });
  block.querySelectorAll('.carousel-services-indicator button').forEach((btn, i) => {
    if (i === active) btn.setAttribute('aria-current', 'true');
    else btn.removeAttribute('aria-current');
  });
  return slides[active];
}

function chevron(d) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '20');
  svg.setAttribute('height', '20');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', d);
  svg.append(path);
  return svg;
}

let carouselId = 0;
export default function decorate(block) {
  carouselId += 1;
  const id = `carousel-services-${carouselId}`;
  block.id = id;
  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'Carousel');

  const rows = [...block.children];
  const track = document.createElement('ul');
  track.className = 'carousel-services-slides';

  rows.forEach((row, idx) => {
    const slide = document.createElement('li');
    slide.className = 'carousel-services-slide';
    slide.id = `${id}-slide-${idx}`;
    slide.dataset.slideIndex = idx;
    moveInstrumentation(row, slide);

    const cells = [...row.children];
    const imageCell = cells.find((c) => c.querySelector('picture') && !c.querySelector('h1, h2, h3, h4, h5, h6, ul, ol'));
    const others = cells.filter((c) => c !== imageCell);
    const textCell = others[0];
    const statsCell = others[1];

    const content = document.createElement('div');
    content.className = 'carousel-services-slide-content';
    if (textCell) {
      moveInstrumentation(textCell, content);
      while (textCell.firstChild) content.append(textCell.firstChild);
    }
    if (statsCell && statsCell.textContent.trim()) {
      const stats = buildStats(statsCell);
      if (stats) content.append(stats);
    }
    slide.append(content);

    if (imageCell) {
      imageCell.className = 'carousel-services-slide-image';
      slide.append(imageCell);
    }
    const heading = content.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading && heading.id) slide.setAttribute('aria-labelledby', heading.id);
    track.append(slide);
  });

  const container = document.createElement('div');
  container.className = 'carousel-services-slides-container';
  container.append(track);
  block.replaceChildren(container);

  if (rows.length > 1) {
    const controls = document.createElement('div');
    controls.className = 'carousel-services-controls';

    const prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'carousel-services-prev';
    prev.setAttribute('aria-label', 'Previous capability');
    prev.append(chevron('M15 18l-6-6 6-6'));
    prev.addEventListener('click', () => setActive(block, Number(block.dataset.activeSlide) - 1));

    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'carousel-services-next';
    next.setAttribute('aria-label', 'Next capability');
    next.append(chevron('M9 18l6-6-6-6'));
    next.addEventListener('click', () => setActive(block, Number(block.dataset.activeSlide) + 1));

    const indicators = document.createElement('ol');
    indicators.className = 'carousel-services-indicators';
    rows.forEach((_, idx) => {
      const li = document.createElement('li');
      li.className = 'carousel-services-indicator';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-label', `Show slide ${idx + 1} of ${rows.length}`);
      btn.setAttribute('aria-controls', `${id}-slide-${idx}`);
      btn.addEventListener('click', () => setActive(block, idx));
      li.append(btn);
      indicators.append(li);
    });

    const nav = document.createElement('nav');
    nav.setAttribute('aria-label', 'Carousel slide controls');
    nav.append(indicators);
    controls.append(prev, nav, next);
    block.prepend(controls);

    container.setAttribute('aria-live', 'polite');
  }
  setActive(block, 0);

  block.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, optimizedPic.querySelector('img'));
    img.closest('picture').replaceWith(optimizedPic);
  });
}
