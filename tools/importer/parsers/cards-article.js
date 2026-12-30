/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-article (all option classes from one parser).
 * Variant class is decided from the source container:
 *  - div.agentic-ai-grid > .agentic-ai-card                  -> cards-article (accent-bar)   h3 + p
 *  - div.industries-grid > a.industry-card                    -> cards-article (image-link)   image + h4 + p + "Explore … →" link
 *  - div.rc-track > .rc-slide (resource-carousel-inline)      -> cards-article (carousel)     link + image + tag + h3 + p + "Read More →"
 *  - div.resources-grid with a featured card                  -> cards-article (featured-badge)
 *  - div.resources-grid (no featured card)                    -> cards-article
 *  - div.leadership-grid > .leader-card                       -> cards-article (light)        image + h3 + role + bio + CTA
 *  - div.sol-limits > article.sol-limit-card                  -> cards-article (top-border)   tag/heading + text/list
 * Model (blocks/cards-article/_cards-article.json): card rows, cell 1 image(+imageAlt),
 * cell 2 richtext `text`. Decorator: "Featured" paragraph = badge, paragraph before the
 * heading = tag, trailing link-only paragraph = CTA.
 */
const ITEM_SELECTORS = [
  '.rc-slide',
  '.agentic-ai-card',
  'a.industry-card',
  'article.resource-card',
  '.leader-card',
  '.sol-limit-card',
];
const TAG_SELECTOR = '.resource-type-badge, .sol-pkg-tag, .card-tag, .tag';
const BADGE_SELECTOR = '.featured-pill-badge';
const CTA_SELECTOR = '.industry-link, .resource-card-readmore, .leader-contact-link, .card-cta';
const DATE_SELECTOR = '.resource-card-date, time, .date';
// Fallback target for CTA <button>s that have no href on the source (e.g. "Get In Touch").
const CONTACT_PATH = '/contact';

function has(element, sel) {
  return element.matches(sel) || !!element.querySelector(sel);
}

function variantOf(element) {
  if (has(element, '.agentic-ai-grid, .agentic-ai-card')) return 'accent-bar';
  if (has(element, '.industries-grid, .industry-card')) return 'image-link';
  if (has(element, '.rc-track, .rc-slide') || element.closest('.resource-carousel-inline')) return 'carousel';
  if (has(element, '.leadership-grid, .leader-card')) return 'light';
  if (has(element, '.sol-limits, .sol-limit-card')) return 'top-border';
  if (has(element, '.resource-card-featured, .featured-pill-badge')) return 'featured-badge';
  return null;
}

function clean(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

function findItems(element) {
  for (const sel of ITEM_SELECTORS) {
    const found = [...element.querySelectorAll(sel)];
    if (found.length) return found;
  }
  return [...element.children];
}

function textPara(document, text) {
  const p = document.createElement('p');
  p.textContent = text;
  return p;
}

function linkPara(document, href, text) {
  const p = document.createElement('p');
  const a = document.createElement('a');
  a.href = href;
  a.textContent = text;
  p.appendChild(a);
  return p;
}

export default function parse(element, { document }) {
  const cells = [];

  findItems(element).forEach((item) => {
    const used = new Set();
    const nodes = [];

    // Card link: the item itself, or a wrapping/inner anchor
    const linkEl = item.matches('a[href]')
      ? item
      : (item.querySelector('a[href]') || item.closest('a[href]'));
    const href = linkEl ? linkEl.getAttribute('href') : '';

    // Featured badge (decorator recognises a paragraph reading "Featured")
    const badge = item.querySelector(BADGE_SELECTOR);
    if (badge && clean(badge.textContent)) {
      nodes.push(textPara(document, clean(badge.textContent)));
      used.add(badge);
    }

    // Eyebrow tag before the heading
    const tag = item.querySelector(TAG_SELECTOR);
    if (tag && clean(tag.textContent)) {
      nodes.push(textPara(document, clean(tag.textContent)));
      used.add(tag);
    }

    // Heading (keep source level)
    const headingEl = item.querySelector('h1, h2, h3, h4, h5, h6');
    if (headingEl && clean(headingEl.textContent)) {
      const h = document.createElement(headingEl.tagName.toLowerCase());
      h.textContent = clean(headingEl.textContent);
      nodes.push(h);
      used.add(headingEl);
    }

    // Body: paragraphs and lists in document order (role, bio, description, excerpt)
    item.querySelectorAll('p, ul, ol').forEach((el) => {
      if (used.has(el) || el.closest(CTA_SELECTOR) || el.closest('ul, ol') !== (el.matches('ul, ol') ? el : null)) return;
      if (el.matches('ul, ol')) {
        const list = document.createElement(el.tagName.toLowerCase());
        el.querySelectorAll(':scope > li').forEach((li) => {
          const t = clean(li.textContent);
          if (!t) return;
          const nli = document.createElement('li');
          nli.textContent = t;
          list.appendChild(nli);
        });
        if (list.children.length) nodes.push(list);
      } else if (clean(el.textContent)) {
        nodes.push(textPara(document, clean(el.textContent)));
      }
    });

    // Optional date
    const date = item.querySelector(DATE_SELECTOR);
    if (date && clean(date.textContent)) nodes.push(textPara(document, clean(date.textContent)));

    // CTA: visible link label on the source; card-level href. Buttons without href
    // fall back to the contact page.
    const ctaEl = item.querySelector(CTA_SELECTOR);
    const ctaText = clean(ctaEl && ctaEl.textContent);
    if (ctaText) {
      const ctaHref = (ctaEl.matches('a[href]') && ctaEl.getAttribute('href')) || href || CONTACT_PATH;
      nodes.push(linkPara(document, ctaHref, ctaText));
    } else if (href) {
      // No visible CTA label (link is the card overlay): rebuild the link on the title
      const title = nodes.find((n) => /^H[1-6]$/.test(n.tagName));
      if (title) {
        const a = document.createElement('a');
        a.href = href;
        a.textContent = title.textContent;
        title.textContent = '';
        title.appendChild(a);
      }
    }

    // Image cell
    let imageCell = '';
    const srcImg = item.querySelector('img');
    if (srcImg) {
      const img = document.createElement('img');
      img.src = srcImg.getAttribute('src') || srcImg.src;
      img.alt = srcImg.getAttribute('alt') || '';
      imageCell = document.createDocumentFragment();
      imageCell.appendChild(document.createComment(' field:image '));
      imageCell.appendChild(img);
    }

    let textCell = '';
    if (nodes.length) {
      textCell = document.createDocumentFragment();
      textCell.appendChild(document.createComment(' field:text '));
      nodes.forEach((n) => textCell.appendChild(n));
    }

    if (imageCell || textCell) cells.push([imageCell, textCell]);
  });

  const variant = variantOf(element);
  const name = variant ? `cards-article (${variant})` : 'cards-article';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
