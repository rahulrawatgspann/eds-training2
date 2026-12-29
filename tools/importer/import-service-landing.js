/* eslint-disable */
/* global WebImporter */

import heroServiceParser from './parsers/hero-service.js';
import cardsServicesParser from './parsers/cards-services.js';
import carouselServicesParser from './parsers/carousel-services.js';
import cardsPartnersParser from './parsers/cards-partners.js';
import emailSignupParser from './parsers/email-signup.js';
import cardsStatsParser from './parsers/cards-stats.js';
import cardsInsightsParser from './parsers/cards-insights.js';
import cardsProfileParser from './parsers/cards-profile.js';
import cleanupTransformer from './transformers/gspann-cleanup.js';
import sectionsTransformer from './transformers/gspann-sections.js';

const PAGE_TEMPLATE = {
  "name": "service-landing",
  "urls": [
    "https://www.gspann.com/services/digital-commerce"
  ],
  "description": "Service landing page with sub-navigation, hero banner, capability card grid with carousel detail, partner logo cards, email signup band, stat tiles, insights card slider and contact profile",
  "blocks": [
    {
      "name": "hero-service",
      "instances": [
        "section.service-hero"
      ],
      "pageInstances": {
        "https://www.gspann.com/services/digital-commerce": [
          "#main-content > section.service-hero.no-gradient"
        ]
      }
    },
    {
      "name": "cards-services",
      "instances": [
        "div.capabilities-flat-grid"
      ],
      "pageInstances": {
        "https://www.gspann.com/services/digital-commerce": [
          "#services > div > div.capabilities-flat-grid"
        ]
      }
    },
    {
      "name": "carousel-services",
      "instances": [
        "div.capability-carousel"
      ],
      "pageInstances": {
        "https://www.gspann.com/services/digital-commerce": [
          "#services > div > div.capability-carousel"
        ]
      }
    },
    {
      "name": "cards-partners",
      "instances": [
        "div.platforms-categories-wrapper"
      ],
      "pageInstances": {
        "https://www.gspann.com/services/digital-commerce": [
          "#platforms > div > div.platforms-categories-wrapper"
        ]
      }
    },
    {
      "name": "email-signup",
      "instances": [
        "section.cta-banner div.cta-banner-form-wrapper"
      ],
      "pageInstances": {
        "https://www.gspann.com/services/digital-commerce": [
          "#approach > div > div > div"
        ]
      }
    },
    {
      "name": "cards-stats",
      "instances": [
        "div.impact-metrics-grid"
      ],
      "pageInstances": {
        "https://www.gspann.com/services/digital-commerce": [
          "#results > div > div.impact-metrics-grid"
        ]
      }
    },
    {
      "name": "cards-insights",
      "instances": [
        "div.rc-track"
      ],
      "pageInstances": {
        "https://www.gspann.com/services/digital-commerce": [
          "#insights > div > div.rc-track"
        ]
      }
    },
    {
      "name": "cards-profile",
      "instances": [
        "div.leadership-grid"
      ],
      "pageInstances": {
        "https://www.gspann.com/services/digital-commerce": [
          "#connect > div > div.leadership-grid"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "sub-nav",
      "name": "sub-navigation",
      "selector": [
        "nav.secondary-nav"
      ],
      "style": "brand-gradient",
      "blocks": [],
      "defaultContent": [
        "nav.secondary-nav h2.secondary-nav-title",
        "nav.secondary-nav ul.anchor-menu"
      ]
    },
    {
      "id": "hero",
      "name": "hero",
      "selector": [
        "section.service-hero"
      ],
      "style": null,
      "blocks": [
        "hero-service"
      ],
      "defaultContent": []
    },
    {
      "id": "capabilities",
      "name": "capabilities",
      "selector": [
        "#services"
      ],
      "style": null,
      "blocks": [
        "cards-services",
        "carousel-services"
      ],
      "defaultContent": [
        "#services div.section-header > span",
        "#services div.section-header > h2",
        "#services div.section-header > p"
      ]
    },
    {
      "id": "platforms",
      "name": "technology-ecosystem",
      "selector": [
        "#platforms"
      ],
      "style": "light",
      "blocks": [
        "cards-partners"
      ],
      "defaultContent": [
        "#platforms div.section-header > span",
        "#platforms div.section-header > h2",
        "#platforms div.section-header > p"
      ]
    },
    {
      "id": "cta",
      "name": "cta-banner",
      "selector": [
        "section.cta-banner"
      ],
      "style": "dark-gradient",
      "blocks": [
        "email-signup"
      ],
      "defaultContent": [
        "section.cta-banner h2.cta-banner-title",
        "section.cta-banner p.cta-banner-subtitle"
      ]
    },
    {
      "id": "impact",
      "name": "impact",
      "selector": [
        "#results"
      ],
      "style": "light",
      "blocks": [
        "cards-stats"
      ],
      "defaultContent": [
        "#results div.section-header > span",
        "#results div.section-header > h2",
        "#results div.section-header > p"
      ]
    },
    {
      "id": "insights",
      "name": "insights",
      "selector": [
        "#insights"
      ],
      "style": "light",
      "blocks": [
        "cards-insights"
      ],
      "defaultContent": [
        "#insights div.rc-header"
      ]
    },
    {
      "id": "connect",
      "name": "connect",
      "selector": [
        "#connect"
      ],
      "style": null,
      "blocks": [
        "cards-profile"
      ],
      "defaultContent": [
        "#connect div.section-header > span",
        "#connect div.section-header > h2"
      ]
    }
  ],
  "pageCleanup": {
    "https://www.gspann.com/services/digital-commerce": [
      "#ch2-dialog",
      "div.mobile-menu-overlay",
      "div.mobile-menu-backdrop",
      "div.ch2-settings.ch2-settings-scan"
    ]
  }
};

const parsers = {
  'hero-service': heroServiceParser,
  'cards-services': cardsServicesParser,
  'carousel-services': carouselServicesParser,
  'cards-partners': cardsPartnersParser,
  'email-signup': emailSignupParser,
  'cards-stats': cardsStatsParser,
  'cards-insights': cardsInsightsParser,
  'cards-profile': cardsProfileParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [sectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections ({sitename}-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
const transformers = [cleanupTransformer, ...lateTransformers, ...correctionTransformers];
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
    WebImporter.rules.createMetadata(main, document);
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // A fragment's nodes left `main` before afterTransform: finalize it the same way, without the
    // page-only section breaks and metadata.
    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
    });

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    const path = WebImporter.FileUtils.sanitizePath(rawPath === '' ? '/index' : rawPath);

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }, ...params.fragments];
  },
};
