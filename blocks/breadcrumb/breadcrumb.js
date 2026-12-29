import { moveInstrumentation } from '../../scripts/scripts.js';

function titleFromSegment(segment) {
  const text = decodeURIComponent(segment).replace(/[-_]+/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function buildFromPath() {
  const segments = window.location.pathname.split('/').filter(Boolean);
  const items = [{ text: 'Home', href: '/' }];
  let path = '';
  segments.forEach((segment) => {
    path += `/${segment}`;
    items.push({ text: titleFromSegment(segment.replace(/\.html$/, '')), href: path });
  });
  return items;
}

export default function decorate(block) {
  const links = [...block.querySelectorAll('a')];
  const items = links.map((a) => ({ text: a.textContent.trim(), href: a.getAttribute('href'), source: a }));

  // trailing plain text (current page title) authored after the last link
  const lastCell = block.querySelector(':scope > div > div:last-child') || block;
  const trailing = [...lastCell.querySelectorAll('p, li')]
    .filter((el) => !el.querySelector('a') && el.textContent.trim())
    .pop();
  if (trailing) items.push({ text: trailing.textContent.trim() });
  if (!items.length) items.push(...buildFromPath());

  const nav = document.createElement('nav');
  nav.className = 'breadcrumb-nav';
  nav.setAttribute('aria-label', 'Breadcrumb');
  const firstRow = block.firstElementChild;
  if (firstRow) moveInstrumentation(firstRow, nav);

  const ol = document.createElement('ol');
  ol.className = 'breadcrumb-list';
  items.forEach((item, index) => {
    const li = document.createElement('li');
    li.className = 'breadcrumb-item';
    const isLast = index === items.length - 1;
    if (item.href && !isLast) {
      const a = document.createElement('a');
      a.href = item.href;
      a.textContent = item.text;
      if (item.source) moveInstrumentation(item.source, a);
      li.append(a);
    } else {
      const span = document.createElement('span');
      span.textContent = item.text;
      if (isLast) span.setAttribute('aria-current', 'page');
      li.append(span);
    }
    ol.append(li);
  });
  nav.append(ol);
  block.replaceChildren(nav);
}
