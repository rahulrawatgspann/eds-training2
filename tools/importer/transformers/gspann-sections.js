/* eslint-disable */
/* global WebImporter */

/**
 * GSPANN sections transformer.
 * beforeTransform: insert <hr> section breaks (marked for styled sections).
 * afterTransform: add Section Metadata blocks for styled sections.
 */

const MARKER = 'data-excat-section-id';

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
      if (i === 0 && !section.style) continue;
      const hr = document.createElement('hr');
      if (section.style) hr.setAttribute(MARKER, section.id);
      if (i === 0) hr.setAttribute('data-excat-first-section', 'true');
      el.parentNode.insertBefore(hr, el);
    }
  }

  if (hookName === 'afterTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      if (!section.style) continue;
      const marker = element.querySelector(`hr[${MARKER}="${section.id}"]`);
      const meta = WebImporter.Blocks.createBlock(document, {
        name: 'Section Metadata',
        cells: { style: section.style },
      });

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
