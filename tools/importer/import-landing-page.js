/* eslint-disable */
/* global WebImporter */

import anchorMenuParser from './parsers/anchor-menu.js';
import heroServiceParser from './parsers/hero-service.js';
import cardsTextParser from './parsers/cards-text.js';
import newsletterSignupParser from './parsers/newsletter-signup.js';
import cardsStatsParser from './parsers/cards-stats.js';
import cardsSegmentParser from './parsers/cards-segment.js';
import calloutParser from './parsers/callout.js';
import carouselRelatedParser from './parsers/carousel-related.js';
import gspannCleanupTransformer from './transformers/gspann-cleanup.js';
import gspannDamAssetsTransformer from './transformers/gspann-dam-assets.js';
import gspannLinksTransformer from './transformers/gspann-links.js';
import gspannSectionsTransformer from './transformers/gspann-sections.js';

const PAGE_TEMPLATE = {
  "name": "landing-page",
  "urls": [
    "https://www.gspann.com/industries/distribution-logistics",
    "https://www.gspann.com/industries/financial-services",
    "https://www.gspann.com/industries/manufacturing",
    "https://www.gspann.com/industries/retail-ecommerce",
    "https://www.gspann.com/services/application-services-and-modernization",
    "https://www.gspann.com/services/business-operations",
    "https://www.gspann.com/services/data-analytics",
    "https://www.gspann.com/services/devops",
    "https://www.gspann.com/services/digital-commerce",
    "https://www.gspann.com/services/digital-experience",
    "https://www.gspann.com/services/digital-marketing",
    "https://www.gspann.com/services/global-capability-centers",
    "https://www.gspann.com/services/managed-services-operations",
    "https://www.gspann.com/services/mobility",
    "https://www.gspann.com/services/product-experience-management",
    "https://www.gspann.com/services/quality-engineering",
    "https://www.gspann.com/services/retail-domain-services",
    "https://www.gspann.com/solutions/ace",
    "https://www.gspann.com/solutions/argus",
    "https://www.gspann.com/solutions/beat",
    "https://www.gspann.com/solutions/cadmium",
    "https://www.gspann.com/solutions/carbon",
    "https://www.gspann.com/solutions/datasentry",
    "https://www.gspann.com/solutions/nitrate",
    "https://www.gspann.com/solutions/vivid"
  ],
  "description": "Service, solution and industry landing page opening with a text-on-photo hero, followed by columns and card grid sections",
  "blocks": [
    {
      "name": "anchor-menu",
      "instances": [
        "#main-content > nav.secondary-nav"
      ]
    },
    {
      "name": "hero-service",
      "instances": [
        "#main-content > section.service-hero"
      ],
      "pageInstances": {
        "https://www.gspann.com/industries/distribution-logistics": [
          "#main-content > section.service-hero.no-gradient"
        ],
        "https://www.gspann.com/industries/financial-services": [
          "#main-content > section.service-hero.no-gradient"
        ],
        "https://www.gspann.com/industries/manufacturing": [
          "#main-content > section.service-hero.no-gradient"
        ],
        "https://www.gspann.com/industries/retail-ecommerce": [
          "#main-content > section.service-hero.no-gradient"
        ]
      }
    },
    {
      "name": "cards-text",
      "instances": [
        "#solutions div.offerings-grid"
      ],
      "pageInstances": {
        "https://www.gspann.com/industries/distribution-logistics": [
          "#solutions > div > div.offerings-grid"
        ],
        "https://www.gspann.com/industries/financial-services": [
          "#solutions > div > div.offerings-grid"
        ],
        "https://www.gspann.com/industries/manufacturing": [
          "#solutions > div > div.offerings-grid"
        ],
        "https://www.gspann.com/industries/retail-ecommerce": [
          "#solutions > div > div.offerings-grid"
        ]
      }
    },
    {
      "name": "newsletter-signup",
      "instances": [
        "#approach div.cta-banner-form-wrapper"
      ],
      "pageInstances": {
        "https://www.gspann.com/industries/distribution-logistics": [
          "#approach > div > div > div"
        ],
        "https://www.gspann.com/industries/financial-services": [
          "#approach > div > div > div"
        ],
        "https://www.gspann.com/industries/manufacturing": [
          "#approach > div > div > div"
        ],
        "https://www.gspann.com/industries/retail-ecommerce": [
          "#approach > div > div > div"
        ]
      }
    },
    {
      "name": "cards-stats",
      "instances": [
        "#impact div.impact-metrics-grid"
      ],
      "pageInstances": {
        "https://www.gspann.com/industries/distribution-logistics": [
          "#impact > div > div.impact-metrics-grid"
        ],
        "https://www.gspann.com/industries/financial-services": [
          "#impact > div > div.impact-metrics-grid"
        ],
        "https://www.gspann.com/industries/manufacturing": [
          "#impact > div > div.impact-metrics-grid"
        ],
        "https://www.gspann.com/industries/retail-ecommerce": [
          "#impact > div > div.impact-metrics-grid"
        ]
      }
    },
    {
      "name": "cards-segment",
      "instances": [
        "#expertise div.sub-industries-grid"
      ],
      "pageInstances": {
        "https://www.gspann.com/industries/distribution-logistics": [
          "#expertise > div > div.sub-industries-grid"
        ],
        "https://www.gspann.com/industries/financial-services": [
          "#expertise > div > div.sub-industries-grid"
        ],
        "https://www.gspann.com/industries/manufacturing": [
          "#expertise > div > div.sub-industries-grid"
        ],
        "https://www.gspann.com/industries/retail-ecommerce": [
          "#expertise > div > div.sub-industries-grid"
        ]
      }
    },
    {
      "name": "callout",
      "instances": [
        "#connect div.connect-cta-card"
      ],
      "pageInstances": {
        "https://www.gspann.com/industries/distribution-logistics": [
          "#connect > div > div.connect-cta-card"
        ],
        "https://www.gspann.com/industries/financial-services": [
          "#connect > div > div.connect-cta-card"
        ],
        "https://www.gspann.com/industries/manufacturing": [
          "#connect > div > div.connect-cta-card"
        ],
        "https://www.gspann.com/industries/retail-ecommerce": [
          "#connect > div > div.connect-cta-card"
        ]
      }
    },
    {
      "name": "carousel-related",
      "instances": [
        "#main-content > section.resource-carousel-section > div"
      ],
      "pageInstances": {
        "https://www.gspann.com/industries/distribution-logistics": [
          "#main-content > section.resource-carousel-section > div"
        ],
        "https://www.gspann.com/industries/financial-services": [
          "#main-content > section.resource-carousel-section > div"
        ],
        "https://www.gspann.com/industries/manufacturing": [
          "#main-content > section.resource-carousel-section > div"
        ],
        "https://www.gspann.com/industries/retail-ecommerce": [
          "#main-content > section.resource-carousel-section > div"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "anchor-nav",
      "name": "In-page menu",
      "selector": [
        "#main-content > nav.secondary-nav"
      ],
      "style": null,
      "blocks": [
        "anchor-menu"
      ],
      "defaultContent": []
    },
    {
      "id": "hero",
      "name": "Hero",
      "selector": [
        "#main-content > section.service-hero"
      ],
      "style": null,
      "blocks": [
        "hero-service"
      ],
      "defaultContent": []
    },
    {
      "id": "solutions",
      "name": "Solutions",
      "selector": [
        "#solutions"
      ],
      "style": null,
      "anchor": "solutions",
      "blocks": [
        "cards-text"
      ],
      "defaultContent": [
        "#solutions div.section-header > span",
        "#solutions div.section-header > h2",
        "#solutions div.section-header > p"
      ]
    },
    {
      "id": "approach",
      "name": "Get started CTA",
      "selector": [
        "#approach"
      ],
      "style": "cta-gradient",
      "blocks": [
        "newsletter-signup"
      ],
      "defaultContent": [
        "#approach div.cta-banner-content > h2",
        "#approach div.cta-banner-content > p"
      ]
    },
    {
      "id": "impact",
      "name": "Impact",
      "selector": [
        "#impact"
      ],
      "style": "light-grey",
      "anchor": "impact",
      "blocks": [
        "cards-stats"
      ],
      "defaultContent": [
        "#impact div.section-header > span",
        "#impact div.section-header > h2",
        "#impact div.section-header > p"
      ]
    },
    {
      "id": "expertise",
      "name": "Specializations",
      "selector": [
        "#expertise"
      ],
      "style": "light-blue",
      "anchor": "expertise",
      "blocks": [
        "cards-segment"
      ],
      "defaultContent": [
        "#expertise div.section-header > span",
        "#expertise div.section-header > h2",
        "#expertise div.section-header > p"
      ]
    },
    {
      "id": "connect",
      "name": "Leadership CTA",
      "selector": [
        "#connect"
      ],
      "style": null,
      "anchor": "connect",
      "blocks": [
        "callout"
      ],
      "defaultContent": [
        "#connect div.section-header > span",
        "#connect div.section-header > h2"
      ]
    },
    {
      "id": "resources",
      "name": "Publications and resources",
      "selector": [
        "#main-content > section.resource-carousel-section"
      ],
      "style": "light-grey",
      "blocks": [
        "carousel-related"
      ],
      "defaultContent": []
    }
  ],
  "pageCleanup": {
    "https://www.gspann.com/industries/distribution-logistics": [
      "#ch2-dialog",
      "div.mobile-menu-overlay",
      "div.mobile-menu-backdrop",
      "div.ch2-settings.ch2-settings-scan"
    ],
    "https://www.gspann.com/industries/financial-services": [
      "#ch2-dialog",
      "div.mobile-menu-overlay",
      "div.mobile-menu-backdrop",
      "div.ch2-settings.ch2-settings-scan"
    ],
    "https://www.gspann.com/industries/manufacturing": [
      "#ch2-dialog",
      "div.mobile-menu-overlay",
      "div.mobile-menu-backdrop",
      "div.ch2-settings.ch2-settings-scan"
    ],
    "https://www.gspann.com/industries/retail-ecommerce": [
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
  'anchor-menu': anchorMenuParser,
  'hero-service': heroServiceParser,
  'cards-text': cardsTextParser,
  'newsletter-signup': newsletterSignupParser,
  'cards-stats': cardsStatsParser,
  'cards-segment': cardsSegmentParser,
  'callout': calloutParser,
  'carousel-related': carouselRelatedParser,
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
