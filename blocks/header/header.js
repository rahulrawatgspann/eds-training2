import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';

// media query match that indicates mobile/tablet width
const isDesktop = window.matchMedia('(min-width: 900px)');
// a pointer that can hover (mouse, trackpad): desktop dropdowns open on hover
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');

function closeOnEscape(e) {
  if (e.code === 'Escape') {
    const nav = document.getElementById('nav');
    const navSections = nav.querySelector('.nav-sections');
    if (!navSections) return;
    const navSectionExpanded = navSections.querySelector('[aria-expanded="true"]');
    if (navSectionExpanded && isDesktop.matches) {
      // eslint-disable-next-line no-use-before-define
      toggleAllNavSections(navSections);
      navSectionExpanded.focus();
    } else if (!isDesktop.matches) {
      // eslint-disable-next-line no-use-before-define
      toggleMenu(nav, navSections);
      nav.querySelector('button').focus();
    }
  }
}

function closeOnFocusLost(e) {
  const nav = e.currentTarget;
  if (!nav.contains(e.relatedTarget)) {
    const navSections = nav.querySelector('.nav-sections');
    if (!navSections) return;
    const navSectionExpanded = navSections.querySelector('[aria-expanded="true"]');
    if (navSectionExpanded && isDesktop.matches) {
      // eslint-disable-next-line no-use-before-define
      toggleAllNavSections(navSections, false);
    } else if (!isDesktop.matches) {
      // eslint-disable-next-line no-use-before-define
      toggleMenu(nav, navSections, false);
    }
  }
}

function openOnKeydown(e) {
  const focused = document.activeElement;
  const isNavDrop = focused.classList.contains('nav-drop');
  if (isNavDrop && (e.code === 'Enter' || e.code === 'Space')) {
    const dropExpanded = focused.getAttribute('aria-expanded') === 'true';
    // eslint-disable-next-line no-use-before-define
    toggleAllNavSections(focused.closest('.nav-sections'));
    focused.setAttribute('aria-expanded', dropExpanded ? 'false' : 'true');
  }
}

function focusNavSection() {
  document.activeElement.addEventListener('keydown', openOnKeydown);
}

/**
 * Toggles all nav sections
 * @param {Element} sections The container element
 * @param {Boolean} expanded Whether the element should be expanded or collapsed
 */
function toggleAllNavSections(sections, expanded = false) {
  if (!sections) return;
  sections.querySelectorAll('.nav-sections .default-content-wrapper > ul > li').forEach((section) => {
    section.setAttribute('aria-expanded', expanded);
  });
}

/**
 * Toggles the entire nav
 * @param {Element} nav The container element
 * @param {Element} navSections The nav sections within the container element
 * @param {*} forceExpanded Optional param to force nav expand behavior when not null
 */
function toggleMenu(nav, navSections, forceExpanded = null) {
  const expanded = forceExpanded !== null ? !forceExpanded : nav.getAttribute('aria-expanded') === 'true';
  const button = nav.querySelector('.nav-hamburger button');
  document.body.style.overflowY = (expanded || isDesktop.matches) ? '' : 'hidden';
  nav.setAttribute('aria-expanded', expanded ? 'false' : 'true');
  toggleAllNavSections(navSections, expanded || isDesktop.matches ? 'false' : 'true');
  button.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
  // enable nav dropdown keyboard accessibility
  if (navSections) {
    const navDrops = navSections.querySelectorAll('.nav-drop');
    if (isDesktop.matches) {
      navDrops.forEach((drop) => {
        if (!drop.hasAttribute('tabindex')) {
          drop.setAttribute('tabindex', 0);
          drop.addEventListener('focus', focusNavSection);
        }
      });
    } else {
      navDrops.forEach((drop) => {
        drop.removeAttribute('tabindex');
        drop.removeEventListener('focus', focusNavSection);
      });
    }
  }

  // enable menu collapse on escape keypress
  if (!expanded || isDesktop.matches) {
    // collapse menu on escape press
    window.addEventListener('keydown', closeOnEscape);
    // collapse menu on focus lost
    nav.addEventListener('focusout', closeOnFocusLost);
  } else {
    window.removeEventListener('keydown', closeOnEscape);
    nav.removeEventListener('focusout', closeOnFocusLost);
  }
}

/**
 * Opens a desktop dropdown while the pointer is over its nav item (click and keyboard still work).
 * @param {Element} navSections The nav sections container
 */
function enableHoverDropdowns(navSections) {
  navSections.querySelectorAll('.nav-drop').forEach((drop) => {
    let closeTimer;
    drop.addEventListener('mouseenter', () => {
      if (!isDesktop.matches) return;
      clearTimeout(closeTimer);
      toggleAllNavSections(navSections);
      drop.setAttribute('aria-expanded', 'true');
    });
    drop.addEventListener('mouseleave', () => {
      if (!isDesktop.matches) return;
      closeTimer = setTimeout(() => drop.setAttribute('aria-expanded', 'false'), 150);
    });
  });
}

const SEARCH_ICON = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>';

/**
 * Turns the nav tools section into a search button and search dialog when it holds search
 * content: a placeholder paragraph, optional heading + quick links list, optional hint paragraph.
 * Typing filters the quick links; Enter opens the first one still shown.
 * @param {Element} navTools The nav tools section
 */
function decorateSearch(navTools) {
  const wrapper = navTools?.querySelector('.default-content-wrapper');
  const list = wrapper?.querySelector('ul');
  const paragraphs = wrapper
    ? [...wrapper.querySelectorAll('p')].filter((p) => !p.querySelector('a'))
    : [];
  if (!wrapper || !list || !paragraphs.length) return;
  const placeholder = paragraphs[0].textContent.trim();
  const hint = paragraphs.length > 1 ? paragraphs[paragraphs.length - 1] : null;
  const heading = wrapper.querySelector('h1, h2, h3, h4, h5, h6');

  const dialog = document.createElement('dialog');
  dialog.className = 'nav-search-dialog';
  dialog.setAttribute('aria-label', 'Search');

  const bar = document.createElement('div');
  bar.className = 'nav-search-bar';
  bar.innerHTML = SEARCH_ICON;
  const input = document.createElement('input');
  input.type = 'search';
  input.placeholder = placeholder;
  input.setAttribute('aria-label', placeholder || 'Search');
  const esc = document.createElement('button');
  esc.type = 'button';
  esc.className = 'nav-search-close';
  esc.textContent = 'ESC';
  esc.setAttribute('aria-label', 'Close search');
  esc.addEventListener('click', () => dialog.close());
  bar.append(input, esc);

  const body = document.createElement('div');
  body.className = 'nav-search-body';
  if (heading) {
    const title = document.createElement('p');
    title.className = 'nav-search-title';
    title.textContent = heading.textContent;
    body.append(title);
  }
  list.className = 'nav-search-links';
  body.append(list);
  if (hint) {
    hint.className = 'nav-search-hint';
    body.append(hint);
  }
  dialog.append(bar, body);

  const links = [...list.querySelectorAll('li')];
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    links.forEach((li) => {
      li.hidden = q.length > 1 && !li.textContent.toLowerCase().includes(q);
    });
  });
  input.addEventListener('keydown', (e) => {
    // a search input clears itself on Escape; close the dialog instead (source: Esc closes)
    if (e.key === 'Escape') {
      e.preventDefault();
      dialog.close();
      return;
    }
    if (e.key !== 'Enter') return;
    const first = links.find((li) => !li.hidden)?.querySelector('a');
    if (first) window.location.href = first.href;
  });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'nav-search-button';
  button.setAttribute('aria-label', 'Search');
  button.title = 'Search (Ctrl+K)';
  button.innerHTML = SEARCH_ICON;
  const open = () => {
    if (!dialog.open) dialog.showModal();
    input.focus();
  };
  button.addEventListener('click', open);
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      open();
    }
  });

  wrapper.replaceChildren(button);
  navTools.append(dialog);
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
  while (fragment.firstElementChild) nav.append(fragment.firstElementChild);

  const classes = ['brand', 'sections', 'tools'];
  classes.forEach((c, i) => {
    const section = nav.children[i];
    if (section) section.classList.add(`nav-${c}`);
  });

  const navBrand = nav.querySelector('.nav-brand');
  const brandLink = navBrand.querySelector('.button');
  if (brandLink) {
    brandLink.className = '';
    brandLink.closest('.button-container').className = '';
  }

  const navSections = nav.querySelector('.nav-sections');
  if (navSections) {
    navSections.querySelectorAll(':scope .default-content-wrapper > ul > li').forEach((navSection) => {
      // class hooks so styles don't depend on the list's direct-child structure
      navSection.classList.add('nav-item');
      navSection.parentElement.classList.add('nav-list');
      if (navSection.querySelector('ul')) navSection.classList.add('nav-drop');
      navSection.addEventListener('click', (e) => {
        // with a mouse the dropdown follows hover; clicking a menu link must not toggle it
        if (canHover.matches && (navSection.getAttribute('aria-expanded') === 'true' || e.target.closest('a'))) return;
        if (isDesktop.matches) {
          const expanded = navSection.getAttribute('aria-expanded') === 'true';
          toggleAllNavSections(navSections);
          navSection.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        }
      });
    });
    enableHoverDropdowns(navSections);
  }

  decorateSearch(nav.querySelector('.nav-tools'));

  // hamburger for mobile
  const hamburger = document.createElement('div');
  hamburger.classList.add('nav-hamburger');
  hamburger.innerHTML = `<button type="button" aria-controls="nav" aria-label="Open navigation">
      <span class="nav-hamburger-icon"></span>
    </button>`;
  hamburger.addEventListener('click', () => toggleMenu(nav, navSections));
  nav.prepend(hamburger);
  nav.setAttribute('aria-expanded', 'false');
  // prevent mobile nav behavior on window resize
  toggleMenu(nav, navSections, isDesktop.matches);
  isDesktop.addEventListener('change', () => toggleMenu(nav, navSections, isDesktop.matches));

  const navWrapper = document.createElement('div');
  navWrapper.className = 'nav-wrapper';
  navWrapper.append(nav);
  block.append(navWrapper);
}
