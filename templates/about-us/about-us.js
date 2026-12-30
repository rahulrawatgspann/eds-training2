import { div } from '../../scripts/dom-builder.js';

export default function buildAutoBlocks(main) {
  if (!main) return;

  const firstSection = main.firstElementChild;
  if (!firstSection) return;
  if (main.querySelector('.breadcrumb')) return;

  const breadcrumb = div(
    div({ class: 'breadcrumb' }),
  );

  main.insertBefore(breadcrumb, firstSection);
}
