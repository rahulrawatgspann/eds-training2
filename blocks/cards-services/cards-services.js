import { moveInstrumentation } from '../../scripts/scripts.js';

// Longest trailing paragraph still treated as a short call-to-action label.
const MAX_LABEL_LENGTH = 40;

/**
 * Finds the first carousel-service block that follows this block in the same section.
 * @param {Element} block
 * @returns {Element|null}
 */
function findCarousel(block) {
  const section = block.closest('.section');
  if (!section) return null;
  const ordered = [...section.querySelectorAll('.cards-services, .carousel-service')];
  return ordered.slice(ordered.indexOf(block) + 1)
    .find((el) => el.classList.contains('carousel-service')) || null;
}

const prefersMotion = () => window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

/**
 * Selects the carousel slide matching the card index by activating the
 * carousel's own "Show slide N of M" dot, then brings the carousel into view.
 * @param {Element} carousel
 * @param {number} index
 */
function showCarouselSlide(carousel, index) {
  const dots = carousel.querySelectorAll('.carousel-service-indicator button');
  if (dots[index]) dots[index].click();
  carousel.scrollIntoView({ behavior: prefersMotion() ? 'smooth' : 'auto', block: 'start' });
}

/**
 * Marks the trailing "Learn More" paragraph of a card as its CTA label.
 * Works for both a linked label and a plain-text label; the inline content
 * is wrapped so it can be styled like the source inline label.
 * @param {Element} body card body
 * @param {boolean} interactive render a plain-text label as a button
 * @returns {HTMLButtonElement|null} the label button, when one was created
 */
function decorateCta(body, interactive) {
  const paragraphs = [...body.querySelectorAll(':scope > p')];
  if (paragraphs.length < 2) return null;
  const last = paragraphs[paragraphs.length - 1];
  const text = last.textContent.trim();
  if (!text || text.length > MAX_LABEL_LENGTH || last.querySelector('picture, img')) return null;

  const link = last.querySelector('a');
  if (link && text !== link.textContent.trim()) return null;

  last.className = 'cards-services-card-cta';
  if (link) {
    link.classList.remove('button', 'primary', 'secondary');
    link.classList.add('cards-services-card-label');
    return null;
  }

  const label = document.createElement(interactive ? 'button' : 'span');
  label.className = 'cards-services-card-label';
  if (interactive) label.type = 'button';
  while (last.firstChild) label.append(last.firstChild);
  last.append(label);
  return interactive ? label : null;
}

/**
 * Text-only service cards: heading, description and a "Learn More" label
 * per card, laid out in a responsive grid.
 * @param {Element} block
 */
export default function decorate(block) {
  const carousel = findCarousel(block);
  const ul = document.createElement('ul');
  ul.className = 'cards-services-list';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-services-card';
    moveInstrumentation(row, li);

    const body = document.createElement('div');
    body.className = 'cards-services-card-body';
    [...row.children].forEach((cell) => {
      while (cell.firstChild) body.append(cell.firstChild);
    });
    li.append(body);

    const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading) heading.classList.add('cards-services-card-title');

    const button = decorateCta(body, Boolean(carousel));
    if (button) {
      // card N selects carousel slide N (both blocks author the capabilities in the same order)
      button.dataset.slideIndex = ul.children.length;
      const title = heading ? heading.textContent.trim() : '';
      if (title) button.setAttribute('aria-label', `${button.textContent.trim()}: ${title}`);
    }

    ul.append(li);
  });
  block.replaceChildren(ul);

  if (carousel) {
    ul.addEventListener('click', (e) => {
      const button = e.target.closest('button.cards-services-card-label');
      if (!button || !ul.contains(button)) return;
      showCarouselSlide(carousel, parseInt(button.dataset.slideIndex, 10));
    });
  }
}
