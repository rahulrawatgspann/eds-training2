import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const items = [...block.children].map((row) => {
    const [label, body] = row.children;
    const details = document.createElement('details');
    details.className = 'group border-b border-gray-300';
    moveInstrumentation(row, details);

    const summary = document.createElement('summary');
    summary.className = 'flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold after:text-2xl after:content-["+"] group-open:after:content-["−"] [&::-webkit-details-marker]:hidden [&_p]:m-0';
    if (label) summary.append(...label.childNodes);
    if (label) moveInstrumentation(label, summary);

    details.append(summary);
    if (body) {
      body.className = 'pb-4 [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6';
      details.append(body);
    }
    return details;
  });
  block.replaceChildren(...items);

  // Universal Editor: open the item the author selects
  block.addEventListener('aue:ui-select', (event) => {
    const details = event.target.closest('details');
    if (details) details.open = true;
  });
}
