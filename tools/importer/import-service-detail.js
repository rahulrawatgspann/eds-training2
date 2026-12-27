/* eslint-disable */
/* global WebImporter */

import anchorNavParser from './parsers/anchor-nav.js';
import heroServiceParser from './parsers/hero-service.js';
import cardsServicesParser from './parsers/cards-services.js';
import carouselServiceParser from './parsers/carousel-service.js';
import cardsTechnologyParser from './parsers/cards-technology.js';
import emailSignupParser from './parsers/email-signup.js';
import cardsStatsParser from './parsers/cards-stats.js';
import cardsResourcesParser from './parsers/cards-resources.js';
import cleanupTransformer from './transformers/gspann-cleanup.js';
import sectionsTransformer from './transformers/gspann-sections.js';

const PAGE_TEMPLATE = {
  "name": "service-detail",
  "urls": [
    "https://www.gspann.com/services/application-services-and-modernization"
  ],
  "description": "Service landing page with hero banner, stats cards, service cards, carousel, technology logos, resource cards and email signup",
  "blocks": [
    {
      "name": "anchor-nav",
      "instances": [
        "nav.secondary-nav"
      ]
    },
    {
      "name": "hero-service",
      "instances": [
        "section.service-hero"
      ],
      "pageInstances": {
        "https://www.gspann.com/services/application-services-and-modernization": [
          "#main-content > section.service-hero.no-gradient"
        ]
      }
    },
    {
      "name": "cards-services",
      "instances": [
        "section.services .capabilities-flat-grid"
      ],
      "pageInstances": {
        "https://www.gspann.com/services/application-services-and-modernization": [
          "#services > div > div.capabilities-flat-grid"
        ]
      }
    },
    {
      "name": "carousel-service",
      "instances": [
        "section.services .capability-carousel"
      ],
      "pageInstances": {
        "https://www.gspann.com/services/application-services-and-modernization": [
          "#services > div > div.capability-carousel > div.capability-carousel-nav",
          "#services > div > div.capability-carousel > div.capability-carousel-card"
        ]
      }
    },
    {
      "name": "cards-technology",
      "instances": [
        ".platforms-categories-wrapper"
      ],
      "pageInstances": {
        "https://www.gspann.com/services/application-services-and-modernization": [
          "#platforms > div > div.platforms-categories-wrapper"
        ]
      }
    },
    {
      "name": "email-signup",
      "instances": [
        "section.cta-banner .cta-banner-form-wrapper"
      ],
      "pageInstances": {
        "https://www.gspann.com/services/application-services-and-modernization": [
          "#approach > div > div > div"
        ]
      }
    },
    {
      "name": "cards-stats",
      "instances": [
        "section.service-impact .impact-metrics-grid"
      ],
      "pageInstances": {
        "https://www.gspann.com/services/application-services-and-modernization": [
          "#results > div > div.impact-metrics-grid"
        ]
      }
    },
    {
      "name": "cards-resources",
      "instances": [
        "section.resource-carousel-section .rc-track"
      ],
      "pageInstances": {
        "https://www.gspann.com/services/application-services-and-modernization": [
          "#insights > div > div.rc-track"
        ]
      }
    }
  ],
  "sections": [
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
        "section.services"
      ],
      "style": null,
      "blocks": [
        "cards-services",
        "carousel-service"
      ],
      "defaultContent": [
        "section.services .section-header > span",
        "section.services .section-header > h2",
        "section.services .section-header > p"
      ]
    },
    {
      "id": "platforms",
      "name": "platforms",
      "selector": [
        "#platforms"
      ],
      "style": "light-blue",
      "blocks": [
        "cards-technology"
      ],
      "defaultContent": [
        "#platforms .section-header > span",
        "#platforms .section-header > h2",
        "#platforms .section-header > p"
      ]
    },
    {
      "id": "cta-banner",
      "name": "cta-banner",
      "selector": [
        "section.cta-banner"
      ],
      "style": "dark",
      "blocks": [
        "email-signup"
      ],
      "defaultContent": [
        "section.cta-banner .cta-banner-title",
        "section.cta-banner .cta-banner-subtitle"
      ]
    },
    {
      "id": "impact",
      "name": "impact",
      "selector": [
        "section.service-impact"
      ],
      "style": "light-grey",
      "blocks": [
        "cards-stats"
      ],
      "defaultContent": [
        "section.service-impact .section-header > span",
        "section.service-impact .section-header > h2",
        "section.service-impact .section-header > p"
      ]
    },
    {
      "id": "insights",
      "name": "insights",
      "selector": [
        "section.resource-carousel-section"
      ],
      "style": "light-grey",
      "blocks": [
        "cards-resources"
      ],
      "defaultContent": [
        "section.resource-carousel-section .rc-header-text"
      ]
    },
    {
      "id": "leadership",
      "name": "leadership",
      "selector": [
        "section.service-connect"
      ],
      "style": null,
      "blocks": [],
      "defaultContent": [
        "section.service-connect .section-header > span",
        "section.service-connect .section-header > h2",
        "section.service-connect .leader-image-wrapper",
        "section.service-connect .leader-info > h3",
        "section.service-connect .leader-info > p",
        "section.service-connect .leader-info > button"
      ]
    }
  ],
  "pageCleanup": {
    "https://www.gspann.com/services/application-services-and-modernization": [
      "#ch2-dialog",
      "div.mobile-menu-overlay",
      "div.mobile-menu-backdrop",
      "div.ch2-settings.ch2-settings-scan"
    ]
  }
};

const parsers = {
  'anchor-nav': anchorNavParser,
  'hero-service': heroServiceParser,
  'cards-services': cardsServicesParser,
  'carousel-service': carouselServiceParser,
  'cards-technology': cardsTechnologyParser,
  'email-signup': emailSignupParser,
  'cards-stats': cardsStatsParser,
  'cards-resources': cardsResourcesParser,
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
