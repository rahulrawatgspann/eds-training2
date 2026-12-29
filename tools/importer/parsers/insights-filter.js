/* eslint-disable */
/* global WebImporter */

/**
 * Parser: insights-filter
 * Source: section.all-resources-section div.insights-filters-row [insights-listing]
 *   div.filter-dropdown > button.filter-dropdown-trigger > span.filter-dropdown-text (label)
 * The option lists are loaded on click (not in the captured DOM), so the values below
 * were captured live from the source and are keyed by trigger label.
 * Item model fields: label (text), values (richtext <ul>), key (text, optional)
 * One row per filter: [label | values | key]  -> 'insights-filter (dropdowns)'
 * Content Type uses key "type" (matches data-type on cards-insights-listing items);
 * other filters leave the key empty (block slugifies the label / text-matches).
 */
const FILTER_VALUES = {
  Services: ['Application and Modernization', 'Business Operations', 'Data & Analytics', 'DevOps', 'Digital Commerce', 'Digital Experience', 'Digital Marketing', 'Global Capability Centers', 'Managed', 'Mobility', 'Product Experience Management', 'Quality Engineering', 'Retail'],
  Industries: ['Financial Services', 'Manufacturing', 'Retail'],
  Capabilities: ['Artificial Intelligence', 'Automation', 'CICD Workflow', 'Cybersecurity', 'Data Engineering Tools', 'Data Governance', 'Generative AI', 'Integrations', 'Inventory Management', 'MACH Architecture', 'Omnichannel', 'Order Management', 'Personalization', 'Search', 'Supply Chain Management'],
  Partners: ['Adobe', 'Akeneo', 'Algolia', 'Amplience', 'BigCommerce', 'Boomi', 'Builder.io', 'Bynder', 'Cloudinary', 'Commerce Layer', 'Commerce Scayle', 'Commercetools', 'Contentful', 'Contentstack', 'Coveo', 'Databricks', 'Datadog', 'Dynamic Yield', 'Fluent Commerce', 'Google Cloud', 'Kibo', 'Liferay', 'Marketplacer', 'Microsoft', 'Salesforce', 'Salsify', 'Sauce Labs', 'Shopify', 'Syndigo', 'Talon.One', 'Tricentis', 'Vercel', 'dotCMS'],
  Solutions: ['BEAT™', 'ContentHubGPT™', 'NEON™', 'Nitrate™'],
  'Content Type': ['Blogs', 'Case Studies', 'White Papers', 'Newsletters', 'Events', 'Webinars', 'Newsroom'],
};

const FILTER_KEYS = { 'Content Type': 'type' };

function withHint(document, name, nodes) {
  const frag = document.createDocumentFragment();
  frag.appendChild(document.createComment(` field:${name} `));
  (Array.isArray(nodes) ? nodes : [nodes]).forEach((n) => n && frag.appendChild(n));
  return frag;
}

export default function parse(element, { document }) {
  const cells = [];

  let triggers = [...element.querySelectorAll('.filter-dropdown-trigger')];
  if (!triggers.length) triggers = [...element.querySelectorAll('button')];

  triggers.forEach((trigger) => {
    const labelEl = trigger.querySelector('.filter-dropdown-text') || trigger;
    const label = labelEl.textContent.replace(/\s+/g, ' ').trim();
    if (!label) return;

    const values = FILTER_VALUES[label] || [];
    let valuesCell = '';
    if (values.length) {
      const ul = document.createElement('ul');
      values.forEach((v) => {
        const li = document.createElement('li');
        li.textContent = v;
        ul.append(li);
      });
      valuesCell = withHint(document, 'values', ul);
    }

    const key = FILTER_KEYS[label] || '';
    cells.push([
      withHint(document, 'label', document.createTextNode(label)),
      valuesCell,
      key ? withHint(document, 'key', document.createTextNode(key)) : '',
    ]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'insights-filter (dropdowns)', cells });
  element.replaceWith(block);
}
