import {
  loadHeader,
  loadFooter,
  decorateIcons,
  decorateSections,
  decorateBlocks,
  decorateTemplateAndTheme,
  waitForFirstImage,
  loadSection,
  loadSections,
  loadCSS,
  getMetadata,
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

/**
 * Builds all synthetic blocks in a container element.
 * @param {Element} main The container element
 */
function buildAutoBlocks() {
  try {
    // TODO: add auto block, if needed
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

/** AEM site root that page and fragment content paths start with. */
export const CONTENT_SITE_ROOT = '/content/eds-training-2';

/**
 * Where the current page is served from:
 * - 'author': AEM Author / Universal Editor, under the AEM content path
 * - 'workspace': the local migration preview, under /content/<site path>
 * - 'site': Edge Delivery (aem.page / aem.live / production), at the site path
 * @returns {'author'|'workspace'|'site'}
 */
function pageContext() {
  const { pathname } = window.location;
  if (pathname.startsWith(`${CONTENT_SITE_ROOT}/`)) return 'author';
  if (pathname.startsWith('/content/')) return 'workspace';
  return 'site';
}

/**
 * Maps an AEM content path (/content/eds-training-2/x) to the path that serves it here.
 * Edge Delivery normally rewrites these when publishing; this is the fallback when it hasn't.
 * @param {string} path a root-relative path
 * @returns {string}
 */
export function mapContentPath(path) {
  if (!path.startsWith(`${CONTENT_SITE_ROOT}/`)) return path;
  const sitePath = path.slice(CONTENT_SITE_ROOT.length);
  const context = pageContext();
  if (context === 'workspace') return `/content${sitePath}`;
  if (context === 'site') return sitePath;
  return path;
}

/**
 * Fragment URLs (nav, footer) to try in order, without the .plain.html suffix.
 * @param {string} path fragment path from page metadata
 * @returns {string[]}
 */
export function fragmentCandidates(path) {
  if (path.startsWith(`${CONTENT_SITE_ROOT}/`)) {
    const sitePath = path.slice(CONTENT_SITE_ROOT.length);
    return [...new Set([mapContentPath(path), path, `/content${sitePath}`, sitePath])];
  }
  // the workspace preview serves fragments under /content, Edge Delivery at the site root
  return path.startsWith('/content/')
    ? [path, path.slice('/content'.length)]
    : [`/content${path}`, path];
}

/**
 * Points links that use AEM content paths at the page that serves them in this context.
 * @param {Element} root container with links
 */
export function localizeContentLinks(root) {
  if (pageContext() === 'author') return;
  root.querySelectorAll(`a[href^="${CONTENT_SITE_ROOT}/"]`).forEach((a) => {
    a.setAttribute('href', mapContentPath(a.getAttribute('href')));
  });
}

/**
 * Decorates the main element.
 * @param {Element} main The main element
 */
export function decorateMain(main) {
  localizeContentLinks(main);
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
  const main = doc.querySelector('main');
  if (main) {
    const templateName = toClassName(getMetadata('template'));
    if (templateName) {
      try {
        await loadCSS(
          `${window.hlx.codeBasePath}/templates/${templateName}/${templateName}.css`,
        );
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(`Unable to load template "${templateName}" CSS.`, error);
      }

      try {
        const templateUrl = new URL(
          `${window.hlx.codeBasePath}/templates/${templateName}/${templateName}.js`,
          window.location.origin,
        ).href;
        const templateModule = await import(templateUrl);
        await templateModule.default?.(main, templateName);
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(`Unable to load template "${templateName}".`, error);
      }
    }

    decorateMain(main);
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
