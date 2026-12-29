/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cards-insights
 * Sources:
 *   section.leadership-section div.leadership-grid (div.leader-card: img, h3.leader-name,
 *     p.leader-title, p.leader-bio, <button> "Get In Touch" modal trigger)  -> cards-insights (light)
 *   Tolerant of article/insight teaser cards: optional tag/badge before the heading,
 *   excerpt paragraphs, and a card link (card is an <a> or contains an a[href]).
 * Card model fields: image (reference, imageAlt collapses), text (richtext)
 * One row per card: [image | text]
 * <button> elements (modal triggers without a URL) are not carried.
 */
function resolveImageSrc(src) {
  if (!src) return src;
  try {
    const u = new URL(src.replace(/&amp;/g, '&'), 'https://www.gspann.com');
    if (/\/_next\/image$/.test(u.pathname) && u.searchParams.get('url')) {
      return new URL(u.searchParams.get('url'), 'https://www.gspann.com').href;
    }
    return u.href;
  } catch (e) {
    return src;
  }
}

function withHint(document, name, nodes) {
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(` field:${name} `));
  (Array.isArray(nodes) ? nodes : [nodes]).forEach((n) => n && frag.appendChild(n));
  return frag;
}

function getVariant(element) {
  if (element.matches('.leadership-grid') || element.closest('.leadership-section')) return 'light';
  return null;
}

const HEADING = 'h1, h2, h3, h4, h5, h6';

export default function parse(element, { document }) {
  const cells = [];

  let cards = [...element.querySelectorAll(':scope > .leader-card')];
  if (!cards.length) cards = [...element.children];

  cards.forEach((card) => {
    let imageCell = '';
    const srcImg = card.querySelector('img');
    if (srcImg && srcImg.getAttribute('src')) {
      const img = document.createElement('img');
      img.src = resolveImageSrc(srcImg.getAttribute('src'));
      img.alt = srcImg.getAttribute('alt') || '';
      imageCell = withHint(document, 'image', img);
    }

    const textNodes = [];
    const heading = card.querySelector('.leader-name') || card.querySelector(HEADING);

    // Optional content-type tag / badge ahead of the heading (article teasers)
    const tag = card.querySelector('.tag, .badge, .category, .content-type, .card-tag, .insight-tag');
    if (tag && tag.textContent.trim() && !(heading && heading.contains(tag))) {
      const tp = document.createElement('p');
      tp.textContent = tag.textContent.trim();
      textNodes.push(tp);
    }

    if (heading && heading.textContent.trim()) {
      const h3 = document.createElement('h3');
      h3.textContent = heading.textContent.trim();
      textNodes.push(h3);
    }

    // Leader title / bio, or article excerpt paragraphs (skip tag, link-only and button text)
    card.querySelectorAll('p').forEach((p) => {
      if (tag && (p === tag || p.contains(tag) || tag.contains(p))) return;
      if (p.closest('button')) return;
      const text = p.textContent.trim();
      if (!text) return;
      const links = [...p.querySelectorAll('a[href]')];
      if (links.length && text === links.map((a) => a.textContent.trim()).join('')) return;
      const np = document.createElement('p');
      np.textContent = text;
      textNodes.push(np);
    });

    // Card link (none on leader cards: their CTA is a modal <button> without a URL)
    const linkEl = card.tagName === 'A' ? card : card.querySelector('a[href]');
    const href = linkEl && linkEl.getAttribute('href');
    if (href && !/^(javascript:|#$)/i.test(href)) {
      let label = '';
      if (card.tagName === 'A') {
        const labelEl = card.querySelector('.read-more, .card-link, .cta, [class*="link"]');
        label = labelEl ? labelEl.textContent.trim() : '';
      } else {
        label = linkEl.textContent.trim();
      }
      if (!label) label = heading ? heading.textContent.trim() : 'Read More';
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = href;
      a.textContent = label;
      p.append(a);
      textNodes.push(p);
    } else {
      // Leader "Get In Touch" opens the contact modal on the source: author it as the card's
      // call-to-action link to the contact page (the links transformer maps the URL).
      const contact = card.querySelector('button.leader-contact-link');
      if (contact && contact.textContent.trim()) {
        const p = document.createElement('p');
        const a = document.createElement('a');
        a.href = 'https://www.gspann.com/contact';
        a.textContent = contact.textContent.replace(/\s+/g, ' ').trim();
        p.append(a);
        textNodes.push(p);
      }
    }

    if (!imageCell && !textNodes.length) return;
    cells.push([imageCell, textNodes.length ? withHint(document, 'text', textNodes) : '']);
  });

  const variant = getVariant(element);
  const name = variant ? `cards-insights (${variant})` : 'cards-insights';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
