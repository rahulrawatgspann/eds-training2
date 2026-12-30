import autoHero from '../../blocks/auto-hero/auto-hero.js';

export default function decorateProductLandingTemplate(main) {
  if (!main) return;

  if (!document.body.classList.contains('product-landing-page')) {
    return;
  }

  const sections = main.querySelectorAll(':scope > .section');

  sections.forEach((section, index) => {
    section.classList.add('product-page-section');

    if (index === 0) {
      section.classList.add('product-page-hero-section');

      const heroBlock = section.querySelector('.auto-hero');

      if (heroBlock) {
        autoHero(heroBlock);
      }
    }
  });
}
