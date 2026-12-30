/* eslint-disable */
/* global WebImporter */

/**
 * Parser for filter-bar (insights listing filter drop-downs).
 * Source: div.insights-filters-row > .insights-filters-left > .filter-dropdown
 *   button.filter-dropdown-trigger > span.filter-dropdown-text (label)
 *   .filter-dropdown-menu li .filter-dropdown-item-text (choices, only rendered when open)
 * Model (blocks/filter-bar/_filter-bar.json) item row: label | param | options (richtext list).
 * The captured page holds the drop-downs closed, so known choices and URL parameters read
 * from the live page are used when the menu is not in the DOM.
 */
const KNOWN = {
  services: {
    param: 'service',
    choices: ['Application and Modernization', 'Business Operations', 'Data & Analytics', 'DevOps',
      'Digital Commerce', 'Digital Experience', 'Digital Marketing', 'Global Capability Centers',
      'Managed', 'Mobility', 'Product Experience Management', 'Quality Engineering', 'Retail'],
  },
  industries: { param: 'industry', choices: ['Financial Services', 'Manufacturing', 'Retail'] },
  capabilities: {
    param: 'capability',
    choices: ['Artificial Intelligence', 'Automation', 'CICD Workflow', 'Cybersecurity',
      'Data Engineering Tools', 'Data Governance', 'Generative AI', 'Integrations',
      'Inventory Management', 'MACH Architecture', 'Omnichannel', 'Order Management',
      'Personalization', 'Search', 'Supply Chain Management'],
  },
  partners: {
    param: 'partner',
    choices: ['Adobe', 'Akeneo', 'Algolia', 'Amplience', 'BigCommerce', 'Boomi', 'Builder.io',
      'Bynder', 'Cloudinary', 'Commerce Layer', 'Commerce Scayle', 'Commercetools', 'Contentful',
      'Contentstack', 'Coveo', 'Databricks', 'Datadog', 'Dynamic Yield', 'Fluent Commerce',
      'Google Cloud', 'Kibo', 'Liferay', 'Marketplacer', 'Microsoft', 'Salesforce', 'Salsify',
      'Sauce Labs', 'Shopify', 'Syndigo', 'Talon.One', 'Tricentis', 'Vercel', 'dotCMS'],
  },
  solutions: { param: 'solution', choices: ['BEAT™', 'ContentHubGPT™', 'NEON™', 'Nitrate™'] },
  'content type': {
    param: 'type',
    choices: ['Blogs', 'Case Studies', 'White Papers', 'Newsletters', 'Events', 'Webinars', 'Newsroom'],
  },
};

function clean(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

function hinted(document, field, node) {
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(` field:${field} `));
  if (typeof node === 'string') frag.appendChild(document.createTextNode(node));
  else frag.appendChild(node);
  return frag;
}

export default function parse(element, { document }) {
  const cells = [];
  const dropdowns = [...element.querySelectorAll('.filter-dropdown')];

  dropdowns.forEach((dd) => {
    const trigger = dd.querySelector('.filter-dropdown-text, .filter-dropdown-trigger, button');
    const label = clean(trigger && trigger.textContent);
    if (!label) return;
    const known = KNOWN[label.toLowerCase()] || {};
    let choices = [...dd.querySelectorAll('.filter-dropdown-item-text, [role="option"]')]
      .map((el) => clean(el.textContent)).filter(Boolean);
    choices = [...new Set(choices)];
    if (!choices.length && known.choices) choices = known.choices;

    const ul = document.createElement('ul');
    choices.forEach((c) => {
      const li = document.createElement('li');
      li.textContent = c;
      ul.appendChild(li);
    });

    cells.push([
      hinted(document, 'label', label),
      hinted(document, 'param', known.param || ''),
      choices.length ? hinted(document, 'options', ul) : '',
    ]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'filter-bar', cells });
  element.replaceWith(block);
}
