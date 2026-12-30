export default function decorate(block) {
  block.classList.add('blog-listing');

  const image = block.querySelector('picture img');

  if (image) {
    image.classList.add('blog-image');
    image.loading = 'lazy';
  }

  const paragraphs = block.querySelectorAll('p');

  paragraphs.forEach((paragraph, index) => {
    if (index === 0) {
      paragraph.classList.add('blog-description');
    } else if (index === 1) {
      paragraph.classList.add('published-date');
    }
  });
}
