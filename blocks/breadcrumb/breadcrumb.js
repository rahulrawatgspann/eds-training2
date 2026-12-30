export default function decorate(block) {
  const segments = window.location.pathname.split('/').filter(Boolean);
  if (segments[0]?.toLowerCase() === 'index') segments.shift();
  const currentTitle = document.querySelector('main h1')?.textContent.trim();
  const items = [{
    label: 'Home',
    href: '/',
    current: segments.length === 0,
  }];
  let path = '';

  segments.forEach((segment, index) => {
    path += `/${segment}`;
    items.push({
      label: index === segments.length - 1 && currentTitle
        ? currentTitle
        : segment.replace(/[-_]+/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()),
      href: `${path}/`,
      current: index === segments.length - 1,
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
