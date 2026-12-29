/**
 * Email signup bar: an email field and a submit button.
 * Authored rows (one cell each): [placeholder text] [button label] [target link].
 * On submit the browser navigates to the target link with ?email=<value>.
 */
const RGB = /rgba?\(([^)]+)\)/g;

/** Parse "r, g, b[, a]" / "r g b / a" into numbers. */
function parseRgb(body) {
  const [r, g, b, a = 1] = body.split(/[\s,/]+/).filter(Boolean).map(Number);
  return {
    r, g, b, a,
  };
}

/** Relative luminance (0 dark .. 1 light) of an sRGB colour. */
function luminance({ r, g, b }) {
  const lin = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/**
 * Whether the block actually sits on a dark painted background. Walks up to the
 * nearest ancestor with a background colour or gradient and checks its luminance,
 * so the light-on-dark source look only applies when a dark band is really rendered.
 */
function onDarkBackground(block) {
  let el = block.parentElement;
  while (el) {
    const style = getComputedStyle(el);
    const stops = [...style.backgroundImage.matchAll(RGB)].map((m) => parseRgb(m[1]));
    if (stops.length) {
      const avg = stops.reduce((sum, c) => sum + luminance(c), 0) / stops.length;
      return avg < 0.4;
    }
    const bg = style.backgroundColor.match(/rgba?\(([^)]+)\)/);
    if (bg) {
      const color = parseRgb(bg[1]);
      if (color.a > 0.5) return luminance(color) < 0.4;
    }
    el = el.parentElement;
  }
  return false;
}

export default function decorate(block) {
  const rows = [...block.children];
  const cellText = (row) => (row ? row.textContent.trim() : '');
  const placeholder = cellText(rows[0]) || 'Enter your email address';
  const label = cellText(rows[1]) || 'Submit';
  const link = rows.map((r) => r.querySelector('a[href]')).find(Boolean);
  const action = link ? link.getAttribute('href') : '';

  const form = document.createElement('form');
  form.className = 'email-signup-form';
  form.method = 'get';
  if (action) form.action = action;

  const inputId = `email-signup-${Math.random().toString(36).slice(2, 8)}`;
  const srLabel = document.createElement('label');
  srLabel.className = 'email-signup-label';
  srLabel.htmlFor = inputId;
  srLabel.textContent = placeholder;

  const input = document.createElement('input');
  input.type = 'email';
  input.name = 'email';
  input.id = inputId;
  input.required = true;
  input.autocomplete = 'email';
  input.placeholder = placeholder;
  input.className = 'email-signup-input';

  const button = document.createElement('button');
  button.type = 'submit';
  button.className = 'email-signup-button';
  button.textContent = label;

  form.addEventListener('submit', (e) => {
    if (!action) e.preventDefault();
  });

  form.append(srLabel, input, button);
  block.replaceChildren(form);
  block.classList.toggle('email-signup-on-dark', onDarkBackground(block));
}
