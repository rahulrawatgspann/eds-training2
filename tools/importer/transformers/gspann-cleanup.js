/* eslint-disable */
/* global WebImporter */

const ORIGIN = 'https://www.gspann.com';

// Catalog-wide cleanup rules (catalog-template.json cleanup.rules[]).
const CATALOG_RULES = ['[role="dialog"]'];

function normalizeUrl(u) {
  try {
    const url = new URL(u);
    return `${url.origin}${url.pathname.replace(/\/+$/, '')}`;
  } catch (e) {
    return (u || '').replace(/[?#].*$/, '').replace(/\/+$/, '');
  }
}

function getPageUrl(document, payload) {
  if (payload && payload.url) return payload.url;
  if (payload && payload.params && payload.params.originalURL) return payload.params.originalURL;
  try {
    return document.location ? document.location.href : '';
  } catch (e) {
    return '';
  }
}

function findPageCleanup(template, pageUrl) {
  const pc = (template && template.pageCleanup) || {};
  const target = normalizeUrl(pageUrl);
  const key = Object.keys(pc).find((k) => normalizeUrl(k) === target);
  if (key) return pc[key];
  // Fallback: if the template has a single page entry, use it (local cleaned.html runs).
  const keys = Object.keys(pc);
  if (!pageUrl || /^(about|file):/.test(pageUrl)) {
    if (keys.length === 1) return pc[keys[0]];
  }
  return null;
}

function unwrapNextImage(src) {
  if (!src) return src;
  try {
    const url = new URL(src, ORIGIN);
    if (!url.pathname.startsWith('/_next/image')) return src;
    const inner = url.searchParams.get('url');
    if (!inner) return src;
    return new URL(inner, ORIGIN).href;
  } catch (e) {
    return src;
  }
}


// Counters (metrics, agentic stats) animate from 0 when scrolled into view, so the live DOM can hold
// an in-between number. The final value sits in the Next.js RSC payload
// ({"label":"<label>","suffix":"+","value":20}) in inline scripts, which exist only before transform.
function stampFinalCounterValues(element) {
  const scripts = Array.from(element.ownerDocument.querySelectorAll('script'))
    .map((s) => s.textContent || '')
    .filter((t) => t.includes('value'));
  if (!scripts.length) return;
  const norm = (t) => t.replace(/\\"/g, '"');
  const texts = scripts.map(norm);
  element.querySelectorAll('.metric-item, .agentic-stat-card').forEach((item) => {
    const num = item.querySelector('.metric-value, .agentic-stat-number');
    const label = item.querySelector('.metric-label, .agentic-stat-label');
    if (!num || !label) return;
    const key = label.textContent.trim().slice(0, 60);
    if (!key) return;
    for (let i = 0; i < texts.length; i += 1) {
      const at = texts[i].indexOf(key);
      if (at >= 0) {
        const tail = texts[i].slice(at, at + 600);
        const m = tail.match(/"value"\s*:\s*"?([\d.]+)/);
        if (m) { num.setAttribute('data-final-value', m[1]); return; }
      }
    }
  });
}

export default function transform(hookName, element, payload) {
  const document = (payload && payload.document) || element.ownerDocument;
  const template = (payload && payload.template) || {};

  if (hookName === 'beforeTransform') {
    // 0. Record final counter values while the inline scripts still exist.
    try { stampFinalCounterValues(element); } catch (e) { /* keep DOM values */ }

    // 1. Replay page-specific cleanup selectors (only unique matches).
    const pageUrl = getPageUrl(document, payload);
    const selectors = findPageCleanup(template, pageUrl);
    if (Array.isArray(selectors)) {
      selectors.forEach((sel) => {
        let matches;
        try {
          matches = element.querySelectorAll(sel);
        } catch (e) {
          return;
        }
        if (matches.length === 1) matches[0].remove();
      });
    }

    // 2. Catalog-wide rules, outside main content only.
    const main = element.querySelector('#main-content, main');
    CATALOG_RULES.forEach((rule) => {
      element.querySelectorAll(rule).forEach((el) => {
        if (main && (main === el || main.contains(el) || el.contains(main))) return;
        el.remove();
      });
    });
  }

  if (hookName === 'afterTransform') {
    // Site chrome and widgets.
    WebImporter.DOMUtils.remove(element, [
      'nav.navbar',
      'a[href="#main-content"]',
      // Visually hidden (clip: rect(0 0 0 0)) SEO "key takeaways" summary, not shown to visitors.
      'section.key-takeaways-section',
      'section.ai-summary-section',
      'footer.footer',
      'div.ch2',
      '#ch2-dialog',
      'div.mobile-menu-overlay',
      'div.mobile-menu-backdrop',
      'div.rc-nav-inline',
      'style',
      'script',
      'noscript',
      'link',
      'iframe',
    ]);

    // Unwrap Next.js image optimizer URLs.
    element.querySelectorAll('img').forEach((img) => {
      const src = img.getAttribute('src');
      const unwrapped = unwrapNextImage(src);
      if (unwrapped && unwrapped !== src) img.setAttribute('src', unwrapped);
      if (img.hasAttribute('srcset')) {
        const srcset = img.getAttribute('srcset');
        if ((!src || src.startsWith('data:')) && srcset) {
          const first = srcset.split(',')[0].trim().split(/\s+/)[0];
          const u = unwrapNextImage(first);
          if (u) img.setAttribute('src', u);
        }
        img.removeAttribute('srcset');
      }
      img.removeAttribute('sizes');
    });
    element.querySelectorAll('picture source[srcset]').forEach((source) => {
      source.remove();
    });
  }
}
