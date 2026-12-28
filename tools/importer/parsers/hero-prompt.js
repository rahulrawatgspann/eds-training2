/* eslint-disable */
/* global WebImporter */

/**
 * Parser for hero-prompt (custom hero).
 * Source: https://www.gspann.com/  Selector: section.hero-section (or its div.hero-background)
 * Model (_hero-prompt.json): image (reference), text (richtext), placeholder (text), action (aem-content)
 */
const ORIGIN = 'https://www.gspann.com';

function resolveImageSrc(src) {
  if (!src) return src;
  try {
    const url = new URL(src, ORIGIN);
    if (url.pathname.startsWith('/_next/image')) {
      const inner = url.searchParams.get('url');
      if (inner) return new URL(inner, ORIGIN).href;
    }
    return url.href;
  } catch (e) {
    return src;
  }
}

function hinted(document, field, nodes) {
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(` field:${field} `));
  nodes.forEach((n) => frag.appendChild(n));
  return frag;
}

export default function parse(element, { document }) {
  // The catalog's page-scoped selector may hand us only div.hero-background;
  // the block instance is the whole hero section (background + text + prompt).
  const root = (element.closest && element.closest('section.hero-section')) || element;
  const cells = [];

  // Row 1: background image
  const srcImg = root.querySelector('.hero-background img.hero-bg-image, .hero-background img');
  if (srcImg && srcImg.getAttribute('src')) {
    const img = document.createElement('img');
    img.src = resolveImageSrc(srcImg.getAttribute('src'));
    img.alt = srcImg.getAttribute('alt') || '';
    cells.push([hinted(document, 'image', [img])]);
  } else {
    cells.push(['']);
  }

  // Row 2: text (eyebrow, heading, description)
  const textNodes = [];
  const tag = root.querySelector('.hero-text .hero-tag');
  if (tag && tag.textContent.trim()) {
    const p = document.createElement('p');
    p.textContent = tag.textContent.trim();
    textNodes.push(p);
  }
  const title = root.querySelector('.hero-text h1, .hero-text h2');
  if (title) textNodes.push(title);
  root.querySelectorAll('.hero-text p.hero-description').forEach((p) => textNodes.push(p));
  cells.push([textNodes.length ? hinted(document, 'text', textNodes) : '']);

  // Row 3: prompt placeholder
  const input = root.querySelector('input.hs-input, .hero-actions input[type="text"]');
  // The source types its rotating placeholders letter by letter, so the live attribute can hold a
  // partial phrase. Snap it to the full phrase it starts (first phrase when it matches none).
  const PHRASES = ['How can we help?', 'What can we get working for you?', "What's next for your data, cloud, or commerce?"];
  const typed = input ? (input.getAttribute('placeholder') || '').trim() : '';
  const placeholder = PHRASES.find((ph) => typed && ph.startsWith(typed)) || (input ? PHRASES[0] : '');
  cells.push([placeholder ? hinted(document, 'placeholder', [document.createTextNode(placeholder)]) : '']);

  // Row 4: optional action link (form has no action on source)
  const form = root.querySelector('form.hs-form');
  const action = form ? (form.getAttribute('action') || '').trim() : '';
  if (action) {
    const a = document.createElement('a');
    a.href = action;
    a.textContent = action;
    cells.push([hinted(document, 'action', [a])]);
  } else {
    cells.push(['']);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-prompt', cells });
  if (root !== element) {
    // Keep the block where the matched element was; drop the rest of the hero
    // (its content now lives in the block) so nothing is duplicated as default content.
    [...root.children].forEach((child) => {
      if (child !== element && !child.contains(element)) child.remove();
    });
  }
  element.replaceWith(block);
}
