import { createOptimizedPicture, decorateIcons } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

const HEADING = 'h1, h2, h3, h4, h5, h6';
const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Swap a decorated project icon <img> for an inline, decorative SVG so its
 * stroke="currentColor" picks up the block's icon colour. Keeps the <img> on any failure.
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
    icon.classList.add('columns-media-icon-svg');
    img.replaceWith(icon);
  } catch {
    // keep the <img> fallback
  }
}

/**
 * Flat ":icon:" paragraph + heading + text runs become focus items
 * (icon tile beside its title and text), grouped in one focus list.
 * @param {HTMLElement} col
 */
function groupFocusItems(col) {
  const icons = [...col.children].filter((el) => el.matches('p.columns-media-icon'));
  if (!icons.length) return;
  const list = document.createElement('div');
  list.className = 'columns-media-focus-list';
  icons[0].before(list);
  icons.forEach((icon) => {
    const item = document.createElement('div');
    item.className = 'columns-media-focus-item';
    const body = document.createElement('div');
    body.className = 'columns-media-focus-body';
    let next = icon.nextElementSibling;
    while (next && !next.matches('p.columns-media-icon') && next !== list) {
      const current = next;
      next = next.nextElementSibling;
      body.append(current);
    }
    item.append(icon, body);
    list.append(item);
  });
  // paragraphs between the heading and the focus list are the intro copy
  const heading = col.querySelector(HEADING);
  let prev = list.previousElementSibling;
  const intro = [];
  while (prev && prev !== heading) {
    if (prev.tagName === 'P' && !prev.classList.contains('columns-media-eyebrow')) intro.unshift(prev);
    prev = prev.previousElementSibling;
  }
  intro.forEach((p, i) => p.classList.add('columns-media-intro', ...(i ? [] : ['columns-media-lead'])));
}

function decorateTextColumn(col) {
  col.classList.add('columns-media-text-col');
  const heading = col.querySelector(HEADING);
  if (heading) {
    // short paragraphs ahead of the first heading are the eyebrow
    let prev = heading.previousElementSibling;
    while (prev) {
      if (prev.tagName === 'P') prev.classList.add('columns-media-eyebrow');
      prev = prev.previousElementSibling;
    }
  }
  // ":name:" text paragraphs (or a lone span.icon) render as project icons
  col.querySelectorAll('p').forEach((p) => {
    const match = p.textContent.trim().match(/^:([a-z0-9-]+):$/);
    const iconSpan = !p.textContent.trim() && p.querySelector(':scope > span.icon');
    if (!match && !iconSpan) return;
    if (match) {
      const span = document.createElement('span');
      span.className = `icon icon-${match[1]}`;
      p.replaceChildren(span);
    }
    p.classList.add('columns-media-icon');
  });
  decorateIcons(col);
  groupFocusItems(col);
  // paragraphs holding only links are button groups
  col.querySelectorAll('p').forEach((p) => {
    const links = [...p.querySelectorAll('a')];
    if (links.length && p.textContent.trim() === links.map((a) => a.textContent.trim()).join('')) {
      p.classList.add('columns-media-actions');
    }
  });
  // list items led by an icon become icon items
  col.querySelectorAll('li').forEach((li) => {
    const first = li.firstElementChild;
    if (first && (first.matches('picture, img, .icon') || first.querySelector(':scope > .icon'))) {
      li.classList.add('columns-media-icon-item');
      li.closest('ul, ol')?.classList.add('columns-media-icon-list');
    }
  });
}

export default async function decorate(block) {
  const firstRow = block.firstElementChild;
  if (!firstRow) return;
  const cols = [...firstRow.children];
  block.classList.add(`columns-media-${cols.length}-cols`);

  [...block.children].forEach((row) => {
    row.classList.add('columns-media-row');
    [...row.children].forEach((col) => {
      const pic = col.querySelector('picture');
      const onlyMedia = pic && col.children.length === 1 && col.textContent.trim() === '';
      if (onlyMedia) col.classList.add('columns-media-img-col');
      else if (col.textContent.trim()) decorateTextColumn(col);
    });
  });

  block.querySelectorAll('picture > img').forEach((img) => {
    const url = new URL(img.src, window.location.href);
    if (url.origin !== window.location.origin || /\.svg$/i.test(url.pathname)) return;
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '1200' }]);
    moveInstrumentation(img, optimizedPic.querySelector('img'));
    img.closest('picture').replaceWith(optimizedPic);
  });

  await Promise.all([...block.querySelectorAll('.columns-media-icon span.icon > img')].map(inlineIcon));
}
