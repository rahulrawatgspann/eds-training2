/* eslint-disable */
/* global WebImporter */

/**
 * GSPANN cleanup transformer.
 *
 * beforeTransform: catalog-driven removals only
 *   1. replay payload.template.pageCleanup[<current page>] selectors in order
 *      (remove when exactly one element matches; skip none / several)
 *   2. catalog cleanup rules (catalog-template.json cleanup.rules[]) outside <main>,
 *      only for pages NOT listed in catalog cleanup.pages
 *
 * afterTransform: site chrome removal + Next.js image unwrapping.
 */

const SITE_ORIGIN = 'https://www.gspann.com';

// From migration-work/catalog-template.json -> cleanup
const CATALOG_CLEANUP_RULES = ['[role="dialog"]'];
const CATALOG_LISTED_PAGES = ['https://www.gspann.com'];

function normalizeUrl(url) {
  if (!url) return '';
  try {
    const u = new URL(url, SITE_ORIGIN);
    let path = u.pathname.replace(/\/+$/, '');
    if (path === '/index' || path === '/index.html') path = '';
    return `${u.origin}${path}`.toLowerCase();
  } catch (e) {
    return String(url).split(/[?#]/)[0].replace(/\/+$/, '').toLowerCase();
  }
}

function getPageUrl(payload) {
  const params = (payload && payload.params) || {};
  return params.originalURL || (payload && payload.url) || '';
}

function getPageCleanup(template, pageUrl) {
  const map = (template && template.pageCleanup) || {};
  const keys = Object.keys(map);
  if (!keys.length) return [];
  if (!pageUrl) {
    // No URL available (e.g. local validation): only safe when a single page is listed.
    return keys.length === 1 ? map[keys[0]] : [];
  }
  const target = normalizeUrl(pageUrl);
  const key = keys.find((k) => normalizeUrl(k) === target);
  return key ? map[key] : [];
}

function isListedCatalogPage(pageUrl) {
  if (!pageUrl) return true; // unknown page: be conservative, do not apply generic rules
  const target = normalizeUrl(pageUrl);
  return CATALOG_LISTED_PAGES.some((p) => normalizeUrl(p) === target);
}

function decodeNextImageUrl(value) {
  if (!value) return null;
  const first = value.trim().split(',')[0].trim().split(/\s+/)[0];
  if (!first || !/(^|\/)_next\/image\?/.test(first)) return null;
  try {
    const u = new URL(first.replace(/&amp;/g, '&'), SITE_ORIGIN);
    const inner = u.searchParams.get('url');
    if (!inner) return null;
    return new URL(inner, SITE_ORIGIN).href;
  } catch (e) {
    return null;
  }
}

function fixNextImages(element) {
  element.querySelectorAll('img').forEach((img) => {
    const decoded = decodeNextImageUrl(img.getAttribute('src'))
      || decodeNextImageUrl(img.getAttribute('srcset'));
    if (!decoded) return;
    img.setAttribute('src', decoded);
    ['srcset', 'sizes', 'data-nimg', 'style', 'loading', 'decoding', 'fetchpriority']
      .forEach((a) => img.removeAttribute(a));
  });
  // <picture><source srcset="/_next/image..."> wrappers
  element.querySelectorAll('picture source[srcset]').forEach((source) => {
    const decoded = decodeNextImageUrl(source.getAttribute('srcset'));
    if (decoded) source.setAttribute('srcset', decoded);
  });
}

export default function transform(hookName, element, payload) {
  const document = (payload && payload.document) || element.ownerDocument;
  const template = payload && payload.template;
  const pageUrl = getPageUrl(payload);

  if (hookName === 'beforeTransform') {
    // 1. Per-page catalog cleanup, replayed in order.
    getPageCleanup(template, pageUrl).forEach((selector) => {
      let matches;
      try {
        matches = document.querySelectorAll(selector);
      } catch (e) {
        return;
      }
      if (matches.length === 1) matches[0].remove();
    });

    // 2. Generic catalog rules, outside <main>, only on pages not listed in the catalog.
    if (!isListedCatalogPage(pageUrl)) {
      CATALOG_CLEANUP_RULES.forEach((selector) => {
        let matches;
        try {
          matches = document.querySelectorAll(selector);
        } catch (e) {
          return;
        }
        matches.forEach((el) => {
          if (!el.closest('main')) el.remove();
        });
      });
    }

    // 3. Count-up counters render "0" (or a mid-animation number) until they finish animating. The real value is only in the
    // Next.js flight payload (<script>), which the importer drops before parsers run, so store
    // it on the counter as data-value now (attributes survive; nothing is removed or moved).
    const flight = [...document.querySelectorAll('script')]
      .map((s) => s.textContent || '')
      .filter((t) => t.includes('"value'))
      .join('\n');
    if (flight) {
      document.querySelectorAll('.metric-value, .agentic-stat-number, .impact-number, .stat-value').forEach((numEl) => {
        if (numEl.hasAttribute('data-value')) return;
        // the counter may be at 0 or mid-animation when the page is read: always use the data
        const item = numEl.closest('.metric-item, .agentic-stat-card, .impact-metric-item, .stat-item');
        const labelEl = item && item.querySelector('.metric-label, .agentic-stat-label, .impact-label, .stat-label');
        const label = labelEl ? labelEl.textContent.trim() : '';
        if (!label) return;
        const key = label.slice(0, 40).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const m = flight.match(new RegExp(`${key}[^{}]*?value\\\\*"\\s*:\\s*([0-9][0-9.,]*)`));
        if (m) numEl.setAttribute('data-value', m[1]);
      });
    }
  }

  if (hookName === 'afterTransform') {
    // Site chrome and non-authorable widgets.
    WebImporter.DOMUtils.remove(element, [
      'body > nav.navbar',
      'nav.navbar',
      'body > footer.footer',
      'footer.footer',
      'div.ch2',
      '[class^="ch2-"]',
      '#ch2-dialog',
      'div.mobile-menu-overlay',
      'div.mobile-menu-backdrop',
      'div.mobile-nav-actions',
      'a.skip-to-main',
      // visually hidden (1px clipped) SEO / AI-summary text, not visible page content
      'section.key-takeaways-section',
      'section.ai-summary-section',
      // policy hero description / effective date: present in markup but display:none on the source
      'p.policy-hero-description',
      'p.policy-effective-date',
      'script',
      'style',
      'noscript',
      'link',
      // tracker iframes only (keep authorable embeds such as videos)
      'iframe[src*="googletagmanager"]',
      'iframe[src*="doubleclick"]',
      'iframe[src*="facebook.com/tr"]',
      'iframe[src*="linkedin"]',
      'iframe[src*="bat.bing"]',
      'iframe[src*="hotjar"]',
      'iframe[src*="consentmanager"]',
      'iframe[style*="display: none"]',
      'iframe[style*="display:none"]',
      'iframe[width="0"]',
      'iframe[height="0"]',
    ]);

    // "Contact Us" CTA buttons open the contact modal on the source: author them as links
    // to the contact page (the links transformer then points them at the migrated page).
    element.querySelectorAll('.about-cta-actions button').forEach((btn) => {
      const a = element.ownerDocument.createElement('a');
      a.href = 'https://www.gspann.com/contact';
      a.textContent = btn.textContent.trim();
      btn.replaceWith(a);
    });
    // CTA links each in their own paragraph so EDS decorates them as buttons.
    element.querySelectorAll('.about-cta-actions').forEach((wrap) => {
      [...wrap.querySelectorAll('a')].forEach((a) => {
        const p = element.ownerDocument.createElement('p');
        a.removeAttribute('class');
        if (a.previousElementSibling === null && wrap.firstElementChild === a) {
          const strong = element.ownerDocument.createElement('strong');
          strong.append(a.cloneNode(true));
          p.append(strong);
        } else {
          // secondary CTA: <em> link renders as the secondary button
          const em = element.ownerDocument.createElement('em');
          em.append(a.cloneNode(true));
          p.append(em);
        }
        wrap.parentNode.insertBefore(p, wrap);
      });
      wrap.remove();
    });

    // Highlighted word in CTA subtitles (white, 600 on the source): keep the emphasis as <strong>.
    element.querySelectorAll('span.cta-highlight').forEach((span) => {
      const strong = element.ownerDocument.createElement('strong');
      strong.textContent = span.textContent;
      span.replaceWith(strong);
    });

    // Next.js image optimizer wrappers -> original asset URLs.
    fixNextImages(element);

    // Tracking / framework attributes.
    element.querySelectorAll('[data-nosnippet], [data-region], [data-precedence]').forEach((el) => {
      ['data-nosnippet', 'data-region', 'data-precedence'].forEach((a) => el.removeAttribute(a));
    });
  }
}
