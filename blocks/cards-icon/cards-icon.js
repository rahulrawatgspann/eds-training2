import { createOptimizedPicture, decorateIcons } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

const ARROW_ONLY = /^[\s→➔➜›»>]+$/;
const SVG_NS = 'http://www.w3.org/2000/svg';

function isLinkOnlyCell(div) {
  const links = div.querySelectorAll('a');
  return links.length === 1 && !div.querySelector('picture, h1, h2, h3, h4, h5, h6')
    && div.textContent.trim() === links[0].textContent.trim();
}

function hasInstrumentation(el) {
  return [...el.attributes].some(({ nodeName }) => nodeName.startsWith('data-aue-')
    || nodeName.startsWith('data-richtext-'));
}

/**
 * Swap a decorated project icon <img> for an inline, decorative SVG so its
 * stroke="currentColor" picks up the tile's icon colour. Keeps the <img> on any failure.
 * @param {HTMLImageElement} img
 */
async function inlineIcon(img) {
  try {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || !/\/icons\/[a-z0-9-]+\.svg$/i.test(url.pathname)) return;
    const resp = await fetch(url.href);
    if (!resp.ok) return;
    const doc = new DOMParser().parseFromString(await resp.text(), 'image/svg+xml');
    const svg = doc.documentElement;
    if (!svg || svg.namespaceURI !== SVG_NS || svg.localName !== 'svg') return;
    svg.querySelectorAll('script, foreignObject').forEach((el) => el.remove());
    [svg, ...svg.querySelectorAll('*')].forEach((el) => {
      [...el.attributes].forEach(({ name, value }) => {
        if (/^on/i.test(name) || (/href$/i.test(name) && /^\s*javascript:/i.test(value))) el.removeAttribute(name);
      });
    });
    const icon = document.importNode(svg, true);
    icon.setAttribute('aria-hidden', 'true');
    icon.setAttribute('focusable', 'false');
    icon.classList.add('cards-icon-svg');
    img.replaceWith(icon);
  } catch {
    // keep the <img> fallback
  }
}

/**
 * tile-arrow: the authored card link becomes the whole tile (icon + title + arrow).
 * @param {HTMLLIElement} li
 * @param {HTMLAnchorElement} link
 */
function buildTile(li, link) {
  const linkCell = link.closest('.cards-icon-card-link');
  const label = link.textContent.trim();
  const heading = li.querySelector('h1, h2, h3, h4, h5, h6');

  const content = document.createElement('div');
  content.className = 'cards-icon-card-content';
  li.querySelectorAll(':scope > .cards-icon-card-icon, :scope > .cards-icon-card-body')
    .forEach((el) => content.append(el));

  const arrow = document.createElement('span');
  arrow.className = 'cards-icon-card-arrow';
  arrow.setAttribute('aria-hidden', 'true');
  if (ARROW_ONLY.test(label)) {
    while (link.firstChild) arrow.append(link.firstChild);
  } else {
    arrow.textContent = '→';
    const text = document.createElement('span');
    text.className = 'cards-icon-card-label';
    while (link.firstChild) text.append(link.firstChild);
    content.append(text);
  }
  if (link.title === label) link.removeAttribute('title');
  link.classList.remove('button');
  link.classList.add('cards-icon-card-tile');
  if (ARROW_ONLY.test(label) && !link.getAttribute('aria-label')) {
    const name = (heading || content).textContent.trim();
    if (name) link.setAttribute('aria-label', name);
  }
  link.append(content, arrow);

  if (linkCell) {
    [linkCell, link.closest('p')].forEach((el) => {
      if (el && linkCell.contains(el) && hasInstrumentation(el) && !hasInstrumentation(link)) {
        moveInstrumentation(el, link);
      }
    });
    linkCell.remove();
  }
  li.append(link);
}

/**
 * Scroll-in reveal (tile-arrow): tiles fade up once when they enter the viewport.
 * Only runs with motion allowed and IntersectionObserver available; the hidden state is
 * applied after the observer exists, so content stays visible if anything fails.
 * @param {HTMLElement[]} items
 */
function revealOnScroll(items) {
  if (!items.length || !('IntersectionObserver' in window)
    || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('cards-icon-reveal-in');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1 });
  items.forEach((item) => {
    observer.observe(item);
    item.classList.add('cards-icon-reveal');
  });
}

export default async function decorate(block) {
  const isTile = block.classList.contains('tile-arrow');
  const ul = document.createElement('ul');
  ul.className = 'cards-icon-list';

  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-icon-card';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);

    let cardLink;
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) {
        div.className = 'cards-icon-card-icon';
      } else if (!div.textContent.trim() && !div.querySelector('picture')) {
        div.remove();
      } else if (isLinkOnlyCell(div) && li.querySelector('.cards-icon-card-body, h1, h2, h3, h4, h5, h6')) {
        cardLink = div.querySelector('a');
        div.className = 'cards-icon-card-link';
      } else {
        div.className = 'cards-icon-card-body';
      }
    });

    const body = li.querySelector('.cards-icon-card-body');
    if (body) {
      // a leading icon paragraph (span.icon or ":name:" text) becomes the card icon
      const first = body.querySelector(':scope > p');
      const match = first && first.textContent.trim().match(/^:([a-z0-9-]+):$/);
      const iconSpan = first && !first.textContent.trim() && first.querySelector(':scope > span.icon');
      if (match || iconSpan) {
        const iconDiv = document.createElement('div');
        iconDiv.className = 'cards-icon-card-icon';
        const span = iconSpan || document.createElement('span');
        if (match) span.className = `icon icon-${match[1]}`;
        iconDiv.append(span);
        first.remove();
        li.prepend(iconDiv);
        decorateIcons(iconDiv);
      }
      // a trailing short paragraph under the description is a highlighted note
      const paragraphs = [...body.querySelectorAll(':scope > p')];
      if (paragraphs.length > 1) {
        const last = paragraphs[paragraphs.length - 1];
        if (last.querySelector('strong') || last.textContent.trim().length < 90) last.classList.add('cards-icon-card-note');
      }
    }

    if (isTile) {
      if (!cardLink) cardLink = li.querySelector('a');
      if (cardLink) buildTile(li, cardLink);
    } else if (cardLink && body && block.classList.contains('icon-top-centred')) {
      // icon-top-centred: the card link is a text CTA under the description
      const linkCell = cardLink.closest('.cards-icon-card-link');
      const cta = document.createElement('p');
      cta.className = 'cards-icon-card-cta';
      cardLink.classList.remove('button');
      cta.append(cardLink);
      if (linkCell) {
        moveInstrumentation(linkCell, cta);
        linkCell.remove();
      }
      body.append(cta);
    }
    ul.append(li);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '120' }]);
    moveInstrumentation(img, optimizedPic.querySelector('img'));
    img.closest('picture').replaceWith(optimizedPic);
  });

  block.replaceChildren(ul);

  // icon-top-centred also inlines its icons so they take the tile's icon colour
  if (isTile || block.classList.contains('icon-top-centred')) {
    await Promise.all([...ul.querySelectorAll('.cards-icon-card-icon span.icon > img')].map(inlineIcon));
  }
  if (isTile) revealOnScroll([...ul.children]);
}
