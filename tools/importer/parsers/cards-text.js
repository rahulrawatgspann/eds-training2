/* eslint-disable */
/* global WebImporter */

/**
 * Parser: cards-text
 * Sources:
 *   section.agentic-ai-section div.agentic-ai-grid (div.agentic-ai-card: h3 + p)        -> cards-text (accent-border)
 *   section.industries-section div.industries-grid (a.industry-card: img, h4, p, link)   -> cards-text (locations)
 *   #solutions div.offerings-grid (div.offering-card: inline svg, h3, p) [landing]      -> cards-text (accent-border)
 *     (inline path SVG icons have no named icon / block support and are dropped)
 *   section.headquarters-section div.headquarters-grid (div.headquarters-card) [contact]  -> cards-text (headquarters)
 *     (inline building SVG carried as ":building:")
 *   section.regional-offices-section / section.delivery-centers-section div.offices-grid
 *     (div.office-card: h3 city, company, subtitle, address, tel:, directions) [contact] -> cards-text (offices)
 * Item model fields: image (reference), text (richtext)
 * One row per card: [image | text] (image cell left empty when the card has no <img>)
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
  if (element.matches('.agentic-ai-grid') || element.closest('.agentic-ai-section')) return 'accent-border';
  if (element.matches('.offerings-grid')) return 'accent-border';
  if (element.matches('.industries-grid') || element.closest('.industries-section')) return 'locations';
  if (element.matches('.headquarters-grid') || element.closest('.headquarters-section')) return 'headquarters';
  if (element.matches('.offices-grid')
    || element.closest('.regional-offices-section, .delivery-centers-section')) return 'offices';
  return null;
}

// Link text without the trailing arrow glyph (<span class="arrow">→</span>)
function linkLabel(a) {
  const clone = a.cloneNode(true);
  clone.querySelectorAll('.arrow').forEach((el) => el.remove());
  return clone.textContent.replace(/\s+/g, ' ').replace(/[\s→]+$/, '').trim();
}

/**
 * Contact page location cards (div.headquarters-card / div.office-card / div.delivery-card):
 * [:building: icon (hq only)], h3, company p, optional "(Formerly …)" p, address lines as
 * paragraphs, optional tel: link, "Get Directions" link (each link in its own paragraph).
 */
function locationText(document, card) {
  const nodes = [];
  if (card.matches('.headquarters-card') && card.querySelector('.hq-icon svg')) {
    const ip = document.createElement('p');
    ip.textContent = ':building:';
    nodes.push(ip);
  }
  const heading = card.querySelector('h1, h2, h3, h4, h5, h6');
  if (heading && heading.textContent.trim()) {
    const h = document.createElement(heading.tagName.toLowerCase());
    h.textContent = heading.textContent.trim();
    nodes.push(h);
  }
  card.querySelectorAll('p').forEach((p) => {
    if (!p.textContent.trim()) return;
    const np = document.createElement('p');
    np.textContent = p.textContent.replace(/\s+/g, ' ').trim();
    nodes.push(np);
  });
  card.querySelectorAll('a[href]').forEach((src) => {
    const label = linkLabel(src);
    if (!label) return;
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = src.getAttribute('href');
    a.textContent = label;
    p.append(a);
    nodes.push(p);
  });
  return nodes;
}

export default function parse(element, { document }) {
  const cells = [];

  let cards = [...element.querySelectorAll(
    ':scope > .agentic-ai-card, :scope > .industry-card, :scope > .offering-card, '
    + ':scope > .headquarters-card, :scope > .office-card, :scope > .contact-option-card',
  )];
  // fallback: any direct child is a card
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

    if (card.matches('.headquarters-card, .office-card')) {
      const locNodes = locationText(document, card);
      if (locNodes.length) cells.push([imageCell, withHint(document, 'text', locNodes)]);
      return;
    }

    const textNodes = [];
    const heading = card.querySelector('h1, h2, h3, h4, h5, h6');
    // Inline offering icon (exported to /icons/offering-<title-slug>.svg): carried as ":name:"
    if (!imageCell && card.matches('.offering-card') && card.querySelector('.offering-icon svg') && heading) {
      const slug = heading.textContent.trim().toLowerCase().replace(/&/g, 'and')
        .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);
      if (slug) {
        const ip = document.createElement('p');
        ip.textContent = `:offering-${slug}:`;
        textNodes.push(ip);
      }
    }
    if (heading && heading.textContent.trim()) {
      const h = document.createElement(heading.tagName.toLowerCase());
      h.textContent = heading.textContent.trim();
      textNodes.push(h);
    }
    card.querySelectorAll('p').forEach((p) => {
      if (!p.textContent.trim()) return;
      const np = document.createElement('p');
      np.textContent = p.textContent.trim();
      textNodes.push(np);
    });
    card.querySelectorAll('ul, ol').forEach((list) => textNodes.push(list.cloneNode(true)));

    // Card-level link: whole card is an <a> (industries) or contains a link
    const href = card.tagName === 'A' ? card.getAttribute('href')
      : (card.querySelector('a[href]') && card.querySelector('a[href]').getAttribute('href'));
    if (href) {
      const labelEl = card.querySelector('.industry-link') || card.querySelector('a[href]');
      const label = (labelEl && labelEl.textContent.trim()) || (heading ? heading.textContent.trim() : href);
      const p = document.createElement('p');
      const a = document.createElement('a');
      a.href = href;
      a.textContent = label;
      p.append(a);
      textNodes.push(p);
    }

    if (!imageCell && !textNodes.length) return;
    cells.push([imageCell, textNodes.length ? withHint(document, 'text', textNodes) : '']);
  });

  const variant = getVariant(element);
  const name = variant ? `cards-text (${variant})` : 'cards-text';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
