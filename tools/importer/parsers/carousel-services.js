/* eslint-disable */
/* global WebImporter */

/**
 * Parser for carousel-services.
 * Source: https://www.gspann.com/services/digital-commerce
 * Selector: div.capability-carousel
 * Model (xwalk carousel-services-slide): image (reference, +imageAlt),
 *   text (richtext), stats (richtext).
 * One row per slide: [image] [text: h3, description, h4 "Key Capabilities" + ul]
 *   [stats: ul, each li = <strong>figure</strong> label (label linked when the source links it)].
 *
 * The React carousel renders only the active slide into the DOM. The full slide
 * list (title, description, capabilities, metrics, image) is embedded in the
 * Next.js flight payload (self.__next_f.push scripts) as an "offerings" array;
 * the parser reads every slide from it, and falls back to the rendered DOM slide
 * when the payload is not available.
 */

function readStashedOfferings(element, firstTitle) {
  // gspann-cleanup.js beforeTransform stashes the flight "offerings" arrays on the
  // carousel (data-excat-offerings) while the page's <script> elements still exist.
  const raw = element && element.getAttribute && element.getAttribute('data-excat-offerings');
  if (!raw) return null;
  try {
    const lists = JSON.parse(raw);
    if (!Array.isArray(lists)) return null;
    return lists.find((arr) => Array.isArray(arr) && arr.length && arr[0] && arr[0].title
      && (!firstTitle || arr.some((o) => (o.title || '').trim() === firstTitle))) || null;
  } catch (e) {
    return null;
  }
}

function readFlightOfferings(document, firstTitle) {
  // The importer strips <script> elements from the document it hands to
  // parsers, but the parser executes inside the source page, whose live
  // window.document still holds the Next.js flight scripts.
  const docs = [document];
  try {
    if (typeof window !== 'undefined' && window.document && window.document !== document) docs.push(window.document);
  } catch (e) { /* noop */ }
  const scripts = docs.flatMap((d) => [...d.querySelectorAll('script')]);
  let payload = '';
  const re = /self\.__next_f\.push\(\[1,\s*"((?:[^"\\]|\\.)*)"\]\)/g;
  scripts.forEach((script) => {
    const text = script.textContent || '';
    if (text.indexOf('__next_f') === -1) return;
    let m;
    re.lastIndex = 0;
    while ((m = re.exec(text))) {
      try {
        payload += JSON.parse(`"${m[1]}"`);
      } catch (e) {
        // ignore malformed chunk
      }
    }
  });
  // The importer strips <script> elements before parsers run, but the parser
  // executes in the source page's window, where Next.js keeps the pushed
  // flight chunks in the global self.__next_f array.
  if (!payload) {
    try {
      const flight = (typeof window !== 'undefined' && window.__next_f)
        || (document.defaultView && document.defaultView.__next_f);
      if (Array.isArray(flight)) {
        flight.forEach((chunk) => {
          if (Array.isArray(chunk) && chunk[0] === 1 && typeof chunk[1] === 'string') payload += chunk[1];
        });
      }
    } catch (e) {
      // no global flight data available
    }
  }
  if (!payload) return null;

  const marker = '"offerings":[';
  let from = 0;
  let idx;
  while ((idx = payload.indexOf(marker, from)) !== -1) {
    const start = idx + marker.length - 1;
    let depth = 0;
    let inStr = false;
    let end = -1;
    for (let i = start; i < payload.length; i += 1) {
      const ch = payload[i];
      if (inStr) {
        if (ch === '\\') i += 1;
        else if (ch === '"') inStr = false;
      } else if (ch === '"') inStr = true;
      else if (ch === '[') depth += 1;
      else if (ch === ']') {
        depth -= 1;
        if (depth === 0) { end = i; break; }
      }
    }
    if (end === -1) break;
    try {
      const arr = JSON.parse(payload.slice(start, end + 1));
      if (Array.isArray(arr) && arr.length && arr[0] && arr[0].title
        && (!firstTitle || arr.some((o) => (o.title || '').trim() === firstTitle))) {
        return arr;
      }
    } catch (e) {
      // try next occurrence
    }
    from = end + 1;
  }
  return null;
}

function absolutize(href, origin) {
  if (!href) return '';
  if (/^https?:\/\//i.test(href) || !origin) return href;
  return `${origin}${href.startsWith('/') ? '' : '/'}${href}`;
}

function buildRow(document, slide) {
  const imageFrag = document.createDocumentFragment();
  if (slide.image) {
    const img = document.createElement('img');
    img.setAttribute('src', slide.image);
    img.setAttribute('alt', slide.imageAlt || slide.title || '');
    imageFrag.appendChild(document.createComment(' field:image '));
    imageFrag.appendChild(img);
  }

  const textFrag = document.createDocumentFragment();
  textFrag.appendChild(document.createComment(' field:text '));
  if (slide.title) {
    const h3 = document.createElement('h3');
    h3.textContent = slide.title;
    textFrag.appendChild(h3);
  }
  if (slide.description) {
    const p = document.createElement('p');
    p.textContent = slide.description;
    textFrag.appendChild(p);
  }
  if (slide.capabilities.length) {
    const h4 = document.createElement('h4');
    h4.textContent = slide.featuresHeading || 'Key Capabilities';
    textFrag.appendChild(h4);
    const ul = document.createElement('ul');
    slide.capabilities.forEach((c) => {
      const li = document.createElement('li');
      li.textContent = c;
      ul.appendChild(li);
    });
    textFrag.appendChild(ul);
  }

  const statsFrag = document.createDocumentFragment();
  if (slide.metrics.length) {
    statsFrag.appendChild(document.createComment(' field:stats '));
    const ul = document.createElement('ul');
    slide.metrics.forEach((m) => {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = m.value;
      li.appendChild(strong);
      li.appendChild(document.createTextNode(' '));
      if (m.link) {
        const a = document.createElement('a');
        a.setAttribute('href', m.link);
        a.textContent = m.label;
        li.appendChild(a);
      } else {
        li.appendChild(document.createTextNode(m.label));
      }
      ul.appendChild(li);
    });
    statsFrag.appendChild(ul);
  }

  return [imageFrag, textFrag, statsFrag];
}

export default function parse(element, { document }) {
  // Rendered (active) slide from the DOM
  const card = element.querySelector('.capability-carousel-card');
  const domSlide = card ? {
    title: (card.querySelector('.capability-carousel-content h3') || {}).textContent?.trim() || '',
    description: (card.querySelector('.capability-carousel-content > p') || {}).textContent?.trim() || '',
    featuresHeading: (card.querySelector('.capability-carousel-features h4') || {}).textContent?.trim() || 'Key Capabilities',
    capabilities: [...card.querySelectorAll('.capability-carousel-features li')].map((li) => li.textContent.trim()),
    metrics: [...card.querySelectorAll('.carousel-metric')].map((m) => {
      const a = m.querySelector('a[href]');
      return {
        value: (m.querySelector('.carousel-metric-value') || {}).textContent?.trim() || '',
        label: (m.querySelector('.carousel-metric-label') || {}).textContent?.trim() || '',
        link: a ? a.getAttribute('href') : '',
      };
    }),
    image: (card.querySelector('.capability-carousel-image img') || { getAttribute: () => '' }).getAttribute('src') || '',
    imageAlt: (card.querySelector('.capability-carousel-image img') || { getAttribute: () => '' }).getAttribute('alt') || '',
  } : null;

  // Origin for relative metric links in the flight payload
  let origin = '';
  const absLink = element.querySelector('a[href^="http"]');
  if (absLink) {
    try { origin = new URL(absLink.getAttribute('href')).origin; } catch (e) { /* noop */ }
  }
  if (!origin) {
    try {
      const loc = document.defaultView && document.defaultView.location;
      if (loc && /^https?:/.test(loc.protocol)) origin = loc.origin;
    } catch (e) { /* noop */ }
  }

  const offerings = readStashedOfferings(element, domSlide && domSlide.title)
    || readFlightOfferings(document, domSlide && domSlide.title);
  let slides = [];
  if (offerings) {
    // React flight data escapes a string that starts with "$" as "$$" ("$$880K" is "$880K")
    const unflight = (v) => {
      const str = String(v || '').trim();
      return str.startsWith('$$') ? str.slice(1) : str;
    };
    slides = offerings.map((o) => {
      const title = unflight(o.title);
      // The rendered slide keeps its DOM image rendition and links
      if (domSlide && title === domSlide.title) return domSlide;
      return {
        title,
        description: unflight(o.description),
        featuresHeading: (domSlide && domSlide.featuresHeading) || 'Key Capabilities',
        capabilities: (o.capabilities || []).map(unflight).filter(Boolean),
        metrics: (o.metrics || []).map((m) => ({
          value: unflight(m.value),
          label: unflight(m.label),
          link: absolutize(m.link, origin),
        })),
        image: o.image || '',
        imageAlt: title,
      };
    });
  } else if (domSlide) {
    slides = [domSlide];
  }

  const cells = slides.map((s) => buildRow(document, s));

  const block = WebImporter.Blocks.createBlock(document, { name: 'carousel-services', cells });
  element.replaceWith(block);
}
