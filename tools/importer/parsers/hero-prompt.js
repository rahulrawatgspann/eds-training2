/* eslint-disable */
/* global WebImporter */

/**
 * Parser for hero-prompt.
 * Source: section.hero-section (gspann.com homepage).
 * Model (blocks/hero-prompt/_hero-prompt.json): image(+imageAlt), text (richtext),
 * placeholder (text), action(+actionText) (aem-content link).
 * Decorator row order: 1 background image, 2 text, 3 placeholder, 4 action link.
 */
const FULL_PLACEHOLDER = "What's next for your data, cloud, or commerce?";

function withHint(document, field, nodes) {
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(` field:${field} `));
  nodes.forEach((n) => frag.appendChild(n));
  return frag;
}

export default function parse(element, { document }) {
  const cells = [];
  // The mapped instance is the whole section; if a child (e.g. .hero-background)
  // is handed in, read from and replace the enclosing hero section instead.
  const root = (element.closest && element.closest('section.hero-section')) || element;

  // Row 1: background image
  const bg = root.querySelector('img.hero-bg-image, .hero-background img');
  if (bg) {
    const img = document.createElement('img');
    img.src = bg.getAttribute('src') || bg.src;
    img.alt = bg.getAttribute('alt') || '';
    cells.push([withHint(document, 'image', [img])]);
  } else {
    cells.push(['']);
  }

  // Row 2: text (eyebrow, heading, intro)
  const textNodes = [];
  const tag = root.querySelector('.hero-tag');
  if (tag && tag.textContent.trim()) {
    const p = document.createElement('p');
    p.textContent = tag.textContent.trim();
    textNodes.push(p);
  }
  const heading = root.querySelector('h1, .hero-title');
  if (heading) {
    const h1 = document.createElement('h1');
    h1.textContent = heading.textContent.trim();
    textNodes.push(h1);
  }
  const desc = root.querySelector('p.hero-description');
  if (desc) {
    const p = document.createElement('p');
    p.textContent = desc.textContent.trim();
    textNodes.push(p);
  }
  cells.push([textNodes.length ? withHint(document, 'text', textNodes) : '']);

  // Row 3: prompt placeholder. The live input runs a typewriter animation that
  // cycles phrases ("What's next f…", "How can we help?"), so the captured
  // attribute is a random frame. Use the canonical primary phrase.
  const placeholder = FULL_PLACEHOLDER;
  cells.push([withHint(document, 'placeholder', [document.createTextNode(placeholder)])]);

  // Row 4: action link. Source form has no action URL, so keep the row empty.
  const form = root.querySelector('form[action]');
  const actionHref = form && form.getAttribute('action');
  if (actionHref) {
    const a = document.createElement('a');
    a.href = actionHref;
    const btn = form.querySelector('button');
    a.textContent = (btn && (btn.textContent.trim() || btn.getAttribute('aria-label'))) || 'Search';
    cells.push([withHint(document, 'action', [a])]);
  } else {
    cells.push(['']);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-prompt', cells });
  if (root !== element) {
    // Content already consumed from the section: drop the sibling content wrapper
    // and keep the block at the position of the element we were handed.
    root.querySelectorAll(':scope > .hero-content').forEach((n) => n.remove());
  }
  element.replaceWith(block);
}
