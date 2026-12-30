export default function decorateProductLandingTemplate(main) {
  if (!main) return;

  if (!document.body.classList.contains('product-landing-page')) {
    return;
  }

  const sections = [...main.children].filter((child) => (
    child.classList.contains('section')
  ));

  if (!sections.length) return;

  const heroSection = sections[0];

  heroSection.classList.add(
    'product-page-section',
    'product-page-hero-section',
  );

  if (heroSection.dataset.heroDecorated === 'true') return;

  const authoredComponents = [...heroSection.children];

  const imageComponent = authoredComponents.find((component) => (
    component.querySelector('picture, img')
  ));

  if (!imageComponent) {
    heroSection.classList.add('product-page-hero-no-image');
    return;
  }

  const contentComponents = authoredComponents.filter(
    (component) => component !== imageComponent,
  );

  if (!contentComponents.length) return;

  const layout = document.createElement('div');
  layout.className = [
    'product-hero-layout',
    'grid',
    'grid-cols-1',
    'md:grid-cols-2',
    'items-center',
    'gap-8',
    'lg:gap-12',
    'max-w-7xl',
    'mx-auto',
    'px-6',
    'py-12',
    'md:py-16',
  ].join(' ');

  const content = document.createElement('div');
  content.className = [
    'product-hero-content',
    'flex',
    'flex-col',
    'items-start',
    'gap-5',
  ].join(' ');

  const media = document.createElement('div');
  media.className = [
    'product-hero-media',
    'w-full',
    'overflow-hidden',
    'rounded-2xl',
  ].join(' ');

  contentComponents.forEach((component) => {
    content.append(component);
  });

  media.append(imageComponent);

  const heading = content.querySelector('h1, h2');

  if (heading) {
    heading.classList.add(
      'text-3xl',
      'md:text-5xl',
      'font-bold',
      'leading-tight',
      'text-gray-900',
    );
  }

  content.querySelectorAll('p').forEach((paragraph) => {
    paragraph.classList.add(
      'text-base',
      'md:text-lg',
      'leading-relaxed',
      'text-gray-600',
    );
  });

  media.querySelectorAll('img').forEach((image) => {
    image.classList.add(
      'block',
      'w-full',
      'h-full',
      'object-cover',
      'rounded-2xl',
    );
  });

  layout.append(content, media);

  heroSection.replaceChildren(layout);
  heroSection.dataset.heroDecorated = 'true';

  sections.slice(1).forEach((section) => {
    section.classList.add('product-page-section');
  });
}
