import { moveInstrumentation } from '../../scripts/scripts.js';

/**
 * Row order (one field per row, matching _cta-subscribe.json):
 * 0 content     - call to action: heading, text, button link
 * 1 subscribe   - newsletter panel heading and intro text
 * 2 placeholder - email field placeholder
 * 3 label       - submit button label
 * 4 note        - privacy note under the form
 * 5 action      - optional form endpoint (link)
 */
function cellOf(row) {
  if (!row) return null;
  return row.children.length ? row.lastElementChild : row;
}

function textOf(row) {
  const cell = cellOf(row);
  return cell ? cell.textContent.trim() : '';
}

let formCount = 0;

export default function decorate(block) {
  const rows = [...block.children];
  const [contentRow, subscribeRow, placeholderRow, labelRow, noteRow, actionRow] = rows;

  // call to action column
  const content = document.createElement('div');
  content.className = 'cta-subscribe-content';
  if (contentRow) {
    moveInstrumentation(contentRow, content);
    const cell = cellOf(contentRow);
    while (cell.firstChild) content.append(cell.firstChild);
  }

  // newsletter panel
  const panel = document.createElement('div');
  panel.className = 'cta-subscribe-panel';

  if (subscribeRow) {
    const intro = document.createElement('div');
    intro.className = 'cta-subscribe-intro';
    moveInstrumentation(subscribeRow, intro);
    const cell = cellOf(subscribeRow);
    while (cell.firstChild) intro.append(cell.firstChild);
    panel.append(intro);
  }

  formCount += 1;
  const inputId = `cta-subscribe-email-${formCount}`;
  const form = document.createElement('form');
  form.className = 'cta-subscribe-form';

  const fieldLabel = document.createElement('label');
  fieldLabel.className = 'cta-subscribe-field-label';
  fieldLabel.htmlFor = inputId;
  const placeholder = textOf(placeholderRow) || 'Enter your email';
  fieldLabel.textContent = placeholder;

  const input = document.createElement('input');
  input.type = 'email';
  input.name = 'email';
  input.id = inputId;
  input.required = true;
  input.autocomplete = 'email';
  input.placeholder = placeholder;
  if (placeholderRow) moveInstrumentation(placeholderRow, input);

  const button = document.createElement('button');
  button.type = 'submit';
  button.className = 'cta-subscribe-submit';
  button.textContent = textOf(labelRow) || 'Subscribe';
  if (labelRow) moveInstrumentation(labelRow, button);

  form.append(fieldLabel, input, button);

  const actionLink = actionRow && cellOf(actionRow).querySelector('a[href]');
  const actionUrl = actionLink ? actionLink.href : textOf(actionRow);
  if (actionUrl) {
    form.action = actionUrl;
    form.method = 'post';
  } else {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!input.checkValidity()) {
        input.reportValidity();
        return;
      }
      block.dispatchEvent(new CustomEvent('cta-subscribe:submit', {
        bubbles: true,
        detail: { email: input.value },
      }));
    });
  }
  panel.append(form);

  if (noteRow && textOf(noteRow)) {
    const note = document.createElement('div');
    note.className = 'cta-subscribe-note';
    moveInstrumentation(noteRow, note);
    const cell = cellOf(noteRow);
    while (cell.firstChild) note.append(cell.firstChild);
    panel.append(note);
  }

  const children = [];
  if (content.childNodes.length) children.push(content);
  children.push(panel);
  block.replaceChildren(...children);
}
