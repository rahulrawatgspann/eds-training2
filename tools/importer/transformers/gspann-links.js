/* eslint-disable */
/* global WebImporter */

/**
 * GSPANN links: the migrated pages live under /index/bhanu in the new site
 * (AEM author /content/eds-training-2/index/bhanu). Links to a migrated page
 * point at its new path; links to any other gspann.com page stay absolute so
 * they keep working until those pages are migrated too.
 */
const SOURCE_ORIGIN = 'https://www.gspann.com';
const TARGET_ROOT = '/index/bhanu';
const HOME_SLUG = 'home';
const SOURCE_HOSTS = ['www.gspann.com', 'gspann.com'];
const MIGRATED = new Set([
  '',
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

function rewrite(href) {
  if (!href) return href;
  const trimmed = href.trim();
  // In-page "talk to us" anchors point at a section id that doesn't exist after import.
  if (/^#(connect|contact)$/i.test(trimmed)) return `${TARGET_ROOT}/contact`;
  if (/^(#|mailto:|tel:|javascript:|data:)/i.test(trimmed)) return href;
  // already a new-site path (set by a parser or the button rule above)
  if (trimmed === TARGET_ROOT || trimmed.startsWith(`${TARGET_ROOT}/`)) return href;
  let u;
  try { u = new URL(trimmed, SOURCE_ORIGIN); } catch (e) { return href; }
  if (!SOURCE_HOSTS.includes(u.hostname)) return href;
  const path = u.pathname.replace(/\/$/, '').replace(/\.html?$/, '');
  if (MIGRATED.has(path) && !u.search) {
    return `${TARGET_ROOT}${path === '' ? `/${HOME_SLUG}` : path}${u.hash}`;
  }
  return `${SOURCE_ORIGIN}${u.pathname}${u.search}${u.hash}`;
}

// eslint-disable-next-line no-unused-vars
export default function transform(hookName, element, payload) {
  if (hookName !== 'afterTransform') return;
  // CTA <button>s outside forms (e.g. about page "Contact Us") open the contact
  // modal on the source; on the new site they link to the contact page.
  const doc = element.ownerDocument || payload?.document;
  element.querySelectorAll('button.btn').forEach((btn) => {
    if (btn.closest('form') || !doc) return;
    const text = (btn.textContent || '').replace(/\s+/g, ' ').trim();
    if (!text) return;
    const a = doc.createElement('a');
    a.href = `${TARGET_ROOT}/contact`;
    a.textContent = text;
    const p = doc.createElement('p');
    p.appendChild(a);
    btn.replaceWith(p);
  });
  element.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href');
    const next = rewrite(href);
    if (next !== href) a.setAttribute('href', next);
  });
}
