/* eslint-disable */
/* global WebImporter */

/**
 * NRG cleanup transformer.
 *
 * beforeTransform: replay template.pageCleanup for the current page (single-match
 * selectors only), then apply catalog cleanup rules outside <main>.
 * afterTransform: remove site chrome (header, footer), empty Qualtrics survey
 * placeholders, tracking pixels/beacons, and script/style/noscript/iframe/link.
 */

// Catalog cleanup rules (migration-work/catalog-template.json cleanup.rules[]).
const CATALOG_RULES = [
  { rule: '[id*="onetrust"]', type: 'cookie-banner' },
];

const TRACKER_HOSTS = [
  'bat.bing.com',
  'analytics.yahoo.com',
  'facebook.com/tr',
  'doubleclick.net',
  'google-analytics.com',
  'googletagmanager.com',
  'demdex.net',
  'adsrvr.org',
  'linkedin.com/px',
  't.co/i/adsct',
  'analytics.twitter.com',
];

function normalizeUrl(url) {
  if (!url) return '';
  try {
    const u = new URL(url);
    let p = u.pathname.replace(/\.html?$/, '').replace(/\/+$/, '');
    return `${u.hostname.replace(/^www\./, '')}${p}`.toLowerCase();
  } catch (e) {
    return String(url).split(/[?#]/)[0].replace(/\.html?$/, '').replace(/\/+$/, '').toLowerCase();
  }
}

function currentUrl(payload, document) {
  return (payload && payload.params && payload.params.originalURL)
    || (payload && payload.url)
    || (document && document.location && document.location.href)
    || '';
}

function findPageEntry(map, url) {
  if (!map || typeof map !== 'object') return null;
  if (map[url]) return map[url];
  const target = normalizeUrl(url);
  const keys = Object.keys(map);
  const key = keys.find((k) => normalizeUrl(k) === target)
    // single-page template: fall back to the only entry when URL is unavailable
    || (!target && keys.length === 1 ? keys[0] : null);
  return key ? map[key] : null;
}

function safeQueryAll(root, selector) {
  try {
    return [...root.querySelectorAll(selector)];
  } catch (e) {
    return [];
  }
}

function isInsideMain(el) {
  return !!(el.closest && el.closest('main'));
}

export default function transform(hookName, element, payload) {
  const document = (payload && payload.document) || element.ownerDocument || element;
  const root = element;

  if (hookName === 'beforeTransform') {
    // 1. Replay page-specific cleanup selectors in order.
    const template = payload && payload.template;
    const entries = findPageEntry(template && template.pageCleanup, currentUrl(payload, document));
    if (Array.isArray(entries)) {
      entries.forEach((entry) => {
        const selector = typeof entry === 'string' ? entry : entry && entry.selector;
        if (!selector) return;
        const matches = safeQueryAll(root, selector);
        if (matches.length !== 1) return; // skip none or ambiguous
        matches[0].remove();
      });
    }

    // 2. Catalog cleanup rules, only outside <main>.
    CATALOG_RULES.forEach(({ rule }) => {
      safeQueryAll(root, rule).forEach((el) => {
        if (!isInsideMain(el) && el.isConnected !== false) el.remove();
      });
    });
  }

  if (hookName === 'afterTransform') {
    // Site chrome.
    WebImporter.DOMUtils.remove(root, [
      'header',
      'footer',
      'nav',
      '[class*="main-header"]',
      '[id^="footer-"]',
      '[id^="ZN_"]',
      '[id^="batBeacon"]',
      '[id^="destination_publishing_iframe"]',
      'script',
      'style',
      'noscript',
      'iframe',
      'link',
    ]);

    // Tracking pixels outside the authorable content area.
    safeQueryAll(root, 'img').forEach((img) => {
      const src = img.getAttribute('src') || '';
      const alt = (img.getAttribute('alt') || '').toLowerCase();
      const isTracker = TRACKER_HOSTS.some((h) => src.includes(h))
        || alt === 'dot image pixel'
        || (img.getAttribute('width') === '0' && img.getAttribute('height') === '0')
        || (img.getAttribute('width') === '1' && img.getAttribute('height') === '1');
      if (isTracker) img.remove();
    });

    // Tracking / data-layer attributes.
    safeQueryAll(root, '*').forEach((el) => {
      [...el.attributes].forEach((attr) => {
        if (/^data-(cmp-|layer|analytics|track|ueto)/i.test(attr.name) || /^on[a-z]+$/i.test(attr.name)) {
          el.removeAttribute(attr.name);
        }
      });
    });
  }
}
