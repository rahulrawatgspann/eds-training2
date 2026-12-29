import { getMetadata } from '../../scripts/aem.js';
import { fragmentCandidates, localizeContentLinks } from '../../scripts/scripts.js';

/**
 * Fetches the footer fragment named by the page's `footer` metadata (default /footer).
 * Local preview serves fragments under /content, DA/EDS at the site root, so the
 * /content-prefixed path is tried first and the root path is the fallback.
 * A metadata value that already starts with /content/ falls back to the same
 * path without the prefix, so it cannot 404 on DA/EDS.
 * @returns {Promise<Document|null>} parsed (inert) fragment document
 */
async function fetchFooter() {
  const footerPath = new URL(getMetadata('footer') || '/footer', window.location).pathname.replace(/(\.plain)?\.html$/, '');
  let resp = null;
  // eslint-disable-next-line no-restricted-syntax
  for (const candidate of fragmentCandidates(footerPath)) {
    // eslint-disable-next-line no-await-in-loop
    resp = await fetch(`${candidate}.plain.html`);
    if (resp.ok) break;
  }
  if (!resp?.ok) return null;
  const html = await resp.text();
  return new DOMParser().parseFromString(html, 'text/html');
}

/**
 * Makes relative image paths in the fragment root-relative, so that
 * "content/dam/x.png" or "../content/dam/x.png" loads from "/content/dam/x.png"
 * on every page, whatever folder the fragment lives in.
 * @param {Element} root fragment root
 */
function normalizeImages(root) {
  root.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src') || '';
    if (src && !/^(\/|https?:|data:|blob:)/i.test(src)) {
      img.setAttribute('src', `/${src.replace(/^(\.\.?\/)+/, '')}`);
    }
    img.loading = 'lazy';
  });
}

/**
 * Icon-only links (e.g. social profiles) get an accessible name from their image
 * and open in a new tab; every new-tab link gets a safe rel.
 * @param {Element} root footer root
 */
function decorateLinks(root) {
  root.querySelectorAll('a').forEach((a) => {
    const img = a.querySelector('img');
    const iconOnly = img && !a.textContent.trim();
    if (iconOnly) {
      if (!a.getAttribute('aria-label') && img.alt) a.setAttribute('aria-label', img.alt);
      if (!a.title && img.alt) a.title = img.alt.split(' ').pop();
      img.alt = '';
      img.setAttribute('aria-hidden', 'true');
      if (new URL(a.href, window.location).origin !== window.location.origin) a.target = '_blank';
    }
    if (a.target === '_blank') a.rel = 'noopener noreferrer';
  });
}

/**
 * Builds one column per heading: the heading plus the content that follows it
 * up to the next heading.
 * @param {Element} section fragment section holding headings and lists
 * @returns {Element[]} columns
 */
function buildLinkColumns(section) {
  const columns = [];
  let column = null;
  [...section.children].forEach((child) => {
    if (/^H[1-6]$/.test(child.tagName) || !column) {
      column = document.createElement('div');
      column.className = 'footer-column';
      columns.push(column);
    }
    if (/^H[1-6]$/.test(child.tagName)) child.classList.add('footer-heading');
    if (child.tagName === 'UL') child.classList.add('footer-links');
    column.append(child);
  });
  return columns;
}

/**
 * Builds the bottom bar: icon-only link lists become the social row, other
 * lists the legal links, remaining text the copyright line.
 * @param {Element} section fragment section
 * @returns {Element} bottom bar
 */
function buildBottom(section) {
  const bottom = document.createElement('div');
  bottom.className = 'footer-bottom';
  [...section.children].forEach((child) => {
    if (child.tagName === 'UL') {
      const links = [...child.querySelectorAll('a')];
      const iconOnly = links.length && links.every((a) => a.querySelector('img') && !a.textContent.trim());
      child.className = iconOnly ? 'footer-social' : 'footer-legal';
    } else {
      child.classList.add('footer-copyright');
    }
    bottom.append(child);
  });
  return bottom;
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const doc = await fetchFooter();
  block.textContent = '';
  if (!doc) return;

  const sections = [...doc.body.children].filter((el) => el.tagName === 'DIV');
  normalizeImages(doc.body);

  const container = document.createElement('div');
  container.className = 'footer-container';
  const grid = document.createElement('div');
  grid.className = 'footer-grid';

  sections.forEach((section, index) => {
    const isLast = index === sections.length - 1 && sections.length > 1;
    if (isLast) return;
    if (section.querySelector('h1, h2, h3, h4, h5, h6')) {
      grid.append(...buildLinkColumns(section));
    } else {
      const brand = document.createElement('div');
      brand.className = 'footer-column footer-logo';
      brand.append(...section.childNodes);
      grid.append(brand);
    }
  });

  container.append(grid);
  if (sections.length > 1) container.append(buildBottom(sections[sections.length - 1]));
  decorateLinks(container);
  block.append(container);
  localizeContentLinks(block);
}
