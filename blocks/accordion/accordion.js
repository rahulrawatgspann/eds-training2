import { moveInstrumentation } from '../../scripts/scripts.js';

export default function decorate(block) {
  const items = [...block.children].map((row) => {
    const [label, body] = row.children;
    const details = document.createElement('details');
    details.className = 'group border-b border-slate-200 last:border-b-0 open:bg-slate-50';
    moveInstrumentation(row, details);

    const summary = document.createElement('summary');
    summary.className = 'flex cursor-pointer list-none items-center justify-between gap-6 px-6 py-5 text-lg font-semibold text-slate-900 transition-colors hover:text-teal-800 after:text-2xl after:font-light after:text-teal-700 after:content-["+"] group-open:after:content-["−"] [&::-webkit-details-marker]:hidden [&_p]:m-0 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-700';
    if (label) summary.append(...label.childNodes);
    if (label) moveInstrumentation(label, summary);

    details.append(summary);
    if (body) {
      body.className = 'px-6 pb-6 leading-relaxed text-slate-600 [&_a]:text-teal-800 [&_a]:underline [&_a]:underline-offset-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6 [&>:first-child]:mt-0 [&>:last-child]:mb-0';
      details.append(body);
    }
    return details;
  });
  block.classList.add(...'my-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm'.split(' '));
  block.replaceChildren(...items);

  // Universal Editor: open the item the author selects
  block.addEventListener('aue:ui-select', (event) => {
    const details = event.target.closest('details');
    if (details) details.open = true;
  });
}
