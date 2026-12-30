import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

const HEADING_SELECTOR = 'h1, h2, h3, h4, h5, h6';

function isIconList(list) {
  const links = [...list.querySelectorAll('a')];
  return links.length > 0 && links.every((a) => a.querySelector('img, svg') && !a.textContent.trim());
}

/**
 * Splits a content wrapper into columns, one per heading
 * @param {Element} wrapper
 * @returns {Element[]}
 */
function buildColumns(wrapper) {
  const columns = [];
  let column = null;
  [...wrapper.children].forEach((el) => {
    if (el.matches(HEADING_SELECTOR) || !column) {
      column = document.createElement('div');
      column.className = 'footer-column';
      columns.push(column);
    }
    if (el.matches(HEADING_SELECTOR)) el.classList.add('footer-heading');
    if (el.tagName === 'UL') el.classList.add('footer-links');
    column.append(el);
  });
  return columns;
}

/**
 * Decorates the bottom row: social icons, legal links and copyright
 * @param {Element} wrapper
 * @returns {Element}
 */
function buildBottom(wrapper) {
  const bottom = document.createElement('div');
  bottom.className = 'footer-bottom';
  [...wrapper.children].forEach((el) => {
    if (el.tagName === 'UL' && isIconList(el)) {
      el.classList.add('footer-social');
      el.querySelectorAll('a').forEach((a) => {
        const img = a.querySelector('img');
        if (img && img.alt && !a.getAttribute('aria-label')) a.setAttribute('aria-label', img.alt);
      });
    } else if (el.tagName === 'UL') {
      el.classList.add('footer-legal');
    } else {
      el.classList.add('footer-copyright');
    }
    bottom.append(el);
  });
  return bottom;
}

export default async function decorate(block) {
  // decorate footer DOM
  block.textContent = '';
  const footer = document.createElement('div');
  const footerMeta = getMetadata('footer');
  const footerPath = footerMeta ? new URL(footerMeta, window.location).pathname : '/footer';
  const fragment = await loadFragment(footerPath);
  block.textContent = '';
  footer.className = 'footer-inner';
  const grid = document.createElement('div');
  grid.className = 'footer-grid';
  const bottoms = [];

  const sections = fragment ? [...fragment.querySelectorAll(':scope > .section')] : [];
  sections.forEach((section) => {
    const wrapper = section.querySelector('.default-content-wrapper') || section;
    const hasHeadings = wrapper.querySelector(`:scope > :is(${HEADING_SELECTOR})`);
    const onlyImage = !wrapper.textContent.trim() && wrapper.querySelector('picture, img');
    if (onlyImage) {
      const logo = document.createElement('div');
      logo.className = 'footer-column footer-logo';
      logo.append(...wrapper.children);
      grid.append(logo);
    } else if (hasHeadings) {
      grid.append(...buildColumns(wrapper));
    } else {
      bottoms.push(buildBottom(wrapper));
    }
  });

  footer.append(grid, ...bottoms);

  // open external links in a new tab
  footer.querySelectorAll('a[href]').forEach((a) => {
    try {
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
      }
    } catch (e) {
      // ignore malformed links
    }
  });
  block.append(footer);
}
