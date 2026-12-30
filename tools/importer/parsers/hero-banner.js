/* eslint-disable */
/* global WebImporter */

/**
 * Parser for hero-banner.
 * Source: #main-content > section.service-hero (gspann.com industry pages).
 *   .service-hero-background picture (desktop / tablet / mobile crops) + .service-hero-content
 *   (h1.service-hero-title, p.service-hero-description, .service-hero-ctas a.btn).
 * Model (blocks/hero-banner/_hero-banner.json), rows read positionally by hero-banner.js:
 *   1. image (+imageAlt collapsed into the img alt)   background image
 *   2. text (richtext)                                 eyebrow / heading / intro / CTA links
 *   3. logo (+logoAlt)                                 logo image (logo-right only)
 * Option class decided from the DOM: default (e.g. .no-gradient with a background image),
 * logo-right (a logo image inside the content area), dark (no background image / dark class).
 * The model holds one background image only: the desktop crop is used (largest, landscape).
 */
function clean(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

function firstSrcsetUrl(srcset) {
  if (!srcset) return '';
  return srcset.split(',')[0].trim().split(/\s+/)[0] || '';
}

function absolute(url, document) {
  if (!url) return '';
  try {
    return new URL(url, document.baseURI || 'https://www.gspann.com/').href;
  } catch (e) {
    return url;
  }
}

function pickBackground(bg, document) {
  if (!bg) return null;
  const srcImg = bg.querySelector('img');
  if (!srcImg) return null;
  // Prefer the widest (desktop) <source> branch; fall back to the runtime img src.
  let url = '';
  const sources = [...bg.querySelectorAll('picture > source')];
  const desktop = sources.find((s) => /min-width:\s*1[0-9]{3}px/.test(s.getAttribute('media') || ''))
    || sources[0];
  if (desktop) url = desktop.getAttribute('src') || firstSrcsetUrl(desktop.getAttribute('srcset'));
  if (!url) url = srcImg.getAttribute('src') || srcImg.src;
  const img = document.createElement('img');
  img.src = absolute(url, document);
  img.alt = srcImg.getAttribute('alt') || '';
  return img;
}

function variantOf(element, hasBackground, hasLogo) {
  if (hasLogo) return 'logo-right';
  const cls = element.className || '';
  if (/\bdark\b/.test(cls) || !hasBackground) return 'dark';
  return null;
}

export default function parse(element, { document }) {
  const bg = element.querySelector('.service-hero-background, .hero-background');
  const content = element.querySelector('.service-hero-content') || element;

  // Row 1: background image
  const bgImg = pickBackground(bg, document);
  let imageCell = '';
  if (bgImg) {
    imageCell = document.createDocumentFragment();
    imageCell.appendChild(document.createComment(' field:image '));
    imageCell.appendChild(bgImg);
  }

  // Row 2: text
  const nodes = [];
  const eyebrow = content.querySelector('.service-hero-eyebrow, .eyebrow');
  if (eyebrow && clean(eyebrow.textContent)) {
    const p = document.createElement('p');
    p.textContent = clean(eyebrow.textContent);
    nodes.push(p);
  }
  const heading = content.querySelector('h1, h2');
  if (heading && clean(heading.textContent)) {
    const h = document.createElement(heading.tagName.toLowerCase());
    h.textContent = clean(heading.textContent);
    nodes.push(h);
  }
  content.querySelectorAll('p.service-hero-description, .service-hero-description, :scope > p').forEach((el, i, all) => {
    if ([...all].indexOf(el) !== i) return;
    if (el === eyebrow || !clean(el.textContent)) return;
    if (nodes.some((n) => n.textContent === clean(el.textContent))) return;
    const p = document.createElement('p');
    p.textContent = clean(el.textContent);
    nodes.push(p);
  });
  const ctas = [...content.querySelectorAll('.service-hero-ctas a[href], a.btn[href]')]
    .filter((a, i, all) => all.indexOf(a) === i);
  ctas.forEach((link) => {
    const label = clean(link.textContent);
    if (!label) return;
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = link.getAttribute('href');
    a.textContent = label;
    // btn-secondary -> emphasis (secondary button); btn-primary stays a plain (primary) link
    if (link.classList.contains('btn-secondary')) {
      const em = document.createElement('em');
      em.appendChild(a);
      p.appendChild(em);
    } else {
      p.appendChild(a);
    }
    nodes.push(p);
  });
  let textCell = '';
  if (nodes.length) {
    textCell = document.createDocumentFragment();
    textCell.appendChild(document.createComment(' field:text '));
    nodes.forEach((n) => textCell.appendChild(n));
  }

  // Row 3: logo (logo-right only)
  let logoCell = '';
  const logoSrc = content.querySelector('.service-hero-logo img, .hero-logo img');
  if (logoSrc) {
    const img = document.createElement('img');
    img.src = absolute(logoSrc.getAttribute('src') || logoSrc.src, document);
    img.alt = logoSrc.getAttribute('alt') || '';
    logoCell = document.createDocumentFragment();
    logoCell.appendChild(document.createComment(' field:logo '));
    logoCell.appendChild(img);
  }

  const cells = [[imageCell], [textCell], [logoCell]];
  const variant = variantOf(element, !!bgImg, !!logoSrc);
  const name = variant ? `hero-banner (${variant})` : 'hero-banner';
  const block = WebImporter.Blocks.createBlock(document, { name, cells });
  element.replaceWith(block);
}
