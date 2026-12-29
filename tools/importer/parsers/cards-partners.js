/* eslint-disable */
/* global WebImporter */

/**
 * Parser for cards-partners.
 * Source: https://www.gspann.com/services/digital-commerce
 * Selector: div.platforms-categories-wrapper
 * Models (xwalk): cards-partners-category { text (richtext) },
 *   cards-partners-logo { image (reference, +imageAlt), link (aem-content, optional) }.
 * Flat list of rows, two columns each:
 *   Category row: [text: h4 heading + description] []
 *   Logo row(s):  [image] [link (when the source logo is linked)]
 * Logos follow their category; the block groups them into the preceding category.
 * Logos from every carousel page of a category are captured (not only the visible page).
 */
export default function parse(element, { document }) {
  const categories = [...element.querySelectorAll(':scope > .platform-category-card')];
  const cells = [];

  categories.forEach((category) => {
    const title = category.querySelector('.platform-category-title');
    const desc = category.querySelector('.platform-category-desc');

    const textFrag = document.createDocumentFragment();
    textFrag.appendChild(document.createComment(' field:text '));
    if (title) {
      const h4 = document.createElement('h4');
      h4.textContent = title.textContent.trim();
      textFrag.appendChild(h4);
    }
    if (desc) {
      const p = document.createElement('p');
      p.textContent = desc.textContent.trim();
      textFrag.appendChild(p);
    }
    cells.push([textFrag, '']);

    category.querySelectorAll('.platform-card').forEach((card) => {
      const srcImg = card.querySelector('img');
      if (!srcImg) return;
      const img = document.createElement('img');
      img.setAttribute('src', srcImg.getAttribute('src'));
      img.setAttribute('alt', srcImg.getAttribute('alt') || '');

      const imageFrag = document.createDocumentFragment();
      imageFrag.appendChild(document.createComment(' field:image '));
      imageFrag.appendChild(img);

      const srcLink = card.closest('a[href]') || card.querySelector('a[href]');
      let linkCell = '';
      if (srcLink) {
        const linkFrag = document.createDocumentFragment();
        linkFrag.appendChild(document.createComment(' field:link '));
        const a = document.createElement('a');
        a.setAttribute('href', srcLink.getAttribute('href'));
        a.textContent = srcLink.getAttribute('href');
        linkFrag.appendChild(a);
        linkCell = linkFrag;
      }
      cells.push([imageFrag, linkCell]);
    });
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-partners', cells });
  element.replaceWith(block);
}
