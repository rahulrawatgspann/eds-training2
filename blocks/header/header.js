// Desktop layout starts at 900px; below that the header uses the hamburger menu.
const isDesktop = window.matchMedia('(width >= 900px)');

const SEARCH_ICON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>';

/**
 * Fetches the nav fragment. Metadata-independent: /content first (local preview),
 * then the site root (DA / Edge Delivery).
 * @returns {Promise<Element|null>} wrapper holding the fragment sections
 */
async function fetchNav() {
  const candidates = ['/content/nav.plain.html', '/nav.plain.html'];
  for (let i = 0; i < candidates.length; i += 1) {
    const url = candidates[i];
    // eslint-disable-next-line no-await-in-loop
    const resp = await fetch(url);
    if (resp.ok) {
      const wrapper = document.createElement('div');
      // eslint-disable-next-line no-await-in-loop
      wrapper.innerHTML = await resp.text();
      // resolve relative media against the fragment location
      const base = new URL(url, window.location);
      wrapper.querySelectorAll('img[src], source[srcset]').forEach((el) => {
        const attr = el.tagName === 'IMG' ? 'src' : 'srcset';
        const value = el.getAttribute(attr);
        if (value && !/^(https?:|data:|\/)/.test(value)) {
          el.setAttribute(attr, new URL(value, base).href);
        }
      });
      return wrapper;
    }
  }
  return null;
}

/**
 * Splits a list of items into a number of columns, filling columns top to bottom.
 * @param {Element[]} items list items
 * @param {number} count number of columns
 * @returns {Element[]} column lists
 */
function buildColumns(items, count) {
  const perColumn = Math.ceil(items.length / count);
  const columns = [];
  for (let i = 0; i < items.length; i += perColumn) {
    const col = document.createElement('div');
    col.className = 'nav-panel-col';
    const list = document.createElement('ul');
    items.slice(i, i + perColumn).forEach((li) => list.append(li));
    col.append(list);
    columns.push(col);
  }
  return columns;
}

function closeAllPanels(nav, except) {
  nav.querySelectorAll('.nav-drop').forEach((drop) => {
    if (drop === except) return;
    drop.classList.remove('is-open');
    const trigger = drop.querySelector(':scope > .nav-link');
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
  });
}

/**
 * True when a link points at the current page (also when the page is served under /content).
 * @param {HTMLAnchorElement} a link
 */
function isCurrentPage(a) {
  try {
    const url = new URL(a.href, window.location);
    if (url.origin !== window.location.origin) return false;
    const path = url.pathname.replace(/\/$/, '');
    const here = window.location.pathname.replace(/(\.html)?\/?$/, '');
    return path !== '' && (here === path || here.endsWith(path));
  } catch (e) {
    return false;
  }
}

function setPanel(nav, drop, open) {
  if (open) closeAllPanels(nav, drop);
  drop.classList.toggle('is-open', open);
  drop.querySelector(':scope > .nav-link').setAttribute('aria-expanded', open ? 'true' : 'false');
}

/**
 * Builds the main navigation list from the authored list.
 * Items with a nested list become dropdown panels; the rest stay plain links.
 * @param {Element} section authored nav section
 * @param {Element} nav nav element
 */
function buildSections(section, nav) {
  const sourceList = section.querySelector('ul');
  const list = document.createElement('ul');
  list.className = 'nav-list';
  if (!sourceList) return list;

  [...sourceList.children].forEach((li, idx) => {
    const item = document.createElement('li');
    item.className = 'nav-item';
    const subList = li.querySelector(':scope > ul');
    if (subList) {
      const labelEl = li.querySelector(':scope > p') || li.firstChild;
      const label = (labelEl.textContent || '').trim();
      const panelId = `nav-panel-${idx}`;
      item.classList.add('nav-drop');

      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.className = 'nav-link';
      trigger.textContent = label;
      trigger.setAttribute('aria-expanded', 'false');
      trigger.setAttribute('aria-controls', panelId);

      const panel = document.createElement('div');
      panel.className = 'nav-panel';
      panel.id = panelId;
      const inner = document.createElement('div');
      inner.className = 'nav-panel-inner';
      const links = [...subList.children];
      links.forEach((sub) => {
        sub.className = 'nav-panel-item';
        const a = sub.querySelector('a');
        if (a) {
          a.className = 'nav-panel-link';
          if (isCurrentPage(a)) {
            a.setAttribute('aria-current', 'page');
            item.classList.add('is-current');
          }
        }
      });
      inner.append(...buildColumns(links, 2));
      panel.append(inner);
      item.append(trigger, panel);

      // desktop: hover opens, leaving closes
      let hovering = false;
      item.addEventListener('mouseenter', () => {
        hovering = true;
        if (isDesktop.matches) setPanel(nav, item, true);
      });
      item.addEventListener('mouseleave', () => {
        hovering = false;
        if (isDesktop.matches) setPanel(nav, item, false);
      });
      // click toggles (keyboard + touch + mobile accordion);
      // on desktop a click while hovering keeps the panel open, like the source
      trigger.addEventListener('click', () => {
        const open = !item.classList.contains('is-open');
        if (isDesktop.matches && !open && hovering) return;
        setPanel(nav, item, open);
      });
    } else {
      const a = li.querySelector('a');
      if (a) {
        a.className = 'nav-link';
        item.append(a);
      }
    }
    list.append(item);
  });
  return list;
}

/**
 * Builds the search modal from the authored search section
 * (placeholder, quick links heading, quick links, tip).
 * @param {Element} section authored search section
 * @param {Element} nav nav element, used to collect searchable links
 */
function buildSearch(section, nav) {
  const paragraphs = section ? [...section.querySelectorAll(':scope > p')] : [];
  const placeholder = paragraphs[0] ? paragraphs[0].textContent.trim() : '';
  const tip = paragraphs[1] ? paragraphs[1].textContent.trim() : '';
  const heading = section ? section.querySelector('h1, h2, h3, h4, h5, h6') : null;
  const quickList = section ? section.querySelector('ul') : null;

  const overlay = document.createElement('div');
  overlay.className = 'nav-search';
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="nav-search-modal" role="dialog" aria-modal="true" aria-label="Search">
      <div class="nav-search-header">
        ${SEARCH_ICON}
        <input class="nav-search-input" type="search" autocomplete="off" aria-label="Search">
        <button type="button" class="nav-search-close" aria-label="Close search">ESC</button>
      </div>
      <div class="nav-search-body">
        <div class="nav-search-hint"></div>
        <ul class="nav-search-results" role="listbox" hidden></ul>
      </div>
      <div class="nav-search-footer" aria-hidden="true">
        <span class="nav-search-keys"><kbd>↑</kbd><kbd>↓</kbd> Navigate <kbd>↵</kbd> Select <kbd>esc</kbd> Close</span>
      </div>
    </div>`;

  const input = overlay.querySelector('.nav-search-input');
  input.placeholder = placeholder;
  const hint = overlay.querySelector('.nav-search-hint');
  if (heading) {
    const title = document.createElement('h4');
    title.className = 'nav-search-title';
    title.textContent = heading.textContent;
    hint.append(title);
  }
  if (quickList) {
    quickList.className = 'nav-search-quick';
    quickList.querySelectorAll('a').forEach((a) => {
      const text = a.textContent.trim();
      const match = text.match(/^(\p{Extended_Pictographic}\uFE0F?)\s*(.*)$/u);
      if (match) {
        a.innerHTML = '';
        const icon = document.createElement('span');
        icon.setAttribute('aria-hidden', 'true');
        const [, emoji, label] = match;
        icon.textContent = emoji;
        a.append(icon, document.createTextNode(label));
      }
    });
    hint.append(quickList);
  }
  if (tip) {
    const tipEl = document.createElement('p');
    tipEl.className = 'nav-search-tip';
    tipEl.textContent = tip;
    hint.append(tipEl);
  }

  const results = overlay.querySelector('.nav-search-results');
  let active = -1;

  const searchableLinks = () => {
    const seen = new Set();
    return [...nav.querySelectorAll('.nav-sections a, .nav-search-quick a')]
      .map((a) => ({ text: a.textContent.trim(), href: a.href }))
      .filter((l) => {
        if (!l.text || seen.has(l.href)) return false;
        seen.add(l.href);
        return true;
      });
  };

  const highlight = (idx) => {
    const items = [...results.querySelectorAll('a')];
    items.forEach((a, i) => a.classList.toggle('is-active', i === idx));
    active = idx;
  };

  const runSearch = () => {
    const q = input.value.trim().toLowerCase();
    results.innerHTML = '';
    active = -1;
    if (q.length < 2) {
      results.hidden = true;
      hint.hidden = false;
      return;
    }
    const matches = searchableLinks().filter((l) => l.text.toLowerCase().includes(q));
    matches.forEach((m) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = m.href;
      a.textContent = m.text;
      a.setAttribute('role', 'option');
      li.append(a);
      results.append(li);
    });
    if (!matches.length) {
      const li = document.createElement('li');
      li.className = 'nav-search-empty';
      li.textContent = `No results for "${input.value.trim()}"`;
      results.append(li);
    }
    results.hidden = false;
    hint.hidden = true;
  };

  let opener = null;
  const setExpanded = (value) => {
    nav.querySelectorAll('.nav-search-btn').forEach((btn) => btn.setAttribute('aria-expanded', value));
  };
  const close = () => {
    overlay.hidden = true;
    document.body.classList.remove('nav-search-open');
    setExpanded('false');
    if (opener) opener.focus();
  };
  const open = () => {
    closeAllPanels(nav);
    opener = document.activeElement;
    overlay.hidden = false;
    document.body.classList.add('nav-search-open');
    setExpanded('true');
    input.focus();
  };

  input.addEventListener('input', runSearch);
  input.addEventListener('keydown', (e) => {
    const items = [...results.querySelectorAll('a')];
    if (e.key === 'ArrowDown' && items.length) {
      e.preventDefault();
      highlight((active + 1) % items.length);
    } else if (e.key === 'ArrowUp' && items.length) {
      e.preventDefault();
      highlight((active - 1 + items.length) % items.length);
    } else if (e.key === 'Enter' && items[active]) {
      e.preventDefault();
      window.location.href = items[active].href;
    }
  });
  overlay.querySelector('.nav-search-close').addEventListener('click', close);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.hidden) close();
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (overlay.hidden) open(); else close();
    }
  });

  return { overlay, open, close };
}

function toggleMenu(nav, force, moveFocus = false) {
  const wasExpanded = nav.getAttribute('aria-expanded') === 'true';
  const expanded = typeof force === 'boolean' ? force : !wasExpanded;
  nav.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  const button = nav.querySelector('.nav-hamburger');
  if (button) button.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  document.body.style.overflowY = expanded && !isDesktop.matches ? 'hidden' : '';
  if (!expanded) closeAllPanels(nav);
  if (moveFocus && expanded !== wasExpanded) {
    const target = expanded ? nav.querySelector('.nav-menu-close') : button;
    if (target) target.focus();
  }
}

/**
 * Hides the bar while scrolling down and shows it again on scroll up.
 * @param {Element} nav nav element
 */
function watchScroll(nav) {
  let lastY = window.scrollY;
  let ticking = false;
  const update = () => {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 10);
    const panelOpen = nav.querySelector('.nav-drop.is-open');
    const menuOpen = nav.getAttribute('aria-expanded') === 'true';
    if (y > nav.offsetHeight && y > lastY && !panelOpen && !menuOpen) {
      nav.classList.add('nav-hidden');
    } else if (y < lastY || y <= nav.offsetHeight) {
      nav.classList.remove('nav-hidden');
    }
    // lets page-level sticky bars (e.g. anchor-nav) move up while the header is hidden
    document.body.classList.toggle('nav-header-hidden', nav.classList.contains('nav-hidden'));
    lastY = y;
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(update);
    }
  }, { passive: true });
}

/**
 * loads and decorates the header, mainly the nav
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const fragment = await fetchNav();
  block.textContent = '';
  if (!fragment) return;

  const [brandSection, navSection, searchSection] = [...fragment.children];

  const nav = document.createElement('nav');
  nav.id = 'nav';
  nav.className = 'nav';
  nav.setAttribute('aria-label', 'Main');
  nav.setAttribute('aria-expanded', 'false');

  const inner = document.createElement('div');
  inner.className = 'nav-inner';

  // brand
  const brand = document.createElement('div');
  brand.className = 'nav-brand';
  // the logo may be authored as a linked image, a plain image or a text link;
  // a plain image is wrapped in a link to the home page
  let brandLink = brandSection ? brandSection.querySelector('a') : null;
  const logo = brandSection ? brandSection.querySelector('picture, img') : null;
  if (!brandLink && logo) {
    brandLink = document.createElement('a');
    brandLink.href = '/';
  }
  if (brandLink) {
    if (logo && !brandLink.contains(logo)) brandLink.replaceChildren(logo);
    brandLink.className = 'nav-brand-link';
    if (!brandLink.getAttribute('aria-label')) {
      const img = brandLink.querySelector('img');
      brandLink.setAttribute('aria-label', img && img.alt ? `${img.alt} home` : 'Home');
    }
    brand.append(brandLink);
  }

  const createSearchButton = (extraClass) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `nav-search-btn ${extraClass}`;
    btn.setAttribute('aria-label', 'Search');
    btn.setAttribute('aria-expanded', 'false');
    btn.title = 'Search (Ctrl+K)';
    btn.innerHTML = SEARCH_ICON;
    return btn;
  };

  // sections: main links + desktop search button share one row, like the source
  const sections = document.createElement('div');
  sections.className = 'nav-sections';
  if (navSection) sections.append(buildSections(navSection, nav));
  const searchBtn = createSearchButton('nav-search-desktop');
  sections.append(searchBtn);

  // mobile tools: search + hamburger stay in the bar below 900px
  const tools = document.createElement('div');
  tools.className = 'nav-tools';
  const mobileSearchBtn = createSearchButton('nav-search-mobile');
  const hamburger = document.createElement('button');
  hamburger.type = 'button';
  hamburger.className = 'nav-hamburger';
  hamburger.setAttribute('aria-controls', 'nav');
  hamburger.setAttribute('aria-label', 'Open navigation');
  hamburger.setAttribute('aria-expanded', 'false');
  hamburger.innerHTML = '<span class="nav-hamburger-icon" aria-hidden="true"><span></span><span></span><span></span></span>';
  hamburger.addEventListener('click', () => toggleMenu(nav, undefined, true));

  // mobile menu close bar (full-screen menu covers the bar, like the source)
  const closeBar = document.createElement('div');
  closeBar.className = 'nav-menu-close-bar';
  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'nav-menu-close';
  closeBtn.setAttribute('aria-label', 'Close navigation');
  closeBtn.innerHTML = '<span aria-hidden="true">✕</span>';
  closeBtn.addEventListener('click', () => toggleMenu(nav, false, true));
  closeBar.append(closeBtn);
  sections.prepend(closeBar);
  tools.append(mobileSearchBtn, hamburger);

  inner.append(brand, sections, tools);
  const container = document.createElement('div');
  container.className = 'nav-container';
  container.append(inner);
  nav.append(container);

  const search = buildSearch(searchSection, nav);
  [searchBtn, mobileSearchBtn].forEach((btn) => btn.addEventListener('click', () => {
    if (!isDesktop.matches) toggleMenu(nav, false);
    search.open();
  }));

  // close panels on Escape / focus leaving the nav
  nav.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const openDrop = nav.querySelector('.nav-drop.is-open');
    if (openDrop) {
      setPanel(nav, openDrop, false);
      openDrop.querySelector(':scope > .nav-link').focus();
    } else if (nav.getAttribute('aria-expanded') === 'true') {
      toggleMenu(nav, false, true);
    }
  });
  nav.addEventListener('focusout', (e) => {
    if (isDesktop.matches && !nav.contains(e.relatedTarget)) closeAllPanels(nav);
  });

  // reset state when crossing the desktop breakpoint
  isDesktop.addEventListener('change', () => {
    toggleMenu(nav, false);
    closeAllPanels(nav);
    nav.classList.remove('nav-hidden');
    document.body.classList.remove('nav-header-hidden');
  });

  const wrapper = document.createElement('div');
  wrapper.className = 'nav-wrapper';
  wrapper.append(nav);
  block.append(wrapper, search.overlay);

  watchScroll(nav);
}
