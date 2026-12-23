export default function decorateTemplate(doc) {
  const main = doc.querySelector('main');
  if (!main) return;

  main.classList.add('blog-page-main');
  main.querySelector('.hero')?.closest('.section')?.classList.add('blog-page-hero');
  main.querySelector('.cards')?.closest('.section')?.classList.add('blog-page-related');
}
