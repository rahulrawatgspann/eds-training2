import { createOptimizedPicture } from '../../scripts/aem.js';
import { moveInstrumentation } from '../../scripts/scripts.js';

const ARROW = 'h-11 w-11 border border-solid border-slate-200 bg-white text-2xl leading-none text-slate-700 shadow-sm hover:border-teal-700 hover:bg-teal-700 hover:text-white';

function createButton(className, label, text) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `m-0 cursor-pointer rounded-full p-0 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${className}`;
  button.setAttribute('aria-label', label);
  button.textContent = text;
  return button;
}

export default function decorate(block) {
  const track = document.createElement('ul');
  track.className = 'carousel-track relative m-0 flex list-none snap-x snap-mandatory overflow-x-auto rounded-3xl border border-slate-200 bg-white p-0 shadow-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden';

  [...block.children].forEach((row) => {
    const slide = document.createElement('li');
    slide.className = 'carousel-slide shrink-0 basis-full snap-start';
    moveInstrumentation(row, slide);

    const [media, content] = row.children;
    if (media) {
      media.className = 'carousel-media [&_img]:block [&_img]:aspect-video [&_img]:w-full [&_img]:object-cover';
      slide.append(media);
    }
    if (content) {
      content.className = 'carousel-content px-6 py-6 text-center leading-relaxed text-slate-600 md:px-12 md:py-8 [&_h2]:text-slate-900 [&_h3]:text-slate-900 [&_a]:text-teal-800 [&_a]:underline [&_a]:underline-offset-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6 [&>:first-child]:mt-0 [&>:last-child]:mb-0';
      slide.append(content);
    }
    track.append(slide);
  });

  track.querySelectorAll('picture > img').forEach((img) => {
    const picture = createOptimizedPicture(img.src, img.alt, false, [{ width: '1600' }]);
    moveInstrumentation(img, picture.querySelector('img'));
    img.closest('picture').replaceWith(picture);
  });

  block.classList.add('my-8');
  block.replaceChildren(track);
  block.setAttribute('role', 'region');
  block.setAttribute('aria-roledescription', 'carousel');

  const slides = [...track.children];
  if (slides.length < 2) return;

  let current = 0;
  const goTo = (index, behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth') => {
    const next = (index + slides.length) % slides.length;
    track.scrollTo({ left: slides[next].offsetLeft, behavior });
  };

  const nav = document.createElement('div');
  nav.className = 'mt-5 flex flex-wrap items-center justify-center gap-2';
  const prev = createButton(ARROW, 'Previous slide', '‹');
  const nextButton = createButton(ARROW, 'Next slide', '›');
  const dots = slides.map((slide, i) => {
    const dot = createButton('h-2.5 w-2.5 border-0 bg-slate-300 hover:bg-slate-500 aria-[current=true]:w-8 aria-[current=true]:bg-teal-700', `Show slide ${i + 1}`, '');
    dot.addEventListener('click', () => goTo(i));
    return dot;
  });
  nav.append(prev, ...dots, nextButton);
  block.append(nav);

  prev.addEventListener('click', () => goTo(current - 1));
  nextButton.addEventListener('click', () => goTo(current + 1));

  const setActive = (index) => {
    current = index;
    dots.forEach((dot, i) => dot.setAttribute('aria-current', i === index));
    slides.forEach((slide, i) => { slide.inert = i !== index; });
  };
  setActive(0);

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setActive(slides.indexOf(entry.target));
    });
  }, { root: track, threshold: 0.6 });
  slides.forEach((slide) => observer.observe(slide));

  // Universal Editor: show the slide the author selects
  block.addEventListener('aue:ui-select', (event) => {
    const slide = event.target.closest('.carousel-slide');
    if (slide) goTo(slides.indexOf(slide), 'instant');
  });
}
