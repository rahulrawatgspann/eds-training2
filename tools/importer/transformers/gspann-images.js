/* eslint-disable */
/* global WebImporter */

/**
 * GSPANN images: the source serves images through the Next.js optimizer
 * (/_next/image?url=<original>&w=..&q=..). Point every image at its original
 * file so the full-resolution asset is imported (and later stored in the DAM).
 */
function unwrap(src) {
  if (!src || !src.includes('/_next/image')) return src;
  try {
    const u = new URL(src, 'https://www.gspann.com');
    const original = u.searchParams.get('url');
    if (!original) return src;
    return new URL(original, 'https://www.gspann.com').href;
  } catch (e) {
    return src;
  }
}

// eslint-disable-next-line no-unused-vars
export default function transform(hookName, element, payload) {
  if (hookName !== 'afterTransform') return;
  element.querySelectorAll('img').forEach((img) => {
    const src = img.getAttribute('src');
    const next = unwrap(src);
    if (next !== src) img.setAttribute('src', next);
    img.removeAttribute('srcset');
    img.removeAttribute('sizes');
  });
  element.querySelectorAll('source').forEach((s) => s.remove());
}
