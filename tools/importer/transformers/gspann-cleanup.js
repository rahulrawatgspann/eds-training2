/* eslint-disable */
/* global WebImporter */

/**
 * GSPANN cleanup transformer (template-driven, reusable across all GSPANN templates).
 *
 * beforeTransform:
 *  1. Replays payload.template.pageCleanup for the current page (keyed by URL,
 *     trailing slash normalised). Each selector is removed only when it matches
 *     exactly one element; zero or multiple matches are skipped.
 *  2. Removes catalog cleanup rule matches (popups / cookie consent) that sit
 *     OUTSIDE <main>. No chrome removal here: parsers and catalog selectors were
 *     captured with chrome present.
 *
 * afterTransform:
 *  Removes site chrome and non-authorable markup (navbar, header, footer, mobile
 *  menu, embeds, scripts/styles, visually-hidden SEO sections, carousel arrows,
 *  decorative svg-only spans). HTML comments are never touched (xwalk field hints).
 */

// Catalog cleanup rules (catalog-template.json cleanup.rules[] + known cookie-consent markup).
const CATALOG_CLEANUP_RULES = [
  '[role="dialog"]',
  '#ch2-dialog',
  '.ch2',
  '.ch2-settings',
];

const CHROME_SELECTORS = [
  'body > nav.navbar',
  'nav.navbar',
  'header',
  'footer',
  '.mobile-menu-overlay',
  '.mobile-menu-backdrop',
  'noscript',
  'iframe',
  'link',
  'script',
  'style',
];

const SITE_SPECIFIC_SELECTORS = [
  // visually hidden SEO text (clip: rect(0,0,0,0))
  'section.key-takeaways-section',
  'section.ai-summary-section',
  // carousel arrows; the cards-article carousel block renders its own
  'div.rc-nav-inline',
  '.rc-nav',
  // accessibility skip link that belongs to the site chrome
  'a.skip-to-main',
  'a[href="#main-content"]',
  // in-page anchor menu (Solutions / Impact / Expertise / Connect) on industry and service pages
  'nav.secondary-nav',
];

// Decorative spans that only contain SVG (no authorable text).
const DECORATIVE_SPAN_SELECTORS = ['span.hs-spark'];

function normaliseUrl(url) {
  if (!url || typeof url !== 'string') return '';
  try {
    const u = new URL(url);
    const path = u.pathname.replace(/\/+$/, '');
    return `${u.origin}${path}`.toLowerCase();
  } catch (e) {
    return url.split(/[?#]/)[0].replace(/\/+$/, '').toLowerCase();
  }
}

function pathOf(url) {
  try {
    return new URL(url).pathname.replace(/\/+$/, '') || '/';
  } catch (e) {
    return '';
  }
}

function getCurrentUrl(payload, document) {
  const candidates = [
    payload && payload.params && payload.params.originalURL,
    payload && payload.originalURL,
    payload && payload.url,
  ];
  const found = candidates.find((c) => typeof c === 'string' && c);
  if (found) return found;
  return '';
}

function resolvePageCleanup(template, currentUrl) {
  const pageCleanup = template && template.pageCleanup;
  if (!pageCleanup) return [];
  // Array form: applies to every page of the template.
  if (Array.isArray(pageCleanup)) return pageCleanup;
  if (typeof pageCleanup !== 'object') return [];

  const keys = Object.keys(pageCleanup);
  if (!currentUrl) {
    // No URL available (e.g. validation harness): only safe when there is a single entry.
    return keys.length === 1 ? pageCleanup[keys[0]] || [] : [];
  }
  const target = normaliseUrl(currentUrl);
  let key = keys.find((k) => normaliseUrl(k) === target);
  if (!key) {
    // Fall back to pathname match (import may run through a local proxy host).
    const targetPath = pathOf(currentUrl);
    key = keys.find((k) => pathOf(k) === targetPath);
  }
  return key ? pageCleanup[key] || [] : [];
}

function selectorOf(entry) {
  if (typeof entry === 'string') return entry;
  if (entry && typeof entry.selector === 'string') return entry.selector;
  return null;
}

function safeQueryAll(root, selector) {
  try {
    return Array.from(root.querySelectorAll(selector));
  } catch (e) {
    return [];
  }
}

function removeAll(root, selectors) {
  selectors.forEach((sel) => {
    safeQueryAll(root, sel).forEach((el) => {
      if (el.isConnected !== false && el.parentNode) el.remove();
    });
  });
}

export default function transform(hookName, element, payload) {
  const document = element.ownerDocument || (payload && payload.document);
  const root = (document && document.body) || element;

  if (hookName === 'beforeTransform') {
    const template = payload && payload.template;

    // 1. Replay per-page cleanup: remove only on an exact single match.
    const currentUrl = getCurrentUrl(payload, document);
    resolvePageCleanup(template, currentUrl).forEach((entry) => {
      const sel = selectorOf(entry);
      if (!sel) return;
      const matches = safeQueryAll(root, sel);
      if (matches.length === 1) matches[0].remove();
    });

    // 2. Catalog cleanup rules, outside <main> only.
    const templateRules = (template && template.cleanup && Array.isArray(template.cleanup.rules))
      ? template.cleanup.rules.map((r) => (typeof r === 'string' ? r : r && r.rule)).filter(Boolean)
      : [];
    const rules = Array.from(new Set([...CATALOG_CLEANUP_RULES, ...templateRules]));
    const mains = safeQueryAll(root, 'main');
    rules.forEach((sel) => {
      safeQueryAll(root, sel).forEach((el) => {
        if (!el.parentNode) return;
        const insideMain = el.closest('main');
        const containsMain = mains.some((m) => el.contains(m));
        if (!insideMain && !containsMain) el.remove();
      });
    });
  }

  if (hookName === 'afterTransform') {
    removeAll(root, CHROME_SELECTORS);
    removeAll(root, SITE_SPECIFIC_SELECTORS);

    // Decorative svg-only spans: remove only when they carry no text.
    DECORATIVE_SPAN_SELECTORS.forEach((sel) => {
      safeQueryAll(root, sel).forEach((el) => {
        if (!el.textContent.trim() && !el.querySelector('img')) el.remove();
      });
    });

    // Strip tracking / framework attributes that leak into authored content.
    safeQueryAll(root, '[data-nosnippet], [data-precedence], [data-ch2css]').forEach((el) => {
      el.removeAttribute('data-nosnippet');
      el.removeAttribute('data-precedence');
      el.removeAttribute('data-ch2css');
    });
  }
}
