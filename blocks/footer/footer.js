/**
 * Fetches the footer fragment. Local preview serves it under /content,
 * Edge Delivery serves it at the site root.
 * @returns {Promise<Element|null>} container with the fragment's sections
 */
async function fetchFooter() {
  let resp = await fetch('/content/footer.plain.html');
  if (!resp.ok) resp = await fetch('/footer.plain.html');
  if (!resp.ok) return null;
  const wrapper = document.createElement('div');
  wrapper.innerHTML = await resp.text();
  // relative image paths are relative to the fragment, not the page
  wrapper.querySelectorAll('img[src]').forEach((img) => {
    const src = img.getAttribute('src');
    if (!/^(https?:|data:|\/)/.test(src)) img.src = new URL(src, resp.url).href;
  });
  return wrapper;
}

/**
 * Opens links to other sites in a new tab.
 * @param {Element} root element containing links
 */
function markExternalLinks(root) {
  root.querySelectorAll('a[href]').forEach((a) => {
    const url = new URL(a.href, window.location.href);
    if (url.origin !== window.location.origin && /^https?:/.test(url.protocol)) {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
  });
}

/**
 * Builds one link column per heading + list pair.
 * @param {Element} section fragment section with headings and lists
 * @returns {Element[]} columns
 */
function buildColumns(section) {
  const columns = [];
  let current = null;
  [...section.children].forEach((el) => {
    if (/^H[1-6]$/.test(el.tagName)) {
      current = document.createElement('div');
      current.className = 'footer-column';
      const heading = document.createElement('h4');
      heading.className = 'footer-heading';
      heading.innerHTML = el.innerHTML;
      current.append(heading);
      columns.push(current);
    } else if (el.tagName === 'UL' && current) {
      el.className = 'footer-links';
      current.append(el);
    }
  });
  return columns;
}

/**
 * Builds the bottom bar: social icons, legal links, copyright.
 * @param {Element} section fragment section
 * @returns {Element} bottom bar
 */
function buildBottom(section) {
  const bottom = document.createElement('div');
  bottom.className = 'footer-bottom';
  [...section.children].forEach((el) => {
    if (el.tagName === 'UL') {
      const isSocial = el.querySelector('a img') && !el.textContent.trim();
      el.className = isSocial ? 'footer-social' : 'footer-legal';
      if (isSocial) {
        el.querySelectorAll('a').forEach((a) => {
          const img = a.querySelector('img');
          if (img) {
            a.setAttribute('aria-label', img.alt);
            img.alt = '';
            img.loading = 'lazy';
          }
        });
      }
      bottom.append(el);
    } else if (el.tagName === 'P' && el.textContent.trim()) {
      el.className = 'footer-copyright';
      bottom.append(el);
    }
  });
  return bottom;
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const fragment = await fetchFooter();
  block.textContent = '';
  if (!fragment) return;

  const sections = [...fragment.children].filter((el) => el.tagName === 'DIV');
  const container = document.createElement('div');
  container.className = 'footer-container';
  const grid = document.createElement('div');
  grid.className = 'footer-grid';

  sections.forEach((section) => {
    if (section.querySelector('h1, h2, h3, h4, h5, h6')) {
      grid.append(...buildColumns(section));
    } else if (section.querySelector('ul')) {
      container.append(buildBottom(section));
    } else {
      const brand = document.createElement('div');
      brand.className = 'footer-column footer-brand';
      const img = section.querySelector('img');
      if (img) img.loading = 'lazy';
      brand.append(...section.children);
      grid.prepend(brand);
    }
  });

  container.prepend(grid);
  markExternalLinks(container);
  block.append(container);
}
