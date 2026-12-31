import {
  loadHeader,
  loadFooter,
  decorateIcons,
  decorateSections,
  decorateBlocks,
  decorateTemplateAndTheme,
  getMetadata,
  waitForFirstImage,
  loadSection,
  loadSections,
  loadCSS,
  toClassName,
} from './aem.js';

/**
 * Moves all the attributes from a given elmenet to another given element.
 * @param {Element} from the element to copy attributes from
 * @param {Element} to the element to copy attributes to
 */
export function moveAttributes(from, to, attributes) {
  if (!attributes) {
    // eslint-disable-next-line no-param-reassign
    attributes = [...from.attributes].map(({ nodeName }) => nodeName);
  }
  attributes.forEach((attr) => {
    const value = from.getAttribute(attr);
    if (value) {
      to?.setAttribute(attr, value);
      from.removeAttribute(attr);
    }
  });
}

/**
 * Move instrumentation attributes from a given element to another given element.
 * @param {Element} from the element to copy attributes from
 * @param {Element} to the element to copy attributes to
 */
export function moveInstrumentation(from, to) {
  moveAttributes(
    from,
    to,
    [...from.attributes]
      .map(({ nodeName }) => nodeName)
      .filter((attr) => attr.startsWith('data-aue-') || attr.startsWith('data-richtext-')),
  );
}

/**
 * load fonts.css and set a session storage flag
 */
async function loadFonts() {
  await loadCSS(`${window.hlx.codeBasePath}/styles/fonts.css`);
  try {
    if (!window.location.hostname.includes('localhost')) sessionStorage.setItem('fonts-loaded', 'true');
  } catch (e) {
    // do nothing
  }
}

/* ---------- Auto block: tabbed page navigation ---------- */

// TODO: replace with your real paths.
const SUPPLIER_BASE_PATH = '/index/vishal/training-page';
const SUPPLIER_TABS = [
  { label: 'Moderna supplier page', url: '/index/vishal/training-page' },
  { label: 'Supplier FAQ', url: '/index/vishal/training-page/faq' },
  { label: 'AEM things', url: '/index/vishal/training-page/aem' },
];

/**
 * Builds the tabbed-page-navigation block with the same structure
 * that getTabEntries() reads: label div, link div, <hr> between tabs.
 */
function buildTabsBlock() {
  const block = document.createElement('div');
  block.className = 'page-tabs';

  // row 0 > cell > [label, link, hr, label, link, ...]
  const row = document.createElement('div');
  const cell = document.createElement('div');

  SUPPLIER_TABS.forEach((tab, index) => {
    if (index > 0) cell.append(document.createElement('hr'));

    const labelEl = document.createElement('div');
    labelEl.textContent = tab.label;

    const linkEl = document.createElement('div');
    const a = document.createElement('a');
    a.href = tab.url;
    a.textContent = tab.url;
    linkEl.append(a);

    cell.append(labelEl, linkEl);
  });

  row.append(cell);
  block.append(row);
  return block;
}

/**
 * Builds all synthetic blocks in a container element.
 * @param {Element} main The container element
 */
function buildAutoBlocks(main) {
  try {
    // Skip header/footer fragments: only the page's own <main>.
    if (!main.isConnected) return;

    const isSupplierPage = window.location.pathname.startsWith(SUPPLIER_BASE_PATH);
    const alreadyAuthored = main.querySelector('.page-tabs');

    if (isSupplierPage && !alreadyAuthored) {
      const section = document.createElement('div');
      section.append(buildTabsBlock());
      main.prepend(section);
    }
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Auto Blocking failed', error);
  }
}

/**
 * Decorates formatted links to style them as buttons.
 * @param {HTMLElement} main The main container element
 */
export function decorateButtons(main) {
  main.querySelectorAll('p a[href]').forEach((a) => {
    a.title = a.title || a.textContent;
    const p = a.closest('p');
    const text = a.textContent.trim();

    // quick structural checks
    if (a.querySelector('img') || p.textContent.trim() !== text) return;

    // skip URL display links
    try {
      if (new URL(a.href).href === new URL(text, window.location).href) return;
    } catch { /* continue */ }

    // require authored formatting for buttonization
    const strong = a.closest('strong');
    const em = a.closest('em');
    if (!strong && !em) return;

    p.className = 'button-wrapper';
    a.className = 'button';
    if (strong && em) { // high-impact call-to-action
      a.classList.add('accent');
      const outer = strong.contains(em) ? strong : em;
      outer.replaceWith(a);
    } else if (strong) {
      a.classList.add('primary');
      strong.replaceWith(a);
    } else {
      a.classList.add('secondary');
      em.replaceWith(a);
    }
  });
}

/**
 * Decorates the main element.
 * @param {Element} main The main element
 */
// eslint-disable-next-line import/prefer-default-export
export function decorateMain(main) {
  decorateIcons(main);
  buildAutoBlocks(main);
  decorateSections(main);
  decorateBlocks(main);
  decorateButtons(main);
}

/**
 * Loads everything needed to get to LCP.
 * @param {Element} doc The container element
 */
async function loadEager(doc) {
  document.documentElement.lang = 'en';
  decorateTemplateAndTheme();
  const template = getMetadata('template');
  if (template) {
    const templateName = toClassName(template);
    await loadCSS(`${window.hlx.codeBasePath}/templates/${templateName}/${templateName}.css`);
  }
  let templateModule;
  if (template) {
    const templateName = toClassName(template);
    try {
      templateModule = await import(`${window.hlx.codeBasePath}/templates/${templateName}/${templateName}.js`);
      templateModule.default?.(doc);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(`Unable to load template "${templateName}".`, error);
    }
  }
  const main = doc.querySelector('main');
  if (main) {
    decorateMain(main);
    templateModule?.default?.(doc);
    document.body.classList.add('appear');
    await loadSection(main.querySelector('.section'), waitForFirstImage);
  }

  try {
    /* if desktop (proxy for fast connection) or fonts already loaded, load fonts.css */
    if (window.innerWidth >= 900 || sessionStorage.getItem('fonts-loaded')) {
      loadFonts();
    }
  } catch (e) {
    // do nothing
  }
}

/**
 * Loads everything that doesn't need to be delayed.
 * @param {Element} doc The container element
 */
async function loadLazy(doc) {
  loadHeader(doc.querySelector('header'));

  const main = doc.querySelector('main');
  await loadSections(main);

  const { hash } = window.location;
  const element = hash ? doc.getElementById(hash.substring(1)) : false;
  if (hash && element) element.scrollIntoView();

  loadFooter(doc.querySelector('footer'));

  loadCSS(`${window.hlx.codeBasePath}/styles/lazy-styles.css`);
  loadFonts();
}

/**
 * Loads everything that happens a lot later,
 * without impacting the user experience.
 */
function loadDelayed() {
  // eslint-disable-next-line import/no-cycle
  window.setTimeout(() => import('./delayed.js'), 3000);
  // load anything that can be postponed to the latest here
}

async function loadPage() {
  await loadEager(document);
  await loadLazy(document);
  loadDelayed();
}

loadPage();
