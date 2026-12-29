/* eslint-disable */
/* global WebImporter */

import cardsIconParser from './parsers/cards-icon.js';
import downloadFormParser from './parsers/download-form.js';
import cardsTextParser from './parsers/cards-text.js';
import newsletterSignupParser from './parsers/newsletter-signup.js';
import gspannCleanupTransformer from './transformers/gspann-cleanup.js';
import gspannDamAssetsTransformer from './transformers/gspann-dam-assets.js';
import gspannLinksTransformer from './transformers/gspann-links.js';
import gspannSectionsTransformer from './transformers/gspann-sections.js';

const PAGE_TEMPLATE = {
  "name": "contact-form",
  "urls": [
    "https://www.gspann.com/contact"
  ],
  "description": "Contact page built around a form with supporting text and office location cards",
  "blocks": [
    {
      "name": "cards-icon",
      "instances": [
        "#main-content > section.contact-options-section div.contact-options-grid"
      ],
      "pageInstances": {
        "https://www.gspann.com/contact": [
          "#main-content > section.contact-options-section > div > div.contact-options-grid"
        ]
      }
    },
    {
      "name": "download-form",
      "instances": [
        "#main-content > section.contact-form-section form.contact-form"
      ],
      "pageInstances": {
        "https://www.gspann.com/contact": [
          "#main-content > section.contact-form-section > div > div > form"
        ]
      }
    },
    {
      "name": "cards-text",
      "instances": [
        "#main-content > section.headquarters-section div.headquarters-grid",
        "#main-content > section.regional-offices-section div.offices-grid",
        "#main-content > section.delivery-centers-section div.offices-grid"
      ],
      "pageInstances": {
        "https://www.gspann.com/contact": [
          "#main-content > section.headquarters-section > div > div.headquarters-grid",
          "#main-content > section.regional-offices-section > div > div.offices-grid",
          "#main-content > section.delivery-centers-section > div > div.offices-grid"
        ]
      }
    },
    {
      "name": "newsletter-signup",
      "instances": [
        "#main-content > section.cta-banner div.cta-banner-form-wrapper"
      ],
      "pageInstances": {
        "https://www.gspann.com/contact": [
          "#main-content > section.cta-banner > div > div > div"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "contact-hero",
      "name": "Contact hero",
      "selector": [
        "#main-content > section.contact-hero"
      ],
      "style": "page-hero-centered",
      "blocks": [],
      "defaultContent": [
        "#main-content > section.contact-hero div.contact-hero-content"
      ]
    },
    {
      "id": "contact-options",
      "name": "Contact options",
      "selector": [
        "#main-content > section.contact-options-section"
      ],
      "style": null,
      "blocks": [
        "cards-icon"
      ],
      "defaultContent": [
        "#main-content > section.contact-options-section div.section-header > span",
        "#main-content > section.contact-options-section div.section-header > h2"
      ]
    },
    {
      "id": "contact-form",
      "name": "Contact form",
      "selector": [
        "#main-content > section.contact-form-section"
      ],
      "style": "light-lavender",
      "blocks": [
        "download-form"
      ],
      "defaultContent": [
        "#main-content > section.contact-form-section div.contact-form-wrapper > h2"
      ]
    },
    {
      "id": "headquarters",
      "name": "Headquarters",
      "selector": [
        "#main-content > section.headquarters-section"
      ],
      "style": "light-grey",
      "blocks": [
        "cards-text"
      ],
      "defaultContent": [
        "#main-content > section.headquarters-section div.section-header > span",
        "#main-content > section.headquarters-section div.section-header > h2"
      ]
    },
    {
      "id": "regional-offices",
      "name": "Regional offices",
      "selector": [
        "#main-content > section.regional-offices-section"
      ],
      "style": null,
      "blocks": [
        "cards-text"
      ],
      "defaultContent": [
        "#main-content > section.regional-offices-section div.section-header"
      ]
    },
    {
      "id": "delivery-centers",
      "name": "Delivery centers",
      "selector": [
        "#main-content > section.delivery-centers-section"
      ],
      "style": "light-grey",
      "blocks": [
        "cards-text"
      ],
      "defaultContent": [
        "#main-content > section.delivery-centers-section div.section-header"
      ]
    },
    {
      "id": "newsletter",
      "name": "Newsletter CTA",
      "selector": [
        "#main-content > section.cta-banner"
      ],
      "style": "cta-gradient",
      "blocks": [
        "newsletter-signup"
      ],
      "defaultContent": [
        "#main-content > section.cta-banner div.cta-banner-content > h2",
        "#main-content > section.cta-banner div.cta-banner-content > p"
      ]
    }
  ],
  "pageCleanup": {
    "https://www.gspann.com/contact": [
      "#ch2-dialog",
      "div.mobile-menu-overlay",
      "div.mobile-menu-backdrop",
      "div.ch2-settings.ch2-settings-scan"
    ]
  }
};

// Every migrated page lives under this folder (user requirement).
const PATH_PREFIX = '/sai-alakunta-training';
const CONTENT_SITE_ROOT = '/content/eds-training-2';

const parsers = {
  'cards-icon': cardsIconParser,
  'download-form': downloadFormParser,
  'cards-text': cardsTextParser,
  'newsletter-signup': newsletterSignupParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [gspannSectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections (gspann-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
const transformers = [gspannCleanupTransformer, gspannLinksTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
// Catalog selectors (pageInstances, pageCleanup) count the <script> and <hr> elements the importer
// removes before transform, so a catalog template finds its targets in preprocess.
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
  const pageKey = (u) => {
    try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
    catch { return u; }
  };
  const key = pageKey(url);
  const claim = (blockDef, selector) => {
    let matches = [];
    try { matches = document.querySelectorAll(selector); } catch { return; }
    matches.forEach((element) => {
      if (pageBlocks.some((b) => b.element === element || b.element.contains(element) || element.contains(b.element))) return;
      pageBlocks.push({ name: blockDef.name, selector, element });
    });
  };
  template.blocks.forEach((blockDef) => {
    const entry = Object.entries(blockDef.pageInstances || {}).find(([u]) => pageKey(u) === key);
    (entry ? entry[1] : []).forEach((selector) => claim(blockDef, selector));
  });
  template.blocks.forEach((blockDef) => (blockDef.instances || []).forEach((selector) => claim(blockDef, selector)));
  return pageBlocks;
}

// Runs the early transformers, then marks each block and section target with an attribute: the
// importer re-creates the body before transform, so only attributes survive, not element references.
function markPageTargets(payload) {
  const { document, params } = payload;
  executeTransformers('beforeTransform', document.body, payload, earlyTransformers);
  const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
    element.setAttribute('data-excat-block', String(i));
    return { name, selector };
  });
  const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
    const target = (section.selector || []).map((s) => { try { return document.querySelector(s); } catch { return null; } }).find(Boolean);
    if (!target) return section;
    target.setAttribute('data-excat-section', String(i));
    return { ...section, selector: [`[data-excat-section="${i}"]`] };
  });
  params.targets = { blocks, template: { ...PAGE_TEMPLATE, sections } };
}

export default {
  preprocess: (payload) => {
    if (CATALOG) markPageTargets(payload);
  },
  transform: (payload) => {
    const { document, url, params } = payload;
    const main = document.body;
    params.fragments = [];

    if (!params.targets) markPageTargets(payload);
    const pageBlocks = params.targets.blocks
      .map((block, i) => ({ ...block, element: document.querySelector(`[data-excat-block="${i}"]`) }))
      .filter((block) => block.element);
    executeTransformers('beforeTransform', main, { ...payload, pageBlocks }, lateTransformers);

    pageBlocks.forEach((block) => {
      if (!main.contains(block.element)) return;
      const parser = parsers[block.name];
      if (!parser) return;
      try { parser(block.element, { document, url, params }); }
      catch (e) { console.error(`Failed to parse ${block.name} (${block.selector}):`, e); }
    });

    executeTransformers('afterTransform', main, payload);

    main.appendChild(document.createElement('hr'));
    // Page metadata, plus this section's own nav and footer fragments (user requirement).
    const meta = WebImporter.Blocks.getMetadata(document) || {};
    // AEM content paths: AEM Author resolves them; Edge Delivery publishes them under PATH_PREFIX.
    meta.nav = `${CONTENT_SITE_ROOT}${PATH_PREFIX}/nav`;
    meta.footer = `${CONTENT_SITE_ROOT}${PATH_PREFIX}/footer`;
    // SEO keywords, when the source page declares them.
    const keywords = document.querySelector('meta[name="keywords"]')?.getAttribute('content');
    if (keywords && !meta.Keywords) meta.Keywords = keywords;
    main.append(WebImporter.Blocks.getMetadataBlock(document, meta));
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
    // Localize assets into the training DAM folder (must run after the image-URL rules).
    params.damAssets = [];
    executeTransformers('afterRules', main, payload, [gspannDamAssetsTransformer]);

    // A fragment's nodes left `main` before afterTransform: finalize it the same way, without the
    // page-only section breaks and metadata.
    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      executeTransformers('afterRules', element, payload, [gspannDamAssetsTransformer]);
    });

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    const path = WebImporter.FileUtils.sanitizePath(`${PATH_PREFIX}${rawPath === '' ? '/index' : rawPath}`);

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name), damAssets: JSON.stringify(params.damAssets) },
    }, ...params.fragments];
  },
};
