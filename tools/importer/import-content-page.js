/* eslint-disable */
/* global WebImporter */

import cardsStatsParser from './parsers/cards-stats.js';
import cardsInsightsParser from './parsers/cards-insights.js';
import cardsIconParser from './parsers/cards-icon.js';
import cardsCertificationsParser from './parsers/cards-certifications.js';
import columnsMediaParser from './parsers/columns-media.js';
import gspannCleanupTransformer from './transformers/gspann-cleanup.js';
import gspannDamAssetsTransformer from './transformers/gspann-dam-assets.js';
import gspannLinksTransformer from './transformers/gspann-links.js';
import gspannSectionsTransformer from './transformers/gspann-sections.js';

const PAGE_TEMPLATE = {
  "name": "content-page",
  "urls": [
    "https://www.gspann.com/about",
    "https://www.gspann.com/cookie-policy",
    "https://www.gspann.com/csr-policy",
    "https://www.gspann.com/information-security-policy",
    "https://www.gspann.com/privacy-policy"
  ],
  "description": "Text-led page (about and policy pages) opening with a heading and paragraph, followed by text and optional card sections",
  "blocks": [
    {
      "name": "cards-stats",
      "instances": [
        "#main-content > section.stats-bar div.stats-grid"
      ],
      "pageInstances": {
        "https://www.gspann.com/about": [
          "#main-content > section.stats-bar"
        ]
      }
    },
    {
      "name": "cards-insights",
      "instances": [
        "#main-content > section.leadership-section div.leadership-grid"
      ],
      "pageInstances": {
        "https://www.gspann.com/about": [
          "#main-content > section.leadership-section.executive-leadership > div > div.leadership-grid",
          "#main-content > section.leadership-section.practice-leadership > div > div.leadership-grid"
        ]
      }
    },
    {
      "name": "cards-icon",
      "instances": [
        "#main-content > section.advantages-section div.advantages-grid"
      ],
      "pageInstances": {
        "https://www.gspann.com/about": [
          "#main-content > section.advantages-section > div > div.advantages-grid"
        ]
      }
    },
    {
      "name": "cards-certifications",
      "instances": [
        "#main-content > section.certifications-section div.certifications-grid"
      ],
      "pageInstances": {
        "https://www.gspann.com/about": [
          "#main-content > section.certifications-section > div > div.certifications-grid"
        ]
      }
    },
    {
      "name": "columns-media",
      "instances": [
        "#main-content > section.csr-section div.csr-content"
      ],
      "pageInstances": {
        "https://www.gspann.com/about": [
          "#main-content > section.csr-section"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "about-hero",
      "name": "About hero",
      "selector": [
        "#main-content > section.about-hero"
      ],
      "style": "page-hero",
      "blocks": [],
      "defaultContent": [
        "#main-content > section.about-hero div.about-hero-content > span",
        "#main-content > section.about-hero div.about-hero-content > h1",
        "#main-content > section.about-hero div.about-hero-content > p"
      ]
    },
    {
      "id": "policy-hero",
      "name": "Policy hero",
      "selector": [
        "#main-content > section.policy-hero"
      ],
      "style": "page-hero-centered",
      "blocks": [],
      "defaultContent": [
        "#main-content > section.policy-hero div.policy-hero-content > span",
        "#main-content > section.policy-hero div.policy-hero-content > h1"
      ]
    },
    {
      "id": "policy-content",
      "name": "Policy body",
      "selector": [
        "#main-content > section.policy-content"
      ],
      "style": "long-form",
      "blocks": [],
      "defaultContent": [
        "#main-content > section.policy-content div.policy-main"
      ]
    },
    {
      "id": "stats",
      "name": "Company stats",
      "selector": [
        "#main-content > section.stats-bar"
      ],
      "style": "light-lavender",
      "blocks": [
        "cards-stats"
      ],
      "defaultContent": []
    },
    {
      "id": "overview",
      "name": "About overview",
      "selector": [
        "#main-content > section.about-overview"
      ],
      "style": null,
      "blocks": [],
      "defaultContent": [
        "#main-content > section.about-overview div.overview-content"
      ]
    },
    {
      "id": "executive-leadership",
      "name": "Executive leadership",
      "selector": [
        "#main-content > section.leadership-section.executive-leadership"
      ],
      "style": null,
      "blocks": [
        "cards-insights"
      ],
      "defaultContent": [
        "#main-content > section.executive-leadership div.section-header"
      ]
    },
    {
      "id": "practice-leadership",
      "name": "Practice leadership",
      "selector": [
        "#main-content > section.leadership-section.practice-leadership"
      ],
      "style": "light-grey",
      "blocks": [
        "cards-insights"
      ],
      "defaultContent": [
        "#main-content > section.practice-leadership div.section-header"
      ]
    },
    {
      "id": "advantages",
      "name": "The GSPANN advantage",
      "selector": [
        "#main-content > section.advantages-section"
      ],
      "style": "light-grey",
      "blocks": [
        "cards-icon"
      ],
      "defaultContent": [
        "#main-content > section.advantages-section div.section-header > span",
        "#main-content > section.advantages-section div.section-header > h2",
        "#main-content > section.advantages-section div.section-header > p"
      ]
    },
    {
      "id": "certifications",
      "name": "Certifications",
      "selector": [
        "#main-content > section.certifications-section"
      ],
      "style": null,
      "blocks": [
        "cards-certifications"
      ],
      "defaultContent": [
        "#main-content > section.certifications-section div.section-header > span",
        "#main-content > section.certifications-section div.section-header > h2",
        "#main-content > section.certifications-section div.section-header > p"
      ]
    },
    {
      "id": "csr",
      "name": "Corporate social responsibility",
      "selector": [
        "#main-content > section.csr-section"
      ],
      "style": null,
      "blocks": [
        "columns-media"
      ],
      "defaultContent": []
    },
    {
      "id": "about-cta",
      "name": "Work with us CTA",
      "selector": [
        "#main-content > section.about-cta"
      ],
      "style": "blue",
      "blocks": [],
      "defaultContent": [
        "#main-content > section.about-cta div.about-cta-content > h2",
        "#main-content > section.about-cta div.about-cta-content > p",
        "#main-content > section.about-cta div.about-cta-actions"
      ]
    }
  ],
  "pageCleanup": {
    "https://www.gspann.com/about": [
      "#ch2-dialog",
      "div.mobile-menu-overlay",
      "div.mobile-menu-backdrop",
      "div.ch2-settings.ch2-settings-scan"
    ],
    "https://www.gspann.com/cookie-policy": [
      "#ch2-dialog",
      "div.mobile-menu-overlay",
      "div.mobile-menu-backdrop",
      "div.ch2-settings.ch2-settings-scan"
    ],
    "https://www.gspann.com/csr-policy": [
      "#ch2-dialog",
      "div.mobile-menu-overlay",
      "div.mobile-menu-backdrop",
      "div.ch2-settings.ch2-settings-scan"
    ],
    "https://www.gspann.com/information-security-policy": [
      "#ch2-dialog",
      "div.mobile-menu-overlay",
      "div.mobile-menu-backdrop",
      "div.ch2-settings.ch2-settings-scan"
    ],
    "https://www.gspann.com/privacy-policy": [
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
  'cards-stats': cardsStatsParser,
  'cards-insights': cardsInsightsParser,
  'cards-icon': cardsIconParser,
  'cards-certifications': cardsCertificationsParser,
  'columns-media': columnsMediaParser,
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
