/**
 * Service hero: full-bleed background image with heading, intro text and a CTA
 * laid over it. Authored as an image cell and a rich text cell.
 */
export default function decorate(block) {
  const picture = block.querySelector('picture');
  const media = document.createElement('div');
  media.className = 'hero-service-media';
  if (picture) {
    const holder = picture.closest('p') || picture;
    media.append(picture);
    const emptyHolder = holder !== picture && !holder.textContent.trim() && !holder.children.length;
    if (emptyHolder) holder.remove();
  }

  const content = document.createElement('div');
  content.className = 'hero-service-content';
  [...block.querySelectorAll(':scope > div > div')].forEach((cell) => {
    while (cell.firstChild) content.append(cell.firstChild);
  });
  [...content.children].forEach((el) => {
    if (!el.textContent.trim() && !el.querySelector('picture, img')) el.remove();
  });

  if (!picture) block.classList.add('hero-service-no-image');
  block.replaceChildren(...(picture ? [media] : []), content);
}
