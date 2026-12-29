/* eslint-disable */
/* global WebImporter */

import heroHomeParser from './parsers/hero-home.js';
import promoBannerParser from './parsers/promo-banner.js';
import cardsStatsParser from './parsers/cards-stats.js';
import logoMarqueeParser from './parsers/logo-marquee.js';
import cardsIconParser from './parsers/cards-icon.js';
import cardsTextParser from './parsers/cards-text.js';
import carouselRelatedParser from './parsers/carousel-related.js';
import ctaFormParser from './parsers/cta-form.js';
import gspannCleanupTransformer from './transformers/gspann-cleanup.js';
import gspannDamAssetsTransformer from './transformers/gspann-dam-assets.js';
import gspannLinksTransformer from './transformers/gspann-links.js';
import gspannSectionsTransformer from './transformers/gspann-sections.js';

const PAGE_TEMPLATE = {
  "name": "homepage",
  "urls": [
    "https://www.gspann.com"
  ],
  "description": "Homepage: full-bleed hero with an AI prompt field, then partner logos, service tiles, stats and insight sections",
  "blocks": [
    {
      "name": "hero-home",
      "instances": [
        "#main-content > section.hero-section"
      ],
      "pageInstances": {
        "https://www.gspann.com": [
          "#main-content > section.hero-section > div.hero-background"
        ]
      }
    },
    {
      "name": "promo-banner",
      "instances": [
        "#main-content > section.webinar-banner"
      ],
      "pageInstances": {
        "https://www.gspann.com": [
          "#main-content > section.webinar-banner"
        ]
      }
    },
    {
      "name": "cards-stats",
      "instances": [
        "#impact div.metrics-grid",
        "section.agentic-ai-section div.agentic-stats-grid"
      ],
      "pageInstances": {
        "https://www.gspann.com": [
          "#impact > div > div.metrics-grid",
          "#main-content > section.agentic-ai-section > div > div.agentic-ai-stats > div.agentic-stats-grid"
        ]
      }
    },
    {
      "name": "logo-marquee",
      "instances": [
        "section.partners div.partners-marquee"
      ],
      "pageInstances": {
        "https://www.gspann.com": [
          "#main-content > section.partners > div > div > div.partners-marquee"
        ]
      }
    },
    {
      "name": "cards-icon",
      "instances": [
        "#services div.services-grid"
      ],
      "pageInstances": {
        "https://www.gspann.com": [
          "#services > div > div.services-grid"
        ]
      }
    },
    {
      "name": "cards-text",
      "instances": [
        "section.agentic-ai-section div.agentic-ai-grid",
        "section.industries-section div.industries-grid"
      ],
      "pageInstances": {
        "https://www.gspann.com": [
          "#main-content > section.agentic-ai-section > div > div.agentic-ai-grid",
          "#main-content > section.industries-section > div > div.industries-grid"
        ]
      }
    },
    {
      "name": "carousel-related",
      "instances": [
        "#insights > div.container"
      ],
      "pageInstances": {
        "https://www.gspann.com": [
          "#insights > div > div.resource-carousel-inline"
        ]
      }
    },
    {
      "name": "cta-form",
      "instances": [
        "#contact"
      ],
      "pageInstances": {
        "https://www.gspann.com": [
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
        "hero-home"
      ],
      "defaultContent": []
    },
    {
      "id": "promo",
      "name": "Webinar promo",
      "selector": [
        "#main-content > section.webinar-banner"
      ],
      "style": "lavender",
      "blocks": [
        "promo-banner"
      ],
      "defaultContent": []
    },
    {
      "id": "impact",
      "name": "Impact metrics",
      "selector": [
        "#impact"
      ],
      "style": null,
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
      "id": "partners",
      "name": "Partners",
      "selector": [
        "#main-content > section.partners"
      ],
      "style": "light-gradient",
      "blocks": [
        "logo-marquee"
      ],
      "defaultContent": [
        "section.partners div.partners-text"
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
        "cards-icon"
      ],
      "defaultContent": [
        "#services div.section-header > span",
        "#services div.section-header > h2",
        "#services div.section-header > p"
      ]
    },
    {
      "id": "agentic-ai",
      "name": "Enterprise AI",
      "selector": [
        "#main-content > section.agentic-ai-section"
      ],
      "style": "dark",
      "blocks": [
        "cards-text",
        "cards-stats"
      ],
      "defaultContent": [
        "div.agentic-ai-header > span",
        "div.agentic-ai-header > h2",
        "div.agentic-ai-header > p",
        "div.agentic-stats-cta-wrap"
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
        "cards-text"
      ],
      "defaultContent": [
        "div.industries-header > span",
        "div.industries-header > h2",
        "div.industries-header > p"
      ]
    },
    {
      "id": "insights",
      "name": "Latest insights",
      "selector": [
        "#insights"
      ],
      "style": null,
      "blocks": [
        "carousel-related"
      ],
      "defaultContent": []
    },
    {
      "id": "contact",
      "name": "Contact",
      "selector": [
        "#contact"
      ],
      "style": "brand-gradient",
      "blocks": [
        "cta-form"
      ],
      "defaultContent": []
    }
  ],
  "pageCleanup": {
    "https://www.gspann.com": [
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
  'hero-home': heroHomeParser,
  'promo-banner': promoBannerParser,
  'cards-stats': cardsStatsParser,
  'logo-marquee': logoMarqueeParser,
  'cards-icon': cardsIconParser,
  'cards-text': cardsTextParser,
  'carousel-related': carouselRelatedParser,
  'cta-form': ctaFormParser,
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
