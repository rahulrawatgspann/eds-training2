import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

const LOGOS_PER_PAGE = 4;
const IMAGE_LINK = /\.(png|jpe?g|gif|webp|avif|svg)(\?.*)?$/i;

/**
 * Optimizes same-origin, non-SVG images only. Remote or SVG images keep
 * their authored <picture>.
 * @param {Element} root
 */
function optimizeImages(root) {
  root.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimized = createOptimizedPicture(img.src, img.alt, false, [{ width: '300' }]);
    moveInstrumentation(img, optimized.querySelector('img'));
    img.closest('picture').replaceWith(optimized);
  });
}

/**
 * Collects every logo from a cell: pictures, bare images, or links to image
 * files (how a multi-value reference can be rendered).
 * @param {Element} cell
 * @returns {Element[]}
 */
function collectLogos(cell) {
  const logos = [];
  cell.querySelectorAll('picture, img, a').forEach((el) => {
    if (el.tagName === 'PICTURE') {
      logos.push(el);
    } else if (el.tagName === 'IMG' && !el.closest('picture')) {
      logos.push(el);
    } else if (el.tagName === 'A' && IMAGE_LINK.test(el.getAttribute('href') || '') && !el.querySelector('img')) {
      const img = document.createElement('img');
      img.src = el.href;
      img.alt = el.title || '';
      img.loading = 'lazy';
      logos.push(img);
    }
  });
  return logos;
}

/**
 * Activates one logo page of a card: slides the track and updates dot state.
 * Inactive pages are inert and hidden from assistive technology.
 * @param {Element} card
 * @param {number} index
 */
function showPage(card, index) {
  const track = card.querySelector('.cards-technology-logo-track');
  if (track) track.style.transform = `translateX(${index * -100}%)`;
  card.querySelectorAll('.cards-technology-logo-page').forEach((page, i) => {
    const active = i === index;
    page.classList.toggle('active', active);
    page.setAttribute('aria-hidden', String(!active));
    page.inert = !active;
  });
  card.querySelectorAll('.cards-technology-dots button').forEach((dot, i) => {
    const active = i === index;
    dot.classList.toggle('active', active);
    if (active) dot.setAttribute('aria-current', 'true');
    else dot.removeAttribute('aria-current');
  });
}

/**
 * Builds a paged logo carousel (2 x 2 logos per page) with dot navigation.
 * @param {Element[]} logos
 * @param {string} title
 * @returns {Element}
 */
function buildLogos(logos, title) {
  const wrapper = document.createElement('div');
  wrapper.className = 'cards-technology-logos';

  const viewport = document.createElement('div');
  viewport.className = 'cards-technology-logo-viewport';
  const track = document.createElement('div');
  track.className = 'cards-technology-logo-track';

  const pages = [];
  for (let i = 0; i < logos.length; i += LOGOS_PER_PAGE) {
    const page = document.createElement('ul');
    page.className = 'cards-technology-logo-page';
    logos.slice(i, i + LOGOS_PER_PAGE).forEach((logo) => {
      const li = document.createElement('li');
      li.className = 'cards-technology-logo';
      li.append(logo);
      page.append(li);
    });
    pages.push(page);
  }
  track.append(...pages);
  viewport.append(track);
  wrapper.append(viewport);

  if (pages.length > 1) {
    const dots = document.createElement('div');
    dots.className = 'cards-technology-dots';
    dots.setAttribute('role', 'group');
    dots.setAttribute('aria-label', title ? `${title} logo pages` : 'Logo pages');
    pages.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.dataset.page = String(i);
      dot.setAttribute('aria-label', `Page ${i + 1}`);
      dots.append(dot);
    });
    wrapper.append(dots);
  }
  return wrapper;
}

/**
 * Technology cards: a heading and description, followed by a paged grid of
 * technology logos.
 * @param {Element} block
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-technology-list';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-technology-card';
    moveInstrumentation(row, li);

    const body = document.createElement('div');
    body.className = 'cards-technology-card-body';
    const logos = [];

    [...row.children].forEach((cell) => {
      const cellLogos = collectLogos(cell);
      const hasText = [...cell.querySelectorAll('h1, h2, h3, h4, h5, h6, p, li')]
        .some((el) => el.textContent.trim() && !el.querySelector('picture, img'));
      if (cellLogos.length && !hasText) {
        logos.push(...cellLogos);
      } else {
        cellLogos.forEach((logo) => {
          const holder = logo.closest('p');
          logos.push(logo);
          if (holder && !holder.textContent.trim() && !holder.querySelector('picture, img')) holder.remove();
        });
        while (cell.firstChild) body.append(cell.firstChild);
      }
    });

    const heading = body.querySelector('h1, h2, h3, h4, h5, h6');
    if (heading) heading.classList.add('cards-technology-card-title');
    li.append(body);

    if (logos.length) {
      li.append(buildLogos(logos, heading?.textContent.trim()));
      showPage(li, 0);
    }
    ul.append(li);
  });

  ul.addEventListener('click', (e) => {
    const dot = e.target.closest('.cards-technology-dots button');
    if (!dot) return;
    showPage(dot.closest('.cards-technology-card'), Number(dot.dataset.page));
  });

  optimizeImages(ul);
  block.replaceChildren(ul);
}
