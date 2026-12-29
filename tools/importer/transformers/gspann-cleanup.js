/* eslint-disable */
/* global WebImporter */

/**
 * GSPANN cleanup transformer.
 *
 * beforeTransform: removals only (catalog selectors were captured with the
 * site chrome in place, so header/footer must still exist at this point).
 *   1. Replay template.pageCleanup selectors for the current page, in order.
 *      Each selector must match exactly one element; otherwise it is skipped.
 *   2. Apply catalog cleanup.rules[] outside <main> for pages that are not
 *      listed in the catalog per-page cleanup (listed pages already got their
 *      per-page selectors replayed in step 1).
 *   3. Remove the CookieHub consent banner region (div.ch2).
 *
 * afterTransform: remove site chrome (header nav, footer, mobile menu,
 * skip link, scripts/noscript/iframes/styles/links) and tracking attributes.
 * HTML comments are preserved (XWalk field hints).
 */

// From migration-work/catalog-template.json cleanup.rules[]
const CATALOG_RULES = ['[role="dialog"]'];
// From migration-work/catalog-template.json cleanup.pages (pages with per-page cleanup)
const CATALOG_LISTED_PAGES = ['https://www.gspann.com/services/digital-commerce'];

function normalizeUrl(url) {
  if (!url) return '';
  try {
    const u = new URL(url);
    const path = u.pathname.replace(/\.html?$/, '').replace(/\/+$/, '') || '/';
    return `${u.hostname.replace(/^www\./, '')}${path}`.toLowerCase();
  } catch (e) {
    return String(url).split(/[?#]/)[0].replace(/\/+$/, '').toLowerCase();
  }
}

function candidateUrls(document, payload) {
  const urls = [];
  const params = (payload && payload.params) || {};
  if (params.originalURL) urls.push(params.originalURL);
  if (payload && payload.url) urls.push(payload.url);
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical && canonical.getAttribute('href')) urls.push(canonical.getAttribute('href'));
  const ogUrl = document.querySelector('meta[property="og:url"]');
  if (ogUrl && ogUrl.getAttribute('content')) urls.push(ogUrl.getAttribute('content'));
  try {
    if (typeof window !== 'undefined' && window.location) urls.push(window.location.href);
  } catch (e) { /* ignore */ }
  return urls.map(normalizeUrl).filter(Boolean);
}

function findPageKey(keys, document, payload) {
  const candidates = candidateUrls(document, payload);
  return keys.find((k) => candidates.includes(normalizeUrl(k)));
}

function safeQueryAll(root, selector) {
  try {
    return [...root.querySelectorAll(selector)];
  } catch (e) {
    return [];
  }
}

export default function transform(hookName, element, payload) {
  const document = (payload && payload.document) || element.ownerDocument || element;
  const template = (payload && payload.template) || {};

  if (hookName === 'beforeTransform') {
    // 1. Replay per-page cleanup selectors.
    const pageCleanup = template.pageCleanup || {};
    const pageKey = findPageKey(Object.keys(pageCleanup), document, payload);
    if (pageKey) {
      (pageCleanup[pageKey] || []).forEach((selector) => {
        const matches = safeQueryAll(document, selector);
        if (matches.length === 1) matches[0].remove();
      });
    }

    // 2. Catalog rules, outside main, only for pages not listed in the catalog.
    const listedKey = findPageKey(CATALOG_LISTED_PAGES, document, payload);
    if (!listedKey) {
      CATALOG_RULES.forEach((rule) => {
        safeQueryAll(document, rule).forEach((el) => {
          if (el.isConnected && !el.closest('main')) el.remove();
        });
      });
    }

    // 3. CookieHub consent banner region.
    safeQueryAll(document, 'div.ch2').forEach((el) => {
      if (el.isConnected && !el.closest('main')) el.remove();
    });

    // 4. The capability carousel renders only its active slide; every slide is in the
    // Next.js flight data (<script> self.__next_f.push). The importer strips <script>
    // before transform, so stash the "offerings" arrays on the carousel as an attribute
    // (attributes survive) for the carousel-services parser. No DOM is removed or moved.
    const carousel = document.querySelector('div.capability-carousel');
    if (carousel && !carousel.hasAttribute('data-excat-offerings')) {
      const re = /self\.__next_f\.push\(\[1,\s*"((?:[^"\\]|\\.)*)"\]\)/g;
      let flight = '';
      safeQueryAll(document, 'script').forEach((script) => {
        const text = script.textContent || '';
        if (text.indexOf('__next_f') === -1) return;
        re.lastIndex = 0;
        let m = re.exec(text);
        while (m) {
          try { flight += JSON.parse(`"${m[1]}"`); } catch (e) { /* skip malformed chunk */ }
          m = re.exec(text);
        }
      });
      const found = [];
      const marker = '"offerings":[';
      let from = 0;
      let idx = flight.indexOf(marker, from);
      while (idx !== -1) {
        const start = idx + marker.length - 1;
        let depth = 0;
        let inStr = false;
        let end = -1;
        for (let i = start; i < flight.length; i += 1) {
          const ch = flight[i];
          if (inStr) {
            if (ch === '\\') i += 1;
            else if (ch === '"') inStr = false;
          } else if (ch === '"') inStr = true;
          else if (ch === '[') depth += 1;
          else if (ch === ']') {
            depth -= 1;
            if (depth === 0) { end = i; break; }
          }
        }
        if (end === -1) break;
        try {
          const arr = JSON.parse(flight.slice(start, end + 1));
          if (Array.isArray(arr) && arr.length && arr[0] && arr[0].title) found.push(arr);
        } catch (e) { /* try next occurrence */ }
        from = end + 1;
        idx = flight.indexOf(marker, from);
      }
      if (found.length) carousel.setAttribute('data-excat-offerings', JSON.stringify(found));
    }
  }

  if (hookName === 'afterTransform') {
    WebImporter.DOMUtils.remove(element, [
      'nav.navbar',
      'footer.footer',
      'header',
      'div.mobile-menu-overlay',
      'div.mobile-menu-backdrop',
      'button.mobile-menu-toggle',
      'div.mobile-nav-actions',
      'a.skip-to-main',
      'div.ch2',
      // decorative divider inside #services; would otherwise open a spurious section
      'hr.capabilities-divider',
      // visually hidden SEO summaries (screen-reader only), not page content
      'section.ai-summary-section.sr-only',
      'section.key-takeaways-section.sr-only',
      'script',
      'noscript',
      'iframe',
      'style',
      'link',
    ]);

    // Strip tracking / framework attributes.
    element.querySelectorAll('[data-sanity-edit-target], [data-nscript], [data-nosnippet], [onclick]').forEach((el) => {
      el.removeAttribute('data-sanity-edit-target');
      el.removeAttribute('data-nscript');
      el.removeAttribute('data-nosnippet');
      el.removeAttribute('onclick');
    });
  }
}
