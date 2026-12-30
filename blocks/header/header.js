import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

// media query match that indicates desktop width
const isDesktop = window.matchMedia('(min-width: 900px)');

const SEARCH_ICON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="7"></circle><path d="M21 21l-4.5-4.5"></path></svg>';

/**
 * Returns the top-level nav items (li) of the sections block
 * @param {Element} navSections
 * @returns {Element[]}
 */
function getTopItems(navSections) {
  if (!navSections) return [];
  // first list in the section is the top-level menu (works with editor wrappers too)
  const list = navSections.querySelector('ul');
  if (!list) return [];
  list.classList.add('nav-list');
  return [...list.querySelectorAll(':scope > li')];
}

/**
 * Expands or collapses a single dropdown item
 * @param {Element} item The li element
 * @param {Boolean} expanded
 */
function setItemExpanded(item, expanded) {
  item.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  const toggle = item.querySelector(':scope > .nav-drop-toggle');
  if (toggle) toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
}

/**
 * Collapses (or expands) all dropdown items
 * @param {Element} navSections
 * @param {Boolean} expanded
 */
function toggleAllNavSections(navSections, expanded = false) {
  getTopItems(navSections)
    .filter((item) => item.classList.contains('nav-drop'))
    .forEach((item) => setItemExpanded(item, expanded));
}

/**
 * Opens / closes the mobile menu
 * @param {Element} nav
 * @param {Element} navSections
 * @param {Boolean|null} forceExpanded
 */
function toggleMenu(nav, navSections, forceExpanded = null) {
  const expanded = forceExpanded !== null ? !forceExpanded : nav.getAttribute('aria-expanded') === 'true';
  const button = nav.querySelector('.nav-hamburger button');
  document.body.style.overflowY = (expanded || isDesktop.matches) ? '' : 'hidden';
  nav.setAttribute('aria-expanded', expanded ? 'false' : 'true');
  toggleAllNavSections(navSections, false);
  if (button) {
    button.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
    button.setAttribute('aria-expanded', expanded ? 'false' : 'true');
  }
}

/**
 * Turns the authored label of a dropdown item into a toggle button
 * @param {Element} item The li element containing a nested ul
 */
function decorateDropItem(item) {
  item.classList.add('nav-drop');
  const submenu = item.querySelector(':scope > ul');
  const label = [...item.children].find((el) => el !== submenu);
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'nav-drop-toggle';
  button.textContent = (label ? label.textContent : item.firstChild?.textContent || '').trim();
  button.setAttribute('aria-expanded', 'false');
  if (label) label.replaceWith(button);
  else item.prepend(button);

  // split the submenu into two balanced columns on desktop
  const count = submenu.querySelectorAll(':scope > li').length;
  submenu.style.setProperty('--nav-drop-rows', Math.max(1, Math.ceil(count / 2)));
  submenu.classList.add('nav-drop-panel');
  submenu.querySelectorAll(':scope > li').forEach((li) => li.classList.add('nav-drop-item'));
  submenu.querySelectorAll('a').forEach((a) => a.classList.add('nav-drop-link'));
  setItemExpanded(item, false);
}

/**
 * Collects unique links of the header and footer, used by the search panel
 * @returns {{text: string, href: string}[]}
 */
function collectSiteLinks() {
  const seen = new Set();
  return [...document.querySelectorAll('header nav a[href], footer a[href]')]
    .map((a) => ({ text: a.textContent.trim(), href: a.getAttribute('href') }))
    .filter(({ text, href }) => {
      if (!text || !href || href.startsWith('#') || seen.has(href)) return false;
      seen.add(href);
      return true;
    });
}

/**
 * Builds the search button and modal from the authored tools section
 * (placeholder paragraph, quick links heading + list, tip paragraph)
 * @param {Element} navTools
 */
function decorateSearch(navTools) {
  const wrapper = navTools.querySelector('.default-content-wrapper') || navTools;
  const paragraphs = [...wrapper.querySelectorAll(':scope > p')];
  const heading = wrapper.querySelector(':scope > h1, :scope > h2, :scope > h3, :scope > h4, :scope > h5, :scope > h6');
  const quickLinks = wrapper.querySelector(':scope > ul');
  const placeholderEl = paragraphs[0];
  const tipEl = paragraphs.length > 1 ? paragraphs[paragraphs.length - 1] : null;

  const placeholder = placeholderEl ? placeholderEl.textContent.trim() : 'Search';

  // trigger button
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'nav-search-btn';
  trigger.setAttribute('aria-label', 'Search');
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.title = 'Search (Ctrl+K)';
  trigger.innerHTML = SEARCH_ICON;

  // overlay + modal
  const overlay = document.createElement('div');
  overlay.className = 'nav-search-overlay';
  overlay.hidden = true;

  const modal = document.createElement('div');
  modal.className = 'nav-search-modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', 'Site search');

  const bar = document.createElement('div');
  bar.className = 'nav-search-bar';
  const inputId = 'nav-search-input';
  bar.innerHTML = `${SEARCH_ICON}<label class="nav-search-label" for="${inputId}">Search</label>`;
  const input = document.createElement('input');
  input.type = 'search';
  input.id = inputId;
  input.className = 'nav-search-input';
  input.placeholder = placeholder;
  input.autocomplete = 'off';
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'nav-search-close';
  close.textContent = 'ESC';
  close.setAttribute('aria-label', 'Close search');
  bar.append(input, close);

  const body = document.createElement('div');
  body.className = 'nav-search-body';

  const results = document.createElement('ul');
  results.className = 'nav-search-results';
  results.setAttribute('aria-live', 'polite');
  results.hidden = true;

  const hint = document.createElement('div');
  hint.className = 'nav-search-hint';
  if (heading) {
    heading.classList.add('nav-search-hint-heading');
    hint.append(heading);
  }
  if (quickLinks) {
    quickLinks.classList.add('nav-search-quick-links');
    quickLinks.querySelectorAll('a').forEach((a) => a.classList.add('nav-search-quick-link'));
    hint.append(quickLinks);
  }
  if (tipEl) {
    tipEl.classList.add('nav-search-tip');
    hint.append(tipEl);
  }
  body.append(results, hint);
  modal.append(bar, body);
  overlay.append(modal);

  // remove the authored placeholder text, it now lives in the input
  if (placeholderEl && placeholderEl !== tipEl) placeholderEl.remove();
  wrapper.replaceChildren(trigger);
  navTools.append(overlay);

  let lastFocus = null;

  const closeSearch = () => {
    if (overlay.hidden) return;
    overlay.hidden = true;
    document.body.classList.remove('nav-search-open');
    trigger.setAttribute('aria-expanded', 'false');
    if (lastFocus) lastFocus.focus();
  };

  const openSearch = () => {
    lastFocus = document.activeElement;
    overlay.hidden = false;
    document.body.classList.add('nav-search-open');
    trigger.setAttribute('aria-expanded', 'true');
    input.focus();
  };

  const renderResults = () => {
    const query = input.value.trim().toLowerCase();
    if (query.length < 2) {
      results.hidden = true;
      hint.hidden = false;
      results.replaceChildren();
      return;
    }
    const matches = collectSiteLinks()
      .filter(({ text }) => text.toLowerCase().includes(query))
      .slice(0, 12);
    results.replaceChildren(...(matches.length ? matches.map(({ text, href }) => {
      const li = document.createElement('li');
      li.className = 'nav-search-result';
      const a = document.createElement('a');
      a.className = 'nav-search-result-link';
      a.href = href;
      a.textContent = text;
      li.append(a);
      return li;
    }) : [(() => {
      const li = document.createElement('li');
      li.className = 'nav-search-result nav-search-empty';
      li.textContent = `No results for "${input.value.trim()}"`;
      return li;
    })()]));
    results.hidden = false;
    hint.hidden = true;
  };

  trigger.setAttribute('aria-expanded', 'false');
  trigger.addEventListener('click', openSearch);
  close.addEventListener('click', closeSearch);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeSearch();
  });
  input.addEventListener('input', renderResults);
  overlay.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      closeSearch();
    }
    // keep focus inside the dialog
    if (e.key === 'Tab') {
      const focusables = [...modal.querySelectorAll('a[href], button, input')]
        .filter((el) => el.offsetParent !== null);
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (overlay.hidden) openSearch();
      else closeSearch();
    }
  });
}

/**
 * loads and decorates the header, mainly the nav
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  // load nav as fragment
  const navMeta = getMetadata('nav');
  const navPath = navMeta ? new URL(navMeta, window.location).pathname : '/nav';
  const fragment = await loadFragment(navPath);

  // decorate nav DOM
  block.textContent = '';
  const nav = document.createElement('nav');
  nav.id = 'nav';
  nav.setAttribute('aria-label', 'Main');
  while (fragment && fragment.firstElementChild) nav.append(fragment.firstElementChild);

  const classes = ['brand', 'sections', 'tools'];
  classes.forEach((c, i) => {
    const section = nav.children[i];
    if (section) section.classList.add(`nav-${c}`);
  });

  // brand: make sure the logo links to the home page
  const navBrand = nav.querySelector('.nav-brand');
  if (navBrand) {
    const brandLink = navBrand.querySelector('.button');
    if (brandLink) {
      brandLink.className = '';
      const container = brandLink.closest('.button-container');
      if (container) container.className = '';
    }
    const picture = navBrand.querySelector('picture');
    if (picture && !picture.closest('a')) {
      const link = document.createElement('a');
      link.href = '/';
      const img = picture.querySelector('img');
      link.setAttribute('aria-label', `${img?.alt || 'Home'} home`);
      picture.replaceWith(link);
      link.append(picture);
    }
    navBrand.querySelectorAll('img').forEach((img) => {
      img.loading = 'eager';
      img.fetchPriority = 'high';
    });
  }

  // sections: dropdowns
  const navSections = nav.querySelector('.nav-sections');
  getTopItems(navSections).forEach((item) => {
    item.classList.add('nav-item');
    if (item.querySelector(':scope > ul')) {
      decorateDropItem(item);
      const toggle = item.querySelector(':scope > .nav-drop-toggle');
      toggle.addEventListener('click', () => {
        // a click right after hover-open keeps the panel open
        if (item.dataset.hoverOpened === 'true') {
          delete item.dataset.hoverOpened;
          return;
        }
        const expanded = item.getAttribute('aria-expanded') === 'true';
        if (isDesktop.matches) toggleAllNavSections(navSections, false);
        setItemExpanded(item, !expanded);
      });
      item.addEventListener('mouseenter', () => {
        if (!isDesktop.matches) return;
        toggleAllNavSections(navSections, false);
        setItemExpanded(item, true);
        item.dataset.hoverOpened = 'true';
      });
      item.addEventListener('mouseleave', () => {
        if (!isDesktop.matches) return;
        delete item.dataset.hoverOpened;
        setItemExpanded(item, false);
      });
    } else {
      item.classList.add('nav-link-item');
      const link = item.querySelector('a');
      if (link) link.classList.add('nav-top-link');
    }
  });

  // tools: search
  const navTools = nav.querySelector('.nav-tools');
  if (navTools) decorateSearch(navTools);

  // hamburger for mobile
  const hamburger = document.createElement('div');
  hamburger.classList.add('nav-hamburger');
  hamburger.innerHTML = `<button type="button" aria-controls="nav" aria-expanded="false" aria-label="Open navigation">
      <span class="nav-hamburger-icon"></span>
    </button>`;
  hamburger.addEventListener('click', () => toggleMenu(nav, navSections));
  nav.prepend(hamburger);
  nav.setAttribute('aria-expanded', 'false');

  // keyboard + focus handling
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !document.body.contains(nav)) return;
    const open = getTopItems(navSections).find((item) => item.getAttribute('aria-expanded') === 'true');
    if (isDesktop.matches && open) {
      setItemExpanded(open, false);
      open.querySelector(':scope > .nav-drop-toggle')?.focus();
    } else if (!isDesktop.matches && nav.getAttribute('aria-expanded') === 'true') {
      toggleMenu(nav, navSections, false);
      hamburger.querySelector('button').focus();
    }
  });
  nav.addEventListener('focusout', (e) => {
    if (nav.contains(e.relatedTarget)) return;
    if (isDesktop.matches) toggleAllNavSections(navSections, false);
  });

  // reset state when crossing the desktop breakpoint
  toggleMenu(nav, navSections, false);
  isDesktop.addEventListener('change', () => toggleMenu(nav, navSections, false));

  const navWrapper = document.createElement('div');
  navWrapper.className = 'nav-wrapper';
  navWrapper.append(nav);
  block.append(navWrapper);

  // stronger shadow once the page is scrolled
  const onScroll = () => navWrapper.classList.toggle('is-scrolled', window.scrollY > 10);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}
