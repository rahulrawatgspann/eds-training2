export default function decorate(block) {
  const segments = window.location.pathname.split('/').filter(Boolean);
  const currentTitle = document.querySelector('main h1')?.textContent.trim();
  let path = '';
  const items = [{
    label: 'Home',
    href: '/',
    current: segments.length === 0,
  }];

  segments.forEach((segment, pageIndex) => {
    path += `/${segment}`;
    items.push({
      label: pageIndex === segments.length - 1 && currentTitle
        ? currentTitle
        : segment.replace(/[-_]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()),
      href: `${path}/`,
      current: pageIndex === segments.length - 1,
    });
  });

  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Breadcrumb');
  const list = document.createElement('ol');
  items.forEach(({ label, href, current }) => {
    const item = document.createElement('li');
    const crumb = document.createElement(current ? 'span' : 'a');
    if (current) crumb.setAttribute('aria-current', 'page');
    else crumb.href = href;
    crumb.textContent = label;
    item.append(crumb);
    list.append(item);
  });

  nav.append(list);
  block.replaceChildren(nav);
}
