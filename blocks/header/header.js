import { getMetadata } from '../../scripts/aem.js';
import { fragmentCandidates, localizeContentLinks } from '../../scripts/scripts.js';

// breakpoint at which the full horizontal navigation is shown
const isDesktop = window.matchMedia('(width >= 900px)');

const SEARCH_ICON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="M21 21l-4.5-4.5"></path></svg>';

/**
 * Fetches the nav fragment named by the page's `nav` metadata (default /nav).
 * Local preview serves fragments under /content, DA/EDS at the site root, so
 * the /content-prefixed path is tried first and the root path is the fallback.
 * A metadata value that already starts with /content/ falls back to the same
 * path without the prefix, so it cannot 404 on DA/EDS.
 * @returns {Promise<Document|null>} parsed (inert) fragment document
 */
async function fetchNav() {
  const navPath = new URL(getMetadata('nav') || '/nav', window.location).pathname.replace(/(\.plain)?\.html$/, '');
  let resp = null;
  // eslint-disable-next-line no-restricted-syntax
  for (const candidate of fragmentCandidates(navPath)) {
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
    img.loading = 'eager';
  });
}

function createButton(className, label, html = '') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.setAttribute('aria-label', label);
  button.innerHTML = html;
  return button;
}

/**
 * Closes every open dropdown / accordion in the nav sections.
 * @param {Element} sections nav sections container
 * @param {Element} [except] item to keep open
 */
function closeAllDrops(sections, except = null) {
  sections.querySelectorAll('.nav-drop').forEach((item) => {
    if (item === except) return;
    item.classList.remove('is-open');
    const trigger = item.querySelector('.nav-trigger');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
  });
}

function setDropState(item, open) {
  item.classList.toggle('is-open', open);
  item.querySelector('.nav-trigger').setAttribute('aria-expanded', open ? 'true' : 'false');
}

/**
 * Opens or closes the mobile menu drawer.
 * @param {Element} nav the nav element
 * @param {boolean} [force] explicit state
 */
function toggleMenu(nav, force) {
  const open = typeof force === 'boolean' ? force : !nav.classList.contains('menu-open');
  const button = nav.querySelector('.nav-hamburger button');
  nav.classList.toggle('menu-open', open);
  button.classList.toggle('active', open);
  button.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  document.body.style.overflowY = open && !isDesktop.matches ? 'hidden' : '';
  if (!open) closeAllDrops(nav.querySelector('.nav-sections'));
}

/**
 * Builds the brand (logo) area from the first fragment section.
 * The logo image and the home link are authored as separate paragraphs (an image,
 * then a link): AEM turns a paragraph holding only a linked image into a button
 * and drops the image. The image is moved into the link here, and the link text
 * becomes its accessible name. A logo already inside the link also works.
 * @param {Element} section fragment section
 */
function buildBrand(section) {
  const brand = document.createElement('div');
  brand.className = 'nav-brand';
  const link = section.querySelector('a');
  const logo = section.querySelector('picture') || section.querySelector('img');
  if (link && logo && !link.contains(logo)) {
    const label = link.textContent.trim();
    if (label && !link.getAttribute('aria-label')) link.setAttribute('aria-label', label);
    link.removeAttribute('title');
    link.replaceChildren(logo);
  }
  if (link) {
    link.className = 'nav-brand-link';
    if (!link.getAttribute('aria-label')) {
      link.setAttribute('aria-label', link.querySelector('img')?.alt || link.textContent.trim());
    }
    brand.append(link);
  } else {
    brand.append(...section.childNodes);
  }
  return brand;
}

/**
 * Builds the navigation list. Items that have nested lists become dropdown
 * triggers; each nested list becomes one column of the dropdown panel.
 * @param {Element} section fragment section
 */
function buildSections(section) {
  const sections = document.createElement('div');
  sections.className = 'nav-sections';
  const list = section.querySelector('ul');
  if (!list) return sections;
  list.className = 'nav-list';

  [...list.children].forEach((item, index) => {
    item.classList.add('nav-item');
    const columns = [...item.children].filter((child) => child.tagName === 'UL');
    if (!columns.length) {
      item.querySelector('a')?.classList.add('nav-link');
      return;
    }

    item.classList.add('nav-drop');
    const labelEl = [...item.children].find((child) => child.tagName !== 'UL');
    const label = (labelEl ? labelEl.textContent : item.firstChild?.textContent || '').trim();
    const panelId = `nav-panel-${index}`;

    const trigger = createButton('nav-trigger nav-link', label);
    trigger.removeAttribute('aria-label');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', panelId);
    const labelSpan = document.createElement('span');
    labelSpan.className = 'nav-trigger-label';
    labelSpan.textContent = label;
    const chevron = document.createElement('span');
    chevron.className = 'nav-chevron';
    chevron.setAttribute('aria-hidden', 'true');
    chevron.textContent = '▾';
    trigger.replaceChildren(labelSpan, chevron);

    const panel = document.createElement('div');
    panel.className = 'nav-megamenu';
    panel.id = panelId;
    const inner = document.createElement('div');
    inner.className = 'nav-megamenu-content';
    columns.forEach((col) => {
      const column = document.createElement('div');
      column.className = 'nav-megamenu-column';
      col.className = 'nav-megamenu-list';
      col.querySelectorAll('a').forEach((a) => a.classList.add('nav-megamenu-link'));
      column.append(col);
      inner.append(column);
    });
    panel.append(inner);

    item.replaceChildren(trigger, panel);

    trigger.addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      closeAllDrops(sections, item);
      setDropState(item, open);
    });
    item.addEventListener('mouseleave', () => {
      if (isDesktop.matches) setDropState(item, false);
    });
  });

  sections.append(list);
  return sections;
}

/**
 * Builds the search overlay (controls are created here; copy comes from the fragment).
 * @param {Element} section fragment section with search copy and quick links
 * @param {Element} navSections nav sections (searchable links)
 */
function buildSearch(section, navSections) {
  const paragraphs = [...section.querySelectorAll(':scope > p')];
  const buttonLabel = paragraphs[0]?.textContent.trim() || 'Search';
  const placeholder = paragraphs[1]?.textContent.trim() || '';
  const heading = section.querySelector('h2, h3');
  const quickList = section.querySelector('ul');

  const openButton = createButton('nav-search-btn', buttonLabel, SEARCH_ICON);
  openButton.title = `${buttonLabel} (Ctrl+K)`;

  const overlay = document.createElement('div');
  overlay.className = 'nav-search-overlay';
  overlay.hidden = true;

  const modal = document.createElement('div');
  modal.className = 'nav-search-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', buttonLabel);

  const bar = document.createElement('div');
  bar.className = 'nav-search-bar';
  const icon = document.createElement('span');
  icon.className = 'nav-search-icon';
  icon.innerHTML = SEARCH_ICON;
  const input = document.createElement('input');
  input.type = 'search';
  input.className = 'nav-search-input';
  input.placeholder = placeholder;
  input.setAttribute('aria-label', buttonLabel);
  const close = createButton('nav-search-close', 'Close search', 'ESC');
  bar.append(icon, input, close);

  const body = document.createElement('div');
  body.className = 'nav-search-body';
  const quick = document.createElement('div');
  quick.className = 'nav-search-quick';
  if (heading) {
    heading.className = 'nav-search-heading';
    quick.append(heading);
  }
  if (quickList) {
    quickList.className = 'nav-search-quick-list';
    quick.append(quickList);
  }
  const results = document.createElement('ul');
  results.className = 'nav-search-results';
  results.hidden = true;
  body.append(quick, results);

  modal.append(bar, body);
  overlay.append(modal);

  const searchable = () => {
    const seen = new Set();
    return [...navSections.querySelectorAll('a'), ...(quickList ? quickList.querySelectorAll('a') : [])]
      .map((a) => ({ text: a.textContent.trim(), href: a.href }))
      .filter((l) => l.text && !seen.has(l.href) && seen.add(l.href));
  };

  const render = () => {
    const term = input.value.trim().toLowerCase();
    if (term.length < 2) {
      results.hidden = true;
      quick.hidden = false;
      return;
    }
    const matches = searchable().filter((l) => l.text.toLowerCase().includes(term));
    results.replaceChildren(...(matches.length ? matches.map((m) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = m.href;
      a.textContent = m.text;
      li.append(a);
      return li;
    }) : [Object.assign(document.createElement('li'), { className: 'nav-search-empty', textContent: `No results for "${input.value.trim()}"` })]));
    results.hidden = false;
    quick.hidden = true;
  };

  const setOpen = (open) => {
    overlay.hidden = !open;
    document.body.classList.toggle('nav-search-open', open);
    if (open) {
      input.value = '';
      render();
      input.focus();
    } else {
      openButton.focus();
    }
  };

  openButton.addEventListener('click', () => setOpen(true));
  close.addEventListener('click', () => setOpen(false));
  overlay.addEventListener('click', (e) => { if (e.target === overlay) setOpen(false); });
  input.addEventListener('input', render);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const first = results.hidden ? null : results.querySelector('a');
      if (first) window.location.href = first.href;
    }
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      setOpen(overlay.hidden);
    } else if (e.key === 'Escape' && !overlay.hidden) {
      setOpen(false);
    }
  });

  return { openButton, overlay };
}

/**
 * loads and decorates the header
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const fragment = await fetchNav();
  if (!fragment) return;
  normalizeImages(fragment.body);

  const parts = [...fragment.body.children].filter((el) => el.tagName === 'DIV');
  const [brandSection, sectionsSection, searchSection] = parts;

  const nav = document.createElement('nav');
  nav.id = 'nav';
  nav.setAttribute('aria-label', 'Main navigation');

  const brand = brandSection ? buildBrand(brandSection) : document.createElement('div');
  const navSections = sectionsSection ? buildSections(sectionsSection) : document.createElement('div');

  // hamburger first in DOM order (visual order is set in CSS)
  const hamburger = document.createElement('div');
  hamburger.className = 'nav-hamburger';
  const hamburgerButton = createButton('nav-hamburger-btn', 'Open navigation', '<span></span><span></span><span></span>');
  hamburgerButton.setAttribute('aria-controls', 'nav-sections');
  hamburger.append(hamburgerButton);
  navSections.id = 'nav-sections';

  const tools = document.createElement('div');
  tools.className = 'nav-tools';
  let overlay = null;
  if (searchSection) {
    const search = buildSearch(searchSection, navSections);
    tools.append(search.openButton);
    overlay = search.overlay;
  }

  // desktop: links + search form one right-aligned group (display: contents on mobile)
  const menu = document.createElement('div');
  menu.className = 'nav-menu';
  menu.append(navSections, tools);

  nav.append(brand, hamburger, menu);

  hamburgerButton.addEventListener('click', () => toggleMenu(nav));

  // close menus with Escape
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (nav.classList.contains('menu-open')) toggleMenu(nav, false);
    else closeAllDrops(navSections);
  });

  // close desktop dropdowns when clicking outside the nav
  document.addEventListener('click', (e) => {
    if (isDesktop.matches && !nav.contains(e.target)) closeAllDrops(navSections);
  });

  // reset state when crossing the desktop/mobile breakpoint
  isDesktop.addEventListener('change', () => {
    toggleMenu(nav, false);
    closeAllDrops(navSections);
    document.body.style.overflowY = '';
  });

  const navWrapper = document.createElement('div');
  navWrapper.className = 'nav-wrapper';
  navWrapper.append(nav);

  // stronger shadow once the page is scrolled
  const onScroll = () => navWrapper.classList.toggle('scrolled', window.scrollY > 0);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  block.replaceChildren(navWrapper);
  if (overlay) block.append(overlay);
  localizeContentLinks(block);
}
