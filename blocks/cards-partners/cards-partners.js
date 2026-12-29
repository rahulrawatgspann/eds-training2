import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

const LOGOS_PER_PAGE = 4;

function isLogoRow(row) {
  return !!row.querySelector('picture') && !row.querySelector('h1, h2, h3, h4, h5, h6');
}

function showPage(card, index) {
  const track = card.querySelector('.cards-partners-logo-track');
  const slides = card.querySelectorAll('.cards-partners-logo-slide');
  const dots = card.querySelectorAll('.cards-partners-dots button');
  if (!track || !slides.length) return;
  const target = Math.max(0, Math.min(index, slides.length - 1));
  track.style.transform = `translateX(-${target * 100}%)`;
  slides.forEach((slide, i) => {
    const active = i === target;
    slide.setAttribute('aria-hidden', active ? 'false' : 'true');
    slide.inert = !active;
  });
  dots.forEach((dot, i) => {
    const active = i === target;
    dot.classList.toggle('active', active);
    dot.setAttribute('aria-current', active ? 'true' : 'false');
  });
}

function buildLogos(card, logos) {
  if (!logos.length) return;
  const viewport = document.createElement('div');
  viewport.className = 'cards-partners-logos';
  const track = document.createElement('div');
  track.className = 'cards-partners-logo-track';
  const pageCount = Math.ceil(logos.length / LOGOS_PER_PAGE);
  for (let p = 0; p < pageCount; p += 1) {
    const slide = document.createElement('div');
    slide.className = 'cards-partners-logo-slide';
    if (pageCount > 1) {
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', 'slide');
      slide.setAttribute('aria-label', `${p + 1} of ${pageCount}`);
    }
    const grid = document.createElement('ul');
    grid.className = 'cards-partners-logo-grid';
    logos.slice(p * LOGOS_PER_PAGE, (p + 1) * LOGOS_PER_PAGE).forEach((logo) => grid.append(logo));
    slide.append(grid);
    track.append(slide);
  }
  viewport.append(track);
  card.append(viewport);

  if (pageCount > 1) {
    const dots = document.createElement('div');
    dots.className = 'cards-partners-dots';
    for (let p = 0; p < pageCount; p += 1) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.dataset.page = String(p);
      dot.setAttribute('aria-label', `Page ${p + 1}`);
      dots.append(dot);
    }
    dots.addEventListener('click', (e) => {
      const dot = e.target.closest('button[data-page]');
      if (!dot) return;
      showPage(card, Number(dot.dataset.page));
    });
    card.append(dots);
  }
  showPage(card, 0);
}

/**
 * Partner category cards. Authored as a flat list of items:
 * a "Category" item (heading + description) followed by any number of
 * "Logo" items (image, optional link). Logos group into the preceding category
 * and page through a sliding track, 4 at a time, with dot navigation.
 */
export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-partners-list';
  const cards = [];
  let current = null;

  [...block.children].forEach((row) => {
    if (isLogoRow(row) && current) {
      const li = document.createElement('li');
      li.className = 'cards-partners-logo';
      moveInstrumentation(row, li);
      const link = row.querySelector('a[href]');
      const picture = row.querySelector('picture');
      if (link && !link.contains(picture)) {
        link.textContent = '';
        link.append(picture);
        li.append(link);
      } else {
        li.append(link || picture);
      }
      current.logos.push(li);
      return;
    }
    const card = document.createElement('li');
    card.className = 'cards-partners-card';
    moveInstrumentation(row, card);
    const body = document.createElement('div');
    body.className = 'cards-partners-card-body';
    [...row.children].forEach((cell) => {
      while (cell.firstChild) body.append(cell.firstChild);
    });
    card.append(body);
    current = { card, logos: [] };
    cards.push(current);
  });

  cards.forEach(({ card, logos }) => {
    buildLogos(card, logos);
    ul.append(card);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '300' }]);
    moveInstrumentation(img, optimizedPic.querySelector('img'));
    img.closest('picture').replaceWith(optimizedPic);
  });
  block.replaceChildren(ul);
}
