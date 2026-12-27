// Desktop layout starts at 900px; below that the links collapse under the title.
const isDesktop = window.matchMedia('(width >= 900px)');

// Distance kept between the top of the viewport and a section after a jump (header + bar + gap).
const SCROLL_OFFSET = 160;

/**
 * Finds the section an anchor points to: a section with matching "anchor" section metadata,
 * otherwise any element with that id.
 * @param {string} anchor anchor name without the leading #
 * @returns {Element|null}
 */
function findTarget(anchor) {
  if (!anchor) return null;
  const section = [...document.querySelectorAll('main .section[data-anchor]')]
    .find((s) => s.dataset.anchor.trim().replace(/^#/, '') === anchor);
  if (section) {
    if (!section.id) section.id = anchor;
    return section;
  }
  return document.getElementById(anchor);
}

function readAnchor(cell) {
  if (!cell) return '';
  const link = cell.querySelector('a');
  const value = link ? link.getAttribute('href') : cell.textContent;
  return (value || '').trim().replace(/^.*#/, '');
}

/**
 * loads and decorates the anchor nav block
 * @param {Element} block The block element
 */
export default function decorate(block) {
  const rows = [...block.children];
  const titleRow = rows.shift();
  const titleText = titleRow ? titleRow.textContent.trim() : '';

  const items = rows.map((row) => {
    const [labelCell, targetCell] = [...row.children];
    return {
      label: labelCell ? labelCell.textContent.trim() : '',
      anchor: readAnchor(targetCell),
    };
  }).filter((item) => item.label && item.anchor);

  block.textContent = '';

  const nav = document.createElement('nav');
  nav.className = 'anchor-nav-bar';
  nav.setAttribute('aria-label', titleText || 'On this page');

  const container = document.createElement('div');
  container.className = 'anchor-nav-container';
  const content = document.createElement('div');
  content.className = 'anchor-nav-content';

  const listId = `anchor-nav-list-${Math.random().toString(36).slice(2, 8)}`;
  const title = document.createElement('button');
  title.type = 'button';
  title.className = 'anchor-nav-title';
  title.textContent = titleText;
  title.setAttribute('aria-expanded', 'false');
  title.setAttribute('aria-controls', listId);

  const list = document.createElement('ul');
  list.className = 'anchor-nav-list';
  list.id = listId;

  const setOpen = (open) => {
    block.classList.toggle('is-open', open);
    title.setAttribute('aria-expanded', open ? 'true' : 'false');
  };

  title.addEventListener('click', () => {
    if (isDesktop.matches) return;
    setOpen(!block.classList.contains('is-open'));
  });

  const links = items.map((item) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.className = 'anchor-nav-link';
    a.href = `#${item.anchor}`;
    a.textContent = item.label;
    a.addEventListener('click', (e) => {
      const target = findTarget(item.anchor);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - SCROLL_OFFSET;
      window.scrollTo({ top, behavior: 'smooth' });
      setOpen(false);
    });
    li.append(a);
    list.append(li);
    return { a, anchor: item.anchor };
  });

  content.append(title, list);
  container.append(content);
  nav.append(container);
  block.append(nav);

  // highlight the section currently in view
  const setActive = () => {
    let active = 0;
    links.forEach((link, i) => {
      const target = findTarget(link.anchor);
      if (!target) return;
      const rect = target.getBoundingClientRect();
      // sections that are not rendered yet (still loading) have no height
      if (rect.height > 0 && rect.top <= SCROLL_OFFSET + 10) active = i;
      // at the very bottom, a short last section can't reach the offset: pick it once visible
      const atBottom = window.innerHeight + window.scrollY
        >= document.documentElement.scrollHeight - 2;
      if (atBottom && rect.height > 0 && rect.top < window.innerHeight) active = i;
    });
    links.forEach((link, i) => {
      link.a.classList.toggle('active', i === active);
      if (i === active) link.a.setAttribute('aria-current', 'location');
      else link.a.removeAttribute('aria-current');
    });
  };
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      setActive();
      ticking = false;
    });
  }, { passive: true });
  setActive();
  window.addEventListener('load', setActive, { once: true });

  isDesktop.addEventListener('change', () => setOpen(false));
}
