/* eslint-disable */
/* global WebImporter */

/**
 * GSPANN sections transformer (template-driven, reusable across all GSPANN templates).
 *
 * Reads payload.template.sections[] ({ id, name, selector: string[], style, ... }).
 *
 * beforeTransform (parser target elements still exist):
 *   Walk sections in reverse, resolve each section element (first matching selector),
 *   and insert an <hr> before every non-first section. For styled sections the <hr> is
 *   marked with a temporary data-excat-section-id. A styled first section gets a
 *   temporary marked <hr> too (removed in afterTransform).
 *
 * afterTransform (parsers have replaced elements):
 *   Walk sections in reverse; for every styled section, locate its marker <hr>, find the
 *   end of the section (next <hr> sibling, or end of parent) and insert a
 *   Section Metadata block with the style there. Marker attributes are removed and the
 *   first section's temporary <hr> is dropped so it does not open an empty section.
 */

const MARKER_ATTR = 'data-excat-section-id';
const FIRST_MARKER_ATTR = 'data-excat-section-first';

function getSections(payload) {
  const sections = payload && payload.template && payload.template.sections;
  return Array.isArray(sections) ? sections : [];
}

function findSectionElement(root, section) {
  const selectors = Array.isArray(section.selector)
    ? section.selector
    : [section.selector].filter(Boolean);
  for (let i = 0; i < selectors.length; i += 1) {
    try {
      const el = root.querySelector(selectors[i]);
      if (el) return el;
    } catch (e) {
      // invalid selector: try the next one
    }
  }
  return null;
}

function sectionKey(section, index) {
  return String(section.id || section.name || `section-${index}`);
}

function cssEscape(value) {
  return String(value).replace(/["\\]/g, '\\$&');
}

export default function transform(hookName, element, payload) {
  const sections = getSections(payload);
  if (sections.length < 2 && !sections.some((s) => s && s.style)) return;

  const document = element.ownerDocument || (payload && payload.document);
  const root = (document && document.body) || element;

  if (hookName === 'beforeTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      const el = findSectionElement(root, section);
      if (!el || !el.parentNode) continue;

      const isFirst = i === 0;
      if (isFirst && !section.style) continue;

      const hr = document.createElement('hr');
      if (section.style) hr.setAttribute(MARKER_ATTR, sectionKey(section, i));
      if (isFirst) hr.setAttribute(FIRST_MARKER_ATTR, 'true');
      el.parentNode.insertBefore(hr, el);
    }
  }

  if (hookName === 'afterTransform') {
    for (let i = sections.length - 1; i >= 0; i -= 1) {
      const section = sections[i];
      if (!section.style) continue;

      const marker = root.querySelector(`hr[${MARKER_ATTR}="${cssEscape(sectionKey(section, i))}"]`);
      if (!marker || !marker.parentNode) continue;

      // End of section = next <hr> sibling (section break) or end of parent.
      let end = marker.nextElementSibling;
      while (end && end.tagName !== 'HR') end = end.nextElementSibling;

      const metadata = WebImporter.Blocks.createBlock(document, {
        name: 'Section Metadata',
        cells: { style: section.style },
      });
      if (end) end.parentNode.insertBefore(metadata, end);
      else marker.parentNode.appendChild(metadata);

      marker.removeAttribute(MARKER_ATTR);
    }

    // Drop the temporary <hr> placed before a styled first section.
    root.querySelectorAll(`hr[${FIRST_MARKER_ATTR}]`).forEach((hr) => hr.remove());
    // Clean any leftover markers (sections whose element vanished).
    root.querySelectorAll(`hr[${MARKER_ATTR}]`).forEach((hr) => hr.removeAttribute(MARKER_ATTR));
  }
}
