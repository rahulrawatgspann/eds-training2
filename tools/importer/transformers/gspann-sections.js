/* eslint-disable */
/* global WebImporter */

/**
 * GSPANN sections transformer (generic, driven by payload.template.sections).
 *
 * beforeTransform: insert <hr> before every non-first section (while the
 *   original section elements still exist). Styled sections get a marked <hr>
 *   (data-excat-section-id); a styled first section gets a temporary marked <hr>.
 * afterTransform: insert a Section Metadata block (style) after each marker,
 *   remove marker attributes, and drop the first section's temporary <hr>.
 */

const MARKER = 'data-excat-section-id';

function findSectionElement(root, section) {
  const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
  for (const sel of selectors) {
    if (!sel) continue;
    try {
      const el = root.querySelector(sel);
      if (el) return el;
    } catch (e) {
      // invalid selector - try the next one
    }
  }
  return null;
}

export default function transform(hookName, element, payload) {
  const template = payload && payload.template;
  const sections = (template && template.sections) || [];
  if (sections.length < 2) return;
  const document = (payload && payload.document) || element.ownerDocument;

  if (hookName === 'beforeTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      const el = findSectionElement(element, section);
      if (!el || !el.parentNode) continue;
      const hasMeta = Boolean(section.style || section.anchor);
      if (i === 0 && !hasMeta) continue;
      const hr = document.createElement('hr');
      if (hasMeta) hr.setAttribute(MARKER, section.id);
      el.parentNode.insertBefore(hr, el);
    }
  }

  if (hookName === 'afterTransform') {
    const firstId = sections[0] && sections[0].id;
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      if (!section.style && !section.anchor) continue;
      const marker = element.querySelector(`hr[${MARKER}="${section.id}"]`);
      if (!marker) continue;

      // Section content spans from the marker to the next <hr> (or the end).
      let last = marker;
      let node = marker.nextElementSibling;
      while (node && node.tagName !== 'HR') {
        last = node;
        node = node.nextElementSibling;
      }

      const meta = WebImporter.Blocks.createBlock(document, {
        name: 'Section Metadata',
        cells: {
          ...(section.style ? { style: section.style } : {}),
          ...(section.anchor ? { anchor: section.anchor } : {}),
        },
      });
      last.parentNode.insertBefore(meta, last.nextSibling);

      if (i === 0 && section.id === firstId) {
        marker.remove();
      } else {
        marker.removeAttribute(MARKER);
      }
    }
  }
}
