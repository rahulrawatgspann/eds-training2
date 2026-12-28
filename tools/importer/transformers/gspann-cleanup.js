/* eslint-disable */
/* global WebImporter */

/**
 * GSPANN cleanup transformer.
 *
 * beforeTransform: only replays captured page cleanup (pageCleanup per URL) and
 * the catalog cleanup rules (outside main) for pages without a captured list.
 * afterTransform: removes site chrome and non-authorable content.
 */

// catalog-template.json cleanup.rules[]
const CATALOG_RULES = ['[role="dialog"]'];

function normalizeUrl(u) {
  if (!u) return '';
  try {
    const url = new URL(u);
    return `${url.origin}${url.pathname}`.replace(/\/+$/, '').replace(/\.html$/, '');
  } catch (e) {
    return String(u).split(/[?#]/)[0].replace(/\/+$/, '').replace(/\.html$/, '');
  }
}

function pathOf(u) {
  try {
    return new URL(u).pathname.replace(/\/+$/, '').replace(/\.html$/, '');
  } catch (e) {
    return String(u).split(/[?#]/)[0].replace(/^https?:\/\/[^/]+/, '').replace(/\/+$/, '').replace(/\.html$/, '');
  }
}

function findPageCleanup(pageCleanup, pageUrl) {
  if (!pageCleanup || typeof pageCleanup !== 'object') return null;
  const keys = Object.keys(pageCleanup);
  if (!pageUrl) return keys.length === 1 ? pageCleanup[keys[0]] : null;
  const norm = normalizeUrl(pageUrl);
  let key = keys.find((k) => normalizeUrl(k) === norm);
  if (!key) {
    const p = pathOf(pageUrl);
    key = keys.find((k) => pathOf(k) === p);
  }
  return key ? pageCleanup[key] : null;
}

function getPageUrl(payload) {
  const doc = payload && payload.document;
  return (payload && (payload.url || payload.originalURL || (payload.params && payload.params.originalURL)))
    || (doc && doc.defaultView && doc.defaultView.location && doc.defaultView.location.href !== 'about:blank'
      ? doc.defaultView.location.href : '')
    || '';
}

/**
 * The capability carousel renders only its active slide; the data for every
 * slide is in the Next.js page payload (self.__next_f.push scripts). Read it
 * while the scripts are still in the page (the importer drops them before
 * transform) and keep it on the carousel as a data attribute for its parser.
 * Adds an attribute only: no element is added or removed.
 */
function annotateCapabilitySlides(element) {
  const doc = element.ownerDocument || element;
  const carousel = doc.querySelector('.capability-carousel');
  if (!carousel || carousel.hasAttribute('data-excat-slides')) return;
  let data = '';
  doc.querySelectorAll('script').forEach((s) => {
    const re = /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g;
    const text = s.textContent || '';
    let m = re.exec(text);
    while (m) {
      try { data += JSON.parse(m[1]); } catch (e) { /* skip chunk */ }
      m = re.exec(text);
    }
  });
  if (!data) return;
  const items = [];
  const seen = new Set();
  const start = /\{"_key":"[^"]*","capabilities":\[/g;
  let m = start.exec(data);
  while (m) {
    let depth = 0;
    let inStr = false;
    let i = m.index;
    for (; i < data.length; i += 1) {
      const c = data[i];
      if (inStr) {
        if (c === '\\') i += 1;
        else if (c === '"') inStr = false;
      } else if (c === '"') inStr = true;
      else if (c === '{') depth += 1;
      else if (c === '}') {
        depth -= 1;
        if (depth === 0) break;
      }
    }
    try {
      const o = JSON.parse(data.slice(m.index, i + 1));
      if (o.title && !seen.has(o._key)) {
        seen.add(o._key);
        items.push({
          title: o.title,
          description: o.description || '',
          capabilities: Array.isArray(o.capabilities) ? o.capabilities : [],
          metrics: (o.metrics || []).map((x) => ({ value: x.value, label: x.label })),
          image: o.image || '',
        });
      }
    } catch (e) { /* skip object */ }
    m = start.exec(data);
  }
  if (items.length > 1) carousel.setAttribute('data-excat-slides', JSON.stringify(items));
}

export default function transform(hookName, element, payload) {
  const template = (payload && payload.template) || {};

  if (hookName === 'beforeTransform') {
    annotateCapabilitySlides(element);
    const pageUrl = getPageUrl(payload);
    const selectors = findPageCleanup(template.pageCleanup, pageUrl);

    if (Array.isArray(selectors)) {
      // Replay captured cleanup: remove only unambiguous single matches.
      selectors.forEach((sel) => {
        let matches;
        try {
          matches = element.querySelectorAll(sel);
        } catch (e) {
          return;
        }
        if (matches.length === 1) matches[0].remove();
      });
    } else {
      // Page not listed: apply catalog rules outside main.
      CATALOG_RULES.forEach((sel) => {
        let matches;
        try {
          matches = [...element.querySelectorAll(sel)];
        } catch (e) {
          return;
        }
        matches.forEach((el) => {
          if (!el.closest('main')) el.remove();
        });
      });
    }
  }

  if (hookName === 'afterTransform') {
    WebImporter.DOMUtils.remove(element, [
      'header',
      'nav.navbar',
      'footer',
      'div.ch2',
      '.skip-to-main',
      'section.key-takeaways-section.sr-only',
      // hidden search-engine summaries (e.g. section.ai-summary-section) never shown on the page
      'section.sr-only[aria-hidden="true"]',
      'div.mobile-menu-overlay',
      'div.mobile-menu-backdrop',
      'script',
      'style',
      'noscript',
      'iframe',
      'link',
    ]);

    // Leftover carousel navigation controls (svg-only / dot buttons).
    element.querySelectorAll(
      'button.capability-carousel-btn, button.rc-nav-btn, button.platforms-carousel-dot',
    ).forEach((btn) => btn.remove());
    element.querySelectorAll('button').forEach((btn) => {
      if (!btn.textContent.trim() && btn.querySelector('svg') && !btn.querySelector('img')) btn.remove();
    });

    // Tracking / editor attributes.
    element.querySelectorAll('[data-sanity-edit-target], [data-sanity-edit-field], [data-nosnippet], [data-region]').forEach((el) => {
      el.removeAttribute('data-sanity-edit-target');
      el.removeAttribute('data-sanity-edit-field');
      el.removeAttribute('data-nosnippet');
      el.removeAttribute('data-region');
    });

    // Default-content images served through the Next.js optimizer: point them at
    // the original cdn.sanity.io asset (parsers already do this for block images).
    element.querySelectorAll('img').forEach((img) => {
      const src = img.getAttribute('src');
      if (!src || !src.includes('/_next/image')) return;
      try {
        const orig = new URL(src, 'https://www.gspann.com').searchParams.get('url');
        if (orig) {
          img.setAttribute('src', new URL(orig, 'https://www.gspann.com').href);
          img.removeAttribute('srcset');
        }
      } catch (e) {
        // keep original src
      }
    });
  }
}
