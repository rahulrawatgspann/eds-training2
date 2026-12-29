/**
 * Anchor Menu: a sticky in-page menu (title + links to sections on the same page).
 * Links point at "#<anchor>"; a section opts in with the section metadata "anchor"
 * (rendered by aem.js as data-anchor), which this block turns into the section id.
 * Below 768px the links collapse into a dropdown opened from the title.
 * @param {Element} block The block element
 */
let menuCount = 0;

export default function decorate(block) {
  const heading = block.querySelector('h1, h2, h3, h4, h5, h6');
  const links = [...block.querySelectorAll('a[href^="#"]')];
  const titleText = heading ? heading.textContent.trim() : '';

  const nav = document.createElement('nav');
  nav.className = 'anchor-menu-nav';
  nav.setAttribute('aria-label', titleText || 'On this page');

  menuCount += 1;
  const listId = `anchor-menu-list-${menuCount}`;

  // desktop title (static text)
  if (titleText) {
    const title = document.createElement('p');
    title.className = 'anchor-menu-title';
    title.textContent = titleText;
    nav.append(title);
  }

  // mobile dropdown toggle (only displayed below 768px)
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'anchor-menu-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', listId);
  toggle.textContent = titleText || 'On this page';
  nav.append(toggle);

  const list = document.createElement('ul');
  list.className = 'anchor-menu-list';
  list.id = listId;
  links.forEach((a) => {
    const li = document.createElement('li');
    a.classList.remove('button');
    a.closest('.button-container')?.classList.remove('button-container');
    a.classList.add('anchor-menu-link');
    li.append(a);
    list.append(li);
  });
  nav.append(list);
  block.replaceChildren(nav);

  const setOpen = (open) => {
    block.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  toggle.addEventListener('click', () => setOpen(!block.classList.contains('is-open')));
  block.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && block.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
  links.forEach((a) => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('click', (e) => {
    if (block.classList.contains('is-open') && !block.contains(e.target)) setOpen(false);
  });
  window.matchMedia('(width >= 768px)').addEventListener('change', () => setOpen(false));

  // map section metadata anchors to ids so the #links resolve
  document.querySelectorAll('main .section[data-anchor]').forEach((section) => {
    const id = section.dataset.anchor.trim().replace(/^#/, '');
    if (id && !document.getElementById(id)) section.id = id;
  });

  const section = block.closest('.section');
  if (section) section.classList.add('anchor-menu-section');

  // highlight the link of the section currently in view (first link until one scrolls in)
  const setActive = (link) => links.forEach((a) => {
    a.classList.toggle('active', a === link);
    if (a === link) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
  if (links.length) setActive(links[0]);

  const targets = links
    .map((a) => ({ a, el: document.getElementById(decodeURIComponent(a.hash.slice(1))) }))
    .filter((t) => t.el);
  if (!targets.length) return;

  // the active link is the last section whose top has passed the activation line
  // (source: ~200px below the viewport top, never above the bottom of the sticky menu);
  // above the first section the first link stays active, like the source
  const ACTIVATION_LINE = 200;
  let lockUntil = 0;
  const update = () => {
    if (Date.now() < lockUntil) return;
    const line = Math.max(ACTIVATION_LINE, block.getBoundingClientRect().bottom + 1);
    let current = targets[0];
    targets.forEach((t) => {
      // sections still loading are display:none (no box) and must not count as passed
      if (t.el.getClientRects().length && t.el.getBoundingClientRect().top <= line) current = t;
    });
    setActive(current.a);
  };
  // a handful of rect reads per scroll event; run synchronously so the state never lags
  const onScroll = () => update();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  // sections below load later and shift the layout; re-evaluate when the page height changes
  if ('ResizeObserver' in window) new ResizeObserver(onScroll).observe(document.body);
  update();

  // smooth scroll to the section (instant under reduced motion); scroll-margin-top in the
  // block CSS keeps the target below the sticky header + menu; the URL hash still updates
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const unlock = () => {
    lockUntil = 0;
    update();
  };
  targets.forEach(({ a, el }) => a.addEventListener('click', (e) => {
    const modified = e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
    if (e.defaultPrevented || e.button !== 0 || modified) return;
    e.preventDefault();
    const smooth = !reducedMotion.matches;
    setActive(a);
    if (smooth) {
      // keep the clicked link active while the page glides past other sections
      lockUntil = Date.now() + 1500;
      if ('onscrollend' in window) window.addEventListener('scrollend', unlock, { once: true });
      else window.setTimeout(unlock, 1500);
    }
    el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
    if (window.location.hash !== a.hash) window.history.pushState(null, '', a.hash);
    if (!smooth) update();
  }));
}
