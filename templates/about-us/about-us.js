import { div } from '../../scripts/dom-builder.js';

export default function buildAutoBlocks(main) {
  const firstSection = main.firstElementChild;
  if (!firstSection) return;

  const breadcrumbSection = div(div({ class: 'breadcrumb' }));
  main.insertBefore(breadcrumbSection, firstSection);
}
