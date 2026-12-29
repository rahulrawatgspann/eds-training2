import { createOptimizedPicture, decorateIcons } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Swap a decorated project icon <img> for an inline, decorative SVG so its
 * stroke="currentColor" picks up the card's icon colour. Keeps the <img> on any failure.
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
    icon.classList.add('cards-text-svg');
    img.replaceWith(icon);
  } catch {
    // keep the <img> fallback
  }
}

/**
 * Fades/slides cards in once when they scroll into view (source .animate-ready -> .animate-in).
 * Only enhances when motion is allowed and IntersectionObserver exists; the hidden-state class
 * is added after the observer is created so content stays visible if anything fails.
 * @param {Element[]} cards The card elements
 */
function setupReveal(cards) {
  if (!('IntersectionObserver' in window)) return;
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('cards-text-revealed');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1 });
  cards.forEach((card) => {
    card.classList.add('cards-text-reveal');
    observer.observe(card);
  });
}

export default async function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'cards-text-list';
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    li.className = 'cards-text-card';
    moveInstrumentation(row, li);
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) {
        div.className = 'cards-text-card-image';
      } else if (!div.textContent.trim() && !div.querySelector('picture')) {
        div.remove();
      } else {
        div.className = 'cards-text-card-body';
      }
    });

    const body = li.querySelector('.cards-text-card-body');
    if (body) {
      // a leading icon paragraph (span.icon or ":name:" text) becomes the card icon
      const first = body.querySelector(':scope > p');
      const match = first && first.textContent.trim().match(/^:([a-z0-9-]+):$/);
      const iconSpan = first && !first.textContent.trim() && first.querySelector(':scope > span.icon');
      if (match || iconSpan) {
        const iconDiv = document.createElement('div');
        iconDiv.className = 'cards-text-card-icon';
        const span = iconSpan || document.createElement('span');
        if (match) span.className = `icon icon-${match[1]}`;
        iconDiv.append(span);
        first.remove();
        body.prepend(iconDiv);
        decorateIcons(iconDiv);
      }
      // the paragraph right under the title (e.g. an office's company line)
      const subtitle = body.querySelector(':scope > :is(h1, h2, h3, h4, h5, h6) + p');
      if (subtitle) subtitle.classList.add('cards-text-card-subtitle');
      // a paragraph holding only a link is the card's call to action
      body.querySelectorAll('p').forEach((p) => {
        // a fully parenthesised line, e.g. "(Formerly …)", is a small note under the company
        if (/^\(.+\)$/.test(p.textContent.trim())) p.classList.add('cards-text-card-note');
        const link = p.querySelector('a');
        if (link && p.children.length === 1 && p.textContent.trim() === link.textContent.trim()) {
          p.classList.add('cards-text-card-link');
          if (link.href.startsWith('tel:')) p.classList.add('cards-text-card-phone');
        }
      });
    }
    ul.append(li);
  });

  ul.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    moveInstrumentation(img, optimizedPic.querySelector('img'));
    img.closest('picture').replaceWith(optimizedPic);
  });
  block.replaceChildren(ul);

  await Promise.all([...ul.querySelectorAll('.cards-text-card-icon span.icon > img')].map(inlineIcon));

  // source reveals only the industry (locations) cards, not the agentic AI (accent-border) cards
  if (block.classList.contains('locations')) setupReveal([...ul.children]);
}
