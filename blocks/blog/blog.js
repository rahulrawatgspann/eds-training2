import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;

  const toolbar = document.createElement('div');
  toolbar.className = 'blog-toolbar';
  const label = document.createElement('label');
  label.textContent = 'Search stories';
  const input = document.createElement('input');
  input.type = 'search';
  input.placeholder = 'Search by keyword';
  label.append(input);
  const status = document.createElement('p');
  status.className = 'blog-status';
  status.setAttribute('role', 'status');
  toolbar.append(label, status);

  const list = document.createElement('ul');
  list.className = 'blog-list';
  const items = rows.map((row) => {
    const item = document.createElement('li');
    moveInstrumentation(row, item);
    [...row.children].forEach((cell) => {
      cell.classList.add(cell.querySelector('picture, img') && !cell.textContent.trim()
        ? 'blog-image' : 'blog-content');
      item.append(cell);
    });
    list.append(item);
    return item;
  });

  const update = () => {
    const query = input.value.trim().toLocaleLowerCase();
    let count = 0;
    items.forEach((item) => {
      const matches = item.textContent.toLocaleLowerCase().includes(query);
      item.hidden = !matches;
      if (matches) count += 1;
    });
    status.textContent = `${count} ${count === 1 ? 'story' : 'stories'}${query ? ' found' : ''}`;
  };
  input.addEventListener('input', update);
  update();
  block.replaceChildren(toolbar, list);
}
