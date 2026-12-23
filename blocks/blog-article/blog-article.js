export default function decorate(block) {
  const article = document.createElement('article');
  [...block.children].forEach((row) => {
    [...row.children].forEach((cell) => {
      cell.classList.add(cell.querySelector('picture, img') && !cell.textContent.trim()
        ? 'blog-article-image' : 'blog-article-content');
      article.append(cell);
    });
  });
  block.replaceChildren(article);
}
