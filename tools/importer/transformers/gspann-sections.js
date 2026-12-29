/* eslint-disable */
/* global WebImporter */

/**
 * GSPANN sections transformer (xwalk).
 *
 * beforeTransform: walk template.sections in reverse and insert <hr> before
 * every non-first section while the original elements still exist. Styled
 * sections get a temporary data-excat-section-id marker on their <hr>; a
 * styled first section gets a temporary marked <hr> too.
 *
 * afterTransform: walk in reverse again; for each styled section insert a
 * Section Metadata block right after its marker <hr>, remove the marker
 * attribute, and drop the first section's temporary <hr>.
 */

const MARKER = 'data-excat-section-id';

function findSectionElement(root, section) {
  const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
  for (const sel of selectors) {
    if (!sel) continue;
    try {
      const el = root.querySelector(sel);
      if (el) return el;
    } catch (e) { /* invalid selector, try next */ }
  }
  return null;
}

export default function transform(hookName, element, payload) {
  const document = (payload && payload.document) || element.ownerDocument;
  const sections = (payload && payload.template && payload.template.sections) || [];
  if (sections.length < 2) return;

  if (hookName === 'beforeTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      const el = findSectionElement(element, section);
      if (!el || !el.parentNode) continue;
      if (i === 0 && !section.style) continue;
      const hr = document.createElement('hr');
      if (section.style) hr.setAttribute(MARKER, section.id);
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
      if (marker) {
        // Metadata goes at the end of the section: before the next <hr> or at the end of the parent.
        let next = marker.nextElementSibling;
        while (next && next.tagName !== 'HR') next = next.nextElementSibling;
        if (next) next.parentNode.insertBefore(meta, next);
        else marker.parentNode.appendChild(meta);
        if (i === 0) marker.remove();
        else marker.removeAttribute(MARKER);
      } else {
        const el = findSectionElement(element, section);
        if (el && el.parentNode) el.parentNode.insertBefore(meta, el.nextSibling);
      }
    }
    // Safety: clear any leftover markers.
    element.querySelectorAll(`hr[${MARKER}]`).forEach((hr) => hr.removeAttribute(MARKER));
  }
}
