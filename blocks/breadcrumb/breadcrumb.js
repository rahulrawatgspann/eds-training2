function formatLabel(segment) {
  return segment
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function decorate(block) {
  const segments = window.location.pathname.split('/').filter(Boolean);
  const currentTitle = document.querySelector('main h1')?.textContent.trim();
  const items = [{
    label: 'Home',
    href: '/',
    current: segments.length === 0,
  }];
  let path = '';

  segments.forEach((segment, index) => {
    path += `/${segment}`;
    const current = index === segments.length - 1;
    items.push({
      label: current && currentTitle ? currentTitle : formatLabel(segment),
      href: `${path}/`,
      current,
    });
  });

  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Breadcrumb');

  const list = document.createElement('ol');
  items.forEach((item) => {
    const listItem = document.createElement('li');
    if (item.current) {
      const currentPage = document.createElement('span');
      currentPage.setAttribute('aria-current', 'page');
      currentPage.textContent = item.label;
      listItem.append(currentPage);
    } else {
      const link = document.createElement('a');
      link.href = item.href;
      link.textContent = item.label;
      listItem.append(link);
    }
    list.append(listItem);
  });

  nav.append(list);
  block.replaceChildren(nav);
}
