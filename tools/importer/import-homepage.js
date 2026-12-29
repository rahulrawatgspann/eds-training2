/* eslint-disable */
/* global WebImporter */

import heroPromptParser from './parsers/hero-prompt.js';
import columnsStatsParser from './parsers/columns-stats.js';
import cardsLogoParser from './parsers/cards-logo.js';
import cardsServiceParser from './parsers/cards-service.js';
import cardsFeatureParser from './parsers/cards-feature.js';
import cardsArticleParser from './parsers/cards-article.js';
import ctaSubscribeParser from './parsers/cta-subscribe.js';
import cleanupTransformer from './transformers/gspann-cleanup.js';
import sectionsTransformer from './transformers/gspann-sections.js';
import damImages from './gspann-dam-images.json';

// Images are kept in AEM Assets (damImages.folder) instead of the source CDN: each known source
// image is pointed at its copy there. Runs after adjustImageUrls, which would otherwise make the
// DAM path absolute against the source site.
function useDamImages(root) {
  root.querySelectorAll('img[src]').forEach((img) => {
    let file = '';
    try {
      const { href } = new URL(img.getAttribute('src'));
      if (href.startsWith(damImages.source)) file = href.slice(damImages.source.length).split('?')[0];
    } catch (e) { return; }
    const name = damImages.images[file];
    if (name) img.setAttribute('src', `${damImages.folder}/${name}`);
    else if (file) console.warn(`Image not in gspann-dam-images.json, kept on the source CDN: ${file}`);
  });
}

const PAGE_TEMPLATE = {
  "name": "homepage",
  "urls": [
    "https://www.gspann.com/"
  ],
  "description": "Landing page with prompt hero, service and feature card grids, stats row, article teasers, partner logos and closing subscribe call to action",
  "blocks": [
    {
      "name": "hero-prompt",
      "instances": [
        "section.hero-section"
      ],
      "pageInstances": {
        "https://www.gspann.com/": [
          "#main-content > section.hero-section > div.hero-background"
        ]
      }
    },
    {
      "name": "columns-stats",
      "instances": [
        "section.metrics-section div.metrics-grid",
        "section.agentic-ai-section div.agentic-stats-grid"
      ],
      "pageInstances": {
        "https://www.gspann.com/": [
          "#impact > div > div.metrics-grid",
          "#main-content > section.agentic-ai-section > div > div.agentic-ai-stats > div.agentic-stats-grid"
        ]
      }
    },
    {
      "name": "cards-logo",
      "instances": [
        "section.partners div.partners-marquee"
      ],
      "pageInstances": {
        "https://www.gspann.com/": [
          "#main-content > section.webinar-banner",
          "#main-content > section.partners > div > div > div.partners-marquee"
        ]
      }
    },
    {
      "name": "cards-service",
      "instances": [
        "section#services div.services-grid"
      ],
      "pageInstances": {
        "https://www.gspann.com/": [
          "#services > div > div.services-grid"
        ]
      }
    },
    {
      "name": "cards-feature",
      "instances": [
        "section.agentic-ai-section div.agentic-ai-grid",
        "section.industries-section div.industries-grid"
      ],
      "pageInstances": {
        "https://www.gspann.com/": [
          "#main-content > section.agentic-ai-section > div > div.agentic-ai-grid",
          "#main-content > section.industries-section > div > div.industries-grid"
        ]
      }
    },
    {
      "name": "cards-article",
      "instances": [
        "section.insights div.rc-track"
      ],
      "pageInstances": {
        "https://www.gspann.com/": [
          "#insights > div > div.resource-carousel-inline > div.rc-track"
        ]
      }
    },
    {
      "name": "cta-subscribe",
      "instances": [
        "section.contact-section"
      ],
      "pageInstances": {
        "https://www.gspann.com/": [
          "#contact"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "hero",
      "name": "Hero",
      "selector": [
        "#main-content > section.hero-section"
      ],
      "style": null,
      "blocks": [
        "hero-prompt"
      ],
      "defaultContent": []
    },
    {
      "id": "webinar-banner",
      "name": "Webinar banner",
      "selector": [
        "#main-content > section.webinar-banner"
      ],
      "style": "lavender",
      "blocks": [],
      "defaultContent": [
        "section.webinar-banner .webinar-tag",
        "section.webinar-banner .webinar-title",
        "section.webinar-banner .webinar-cta",
        "section.webinar-banner .webinar-speaker-photo",
        "section.webinar-banner .webinar-speaker-name",
        "section.webinar-banner .webinar-speaker-title"
      ]
    },
    {
      "id": "impact",
      "name": "Our impact",
      "selector": [
        "#impact",
        "section.metrics-section"
      ],
      "style": null,
      "blocks": [
        "columns-stats"
      ],
      "defaultContent": [
        "#impact > div > div.section-header > span",
        "#impact > div > div.section-header > h2",
        "#impact > div > div.section-header > p"
      ]
    },
    {
      "id": "partners",
      "name": "Partners",
      "selector": [
        "#main-content > section.partners"
      ],
      "style": "light-gradient",
      "blocks": [
        "cards-logo"
      ],
      "defaultContent": [
        "#main-content > section.partners > div > div > div.partners-text"
      ]
    },
    {
      "id": "services",
      "name": "Services",
      "selector": [
        "#services"
      ],
      "style": null,
      "blocks": [
        "cards-service"
      ],
      "defaultContent": [
        "#services > div > div.section-header > span",
        "#services > div > div.section-header > h2",
        "#services > div > div.section-header > p"
      ]
    },
    {
      "id": "agentic-ai",
      "name": "Agentic AI",
      "selector": [
        "#main-content > section.agentic-ai-section"
      ],
      "style": "dark",
      "blocks": [
        "cards-feature",
        "columns-stats"
      ],
      "defaultContent": [
        "#main-content > section.agentic-ai-section > div > div.agentic-ai-header > span",
        "#main-content > section.agentic-ai-section > div > div.agentic-ai-header > h2",
        "#main-content > section.agentic-ai-section > div > div.agentic-ai-header > p",
        "#main-content > section.agentic-ai-section > div > div.agentic-ai-stats > div.agentic-stats-cta-wrap"
      ]
    },
    {
      "id": "industries",
      "name": "Industries",
      "selector": [
        "#main-content > section.industries-section"
      ],
      "style": null,
      "blocks": [
        "cards-feature"
      ],
      "defaultContent": [
        "#main-content > section.industries-section > div > div.industries-header > span",
        "#main-content > section.industries-section > div > div.industries-header > h2",
        "#main-content > section.industries-section > div > div.industries-header > p"
      ]
    },
    {
      "id": "insights",
      "name": "Insights",
      "selector": [
        "#insights"
      ],
      "style": null,
      "blocks": [
        "cards-article"
      ],
      "defaultContent": [
        "#insights > div > div.section-header > span",
        "#insights > div > div.section-header > h2",
        "#insights > div > div.section-header > p"
      ]
    },
    {
      "id": "contact",
      "name": "Contact and subscribe",
      "selector": [
        "#contact"
      ],
      "style": "brand-gradient",
      "blocks": [
        "cta-subscribe"
      ],
      "defaultContent": []
    }
  ],
  "pageCleanup": {
    "https://www.gspann.com/": [
      "#ch2-dialog",
      "div.mobile-menu-overlay",
      "div.mobile-menu-backdrop",
      "div.ch2-settings.ch2-settings-scan"
    ]
  }
};

// Target page paths requested by the user (source URL -> page path), overriding the source-derived path.
const PATH_OVERRIDES = {
  'https://www.gspann.com': '/index/vishal/gspann-home',
};

const parsers = {
  'hero-prompt': heroPromptParser,
  'columns-stats': columnsStatsParser,
  'cards-logo': cardsLogoParser,
  'cards-service': cardsServiceParser,
  'cards-feature': cardsFeatureParser,
  'cards-article': cardsArticleParser,
  'cta-subscribe': ctaSubscribeParser,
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

function pageKey(u) {
  try { const { origin, pathname } = new URL(u); return `${origin}${pathname.replace(/\/$/, '')}`; }
  catch { return u; }
}

function executeTransformers(hookName, element, payload, list = transformers) {
  const enhancedPayload = { ...payload, template: payload.params?.targets?.template || PAGE_TEMPLATE };
  list.forEach((fn) => {
    try { fn(hookName, element, enhancedPayload); }
    catch (e) { console.error(`Transformer failed at ${hookName}:`, e); }
  });
}

function findBlocksOnPage(document, template, url) {
  const pageBlocks = [];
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
    useDamImages(main);

    // A fragment's nodes left `main` before afterTransform: finalize it the same way, without the
    // page-only section breaks and metadata.
    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      useDamImages(element);
    });

    const override = PATH_OVERRIDES[pageKey(params.originalURL)];
    const rawPath = override || new URL(params.originalURL).pathname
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
