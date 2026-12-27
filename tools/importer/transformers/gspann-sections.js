/* eslint-disable */
/* global WebImporter */

/**
 * GSPANN sections transformer.
 * beforeTransform: insert <hr> section breaks (marked for styled sections).
 * afterTransform: add Section Metadata blocks for styled sections.
 */

const MARKER = 'data-excat-section-id';
const ANCHOR = 'data-excat-section-anchor';

// Source section id (e.g. #platforms) becomes the section's Anchor so anchor-nav links resolve.
function sectionAnchor(el) {
  const id = el && el.getAttribute('id');
  return id && /^[a-z][\w-]*$/i.test(id) ? id : '';
}

function findSection(root, section) {
  const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
  for (let i = 0; i < selectors.length; i += 1) {
    const sel = selectors[i];
    if (!sel) continue;
    try {
      const el = root.querySelector(sel);
      if (el) return el;
    } catch (e) {
      // invalid selector, try next
    }
  }
  return null;
}

export default function transform(hookName, element, payload) {
  const template = (payload && payload.template) || {};
  const sections = template.sections || [];
  if (sections.length < 2) return;
  const document = (payload && payload.document) || element.ownerDocument;

  if (hookName === 'beforeTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      const el = findSection(element, section);
      if (!el) continue;
      const anchor = sectionAnchor(el);
      if (i === 0 && !section.style && !anchor) continue;
      const hr = document.createElement('hr');
      if (section.style || anchor) hr.setAttribute(MARKER, section.id);
      if (anchor) hr.setAttribute(ANCHOR, anchor);
      if (i === 0) hr.setAttribute('data-excat-first-section', 'true');
      el.parentNode.insertBefore(hr, el);
    }
  }

  if (hookName === 'afterTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      const marker = element.querySelector(`hr[${MARKER}="${section.id}"]`);
      const anchor = marker ? (marker.getAttribute(ANCHOR) || '') : '';
      if (!section.style && !anchor) continue;
      const cells = {};
      if (section.style) cells.style = section.style;
      if (anchor) cells.anchor = anchor;
      const meta = WebImporter.Blocks.createBlock(document, {
        name: 'Section Metadata',
        cells,
      });
      if (marker) marker.removeAttribute(ANCHOR);

      // Find the end of this section: next <hr> after marker (or end of parent).
      if (marker) {
        let end = marker.nextElementSibling;
        let last = marker;
        while (end && end.tagName !== 'HR') {
          last = end;
          end = end.nextElementSibling;
        }
        last.after(meta);
        marker.removeAttribute(MARKER);
        if (marker.hasAttribute('data-excat-first-section')) marker.remove();
      } else {
        const el = findSection(element, section);
        if (el) el.after(meta);
      }
    }
    element.querySelectorAll('hr[data-excat-first-section]').forEach((hr) => hr.remove());
  }
}
