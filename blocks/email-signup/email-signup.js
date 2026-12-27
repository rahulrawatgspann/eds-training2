let formId = 0;

/**
 * Inline email signup: an email field with a submit button.
 *
 * Authored rows (in order, one value each):
 *   1. input placeholder (e.g. "Enter your email address")
 *   2. button label (e.g. "Get Started")
 *   3. optional form action link (where the email is posted)
 *   4. optional confirmation message shown after submitting
 * The action is recognised as the row that holds a link, so it can sit in
 * any position.
 * @param {Element} block
 */
export default function decorate(block) {
  formId += 1;
  const cells = [...block.querySelectorAll(':scope > div > div')];
  let action = '';
  const texts = [];
  cells.forEach((cell) => {
    const link = cell.querySelector('a[href]');
    if (link && !action) {
      action = link.getAttribute('href');
    } else if (cell.textContent.trim()) {
      texts.push(cell.textContent.trim());
    }
  });

  const [placeholder = 'Enter your email address', buttonLabel = 'Submit', successMessage = 'Thank you for signing up.'] = texts;

  const form = document.createElement('form');
  form.className = 'email-signup-form';
  if (action) {
    form.action = action;
    form.method = 'post';
  }

  const inputId = `email-signup-${formId}`;
  const label = document.createElement('label');
  label.className = 'email-signup-label';
  label.htmlFor = inputId;
  label.textContent = placeholder;

  const input = document.createElement('input');
  input.className = 'email-signup-input';
  input.type = 'email';
  input.name = 'email';
  input.id = inputId;
  input.required = true;
  input.autocomplete = 'email';
  input.placeholder = placeholder;

  const button = document.createElement('button');
  button.className = 'email-signup-button';
  button.type = 'submit';
  button.textContent = buttonLabel;

  const status = document.createElement('p');
  status.className = 'email-signup-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');

  form.append(label, input, button);

  form.addEventListener('submit', (e) => {
    if (!input.checkValidity()) {
      e.preventDefault();
      input.reportValidity();
      return;
    }
    if (!action) {
      e.preventDefault();
      status.textContent = successMessage;
      form.reset();
    }
  });

  block.replaceChildren(form, status);
}
