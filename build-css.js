const { exec } = require('child_process');
// Define input and output file mappings
const fileMappings = [
  {
    input: './styles/tailwind.css',
    output: './styles/styles.css',
  },
  {
    content: ['./blocks/quote/quote.js'],
    output: './blocks/quote/quote.css',
    wrapper: 'quote-wrapper',
  },
  {
    content: ['./blocks/carousel/carousel.js'],
    output: './blocks/carousel/carousel.css',
    wrapper: 'carousel-wrapper',
  },
  {
    content: ['./blocks/article/article.js'],
    output: './blocks/article/article.css',
    wrapper: 'article-wrapper',
  },
  {
    content: ['./blocks/media-spotlight/media-spotlight.js'],
    output: './blocks/media-spotlight/media-spotlight.css',
    wrapper: 'media-spotlight-wrapper',
  },
  {
    content: ['./blocks/faq/faq.js'],
    output: './blocks/faq/faq.css',
    wrapper: 'faq-wrapper',
  },
  {
    content: ['./blocks/page-tabs/page-tabs.js'],
    output: './blocks/page-tabs/page-tabs.css',
    wrapper: 'page-tabs-wrapper',
  },
  {
    content: ['./blocks/list/list.js'],
    output: './blocks/list/list.css',
    wrapper: 'list-wrapper',
  },
];
const watch = process.argv[2];
// Loop through each file mapping and run Tailwind CSS CLI
fileMappings.forEach(({
  content, input, output, wrapper,
}) => {
  process.env.IMPORTANT_WRAPPER = `.${wrapper}`;
  const command = `npx tailwindcss ${input ? `-i ${input}` : './styles/proxy-tailwind.css'} ${content ? `--content ${content}` : ''} -o ${output} ${watch ? '--watch' : ''}`;
  exec(command, (error, stdout, stderr) => {
    if (error) {
      // eslint-disable-next-line no-console
      console.error(`Error compiling ${input}:`, error);
      return;
    }
    // eslint-disable-next-line no-console
    console.log(stdout);
    // eslint-disable-next-line no-console
    console.error(stderr);
  });
});
