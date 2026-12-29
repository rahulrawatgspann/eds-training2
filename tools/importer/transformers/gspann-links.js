/* eslint-disable */
/* global WebImporter */

/**
 * Internal links.
 * - Pages migrated in this run point at their AEM content path
 *   (/content/eds-training-2/sai-alakunta-training/...). AEM Author resolves these, and
 *   Edge Delivery publishes them as /sai-alakunta-training/...
 * - Every other gspann.com page (not migrated yet: insights articles, services, ...) points
 *   at the live gspann.com URL, so visitors keep reaching it. A relative link such as
 *   /insights/blog/x would otherwise lead nowhere on the new site.
 */
const SITE_HOSTS = ['www.gspann.com', 'gspann.com'];
const LIVE_ORIGIN = 'https://www.gspann.com';
const CONTENT_ROOT = '/content/eds-training-2/sai-alakunta-training';
const MIGRATED = new Set([
  '/',
  '/about',
  '/contact',
  '/insights',
  '/privacy-policy',
  '/cookie-policy',
  '/csr-policy',
  '/information-security-policy',
  '/industries/retail-ecommerce',
  '/industries/manufacturing',
  '/industries/financial-services',
  '/industries/distribution-logistics',
]);
// links the import already pointed at the migrated pages
const MIGRATED_PREFIX = '/sai-alakunta-training';

function rewrite(href) {
  if (!href || href.startsWith('#') || /^(mailto|tel|javascript|data):/i.test(href)) return null;
  if (href.startsWith(CONTENT_ROOT) || href.startsWith('/content/dam/')) return null;
  let u;
  try {
    u = new URL(href, `${LIVE_ORIGIN}/`);
  } catch (e) {
    return null;
  }
  if (!SITE_HOSTS.includes(u.hostname)) return null;
  let path = u.pathname.replace(/\/$/, '').replace(/\.html?$/, '') || '/';
  if (path === MIGRATED_PREFIX || path.startsWith(`${MIGRATED_PREFIX}/`)) {
    path = path.slice(MIGRATED_PREFIX.length) || '/';
  }
  if (MIGRATED.has(path)) {
    const target = path === '/' ? `${CONTENT_ROOT}/index` : `${CONTENT_ROOT}${path}`;
    return `${target}${u.search}${u.hash}`;
  }
  return `${LIVE_ORIGIN}${u.pathname}${u.search}${u.hash}`;
}

// eslint-disable-next-line no-unused-vars
export default function transform(hookName, element, payload) {
  if (hookName !== 'afterTransform') return;
  element.querySelectorAll('a[href]').forEach((a) => {
    const next = rewrite(a.getAttribute('href'));
    if (next) a.setAttribute('href', next);
  });
}

export { rewrite };
