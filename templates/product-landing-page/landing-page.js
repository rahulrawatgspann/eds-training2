export default function decorateProductLandingTemplate(main) {
  if (!main) return;

  if (!document.body.classList.contains('product-landing-page')) {
    return;
  }

  main.classList.add(
    'product-landing-page-content',
    'w-full',
    'mx-auto',
  );

  const sections = main.querySelectorAll(':scope > .section');

  sections.forEach((section, index) => {
    section.classList.add('product-page-section');

    if (index === 0) {
      section.classList.add('product-page-hero-section');
    }
  });
}
