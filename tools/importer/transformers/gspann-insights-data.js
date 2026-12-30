/* eslint-disable */
/* global WebImporter */

/**
 * Insights listing: the source renders 12 cards and loads the rest (274 in all)
 * on scroll from data already in the page (Next.js flight payload,
 * self.__next_f.push scripts). The importer removes <script> elements before
 * transform, so this transformer reads that data in beforeTransform (run during
 * preprocess) and stores it on the resources grid as data-excat-insights, which
 * survives into transform. The cards-insights-listing parser then adds a card
 * for every insight the grid does not already show.
 *
 * Stored per insight: { href, title, excerpt, image, alt, type }. Titles can hold
 * markup such as <br> (the source renders it); it becomes a space. The source shows
 * the "Featured" pill only on the pinned cards it renders first, so it is not stored.
 */
const ATTR = 'data-excat-insights';

function flightText(document) {
  let text = '';
  document.querySelectorAll('script').forEach((script) => {
    const m = (script.textContent || '').match(/^\s*self\.__next_f\.push\((\[[\s\S]*\])\)\s*;?\s*$/);
    if (!m) return;
    try {
      const chunk = JSON.parse(m[1]);
      if (typeof chunk[1] === 'string') text += chunk[1];
    } catch (e) { /* not a data chunk */ }
  });
  return text;
}

// React flight strings that start with "$" are escaped as "$$".
const plain = (text) => (text || '').replace(/^\$\$/, '$').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

const isInsight = (o) => o && typeof o === 'object' && typeof o.slug === 'string'
  && typeof o.title === 'string' && typeof o.type === 'string' && 'resourceType' in o;

function findInsights(text) {
  let best = [];
  const walk = (value) => {
    if (Array.isArray(value)) {
      if (value.length > best.length && value.every(isInsight)) best = value;
      value.forEach(walk);
    } else if (value && typeof value === 'object') {
      Object.values(value).forEach(walk);
    }
  };
  text.split('\n').forEach((line) => {
    if (line.indexOf('resourceType') === -1) return;
    const m = line.match(/^[0-9a-z]+:([\[{][\s\S]*)$/);
    if (!m) return;
    try { walk(JSON.parse(m[1])); } catch (e) { /* not JSON */ }
  });
  return best;
}

export default function transform(hookName, element, payload) {
  if (hookName !== 'beforeTransform') return;
  const document = (element && element.ownerDocument) || payload.document;
  const grid = document.querySelector('section.all-resources-section div.resources-grid');
  if (!grid || grid.hasAttribute(ATTR)) return;
  const insights = findInsights(flightText(document));
  if (!insights.length) return;
  const list = insights.map((o) => ({
    href: `/insights/${o.type}/${o.slug}`,
    title: plain(o.title),
    excerpt: plain(o.excerpt),
    image: o.image || '',
    alt: plain(o.imageAlt || o.title),
    type: o.type,
  }));
  grid.setAttribute(ATTR, JSON.stringify(list));
}
