/* eslint-disable */
/* global WebImporter */

import heroBannerParser from './parsers/hero-banner.js';
import cardsIconParser from './parsers/cards-icon.js';
import newsletterSignupParser from './parsers/newsletter-signup.js';
import cardsStatsParser from './parsers/cards-stats.js';
import cardsIndustryParser from './parsers/cards-industry.js';
import calloutParser from './parsers/callout.js';
import cardsArticleParser from './parsers/cards-article.js';
import gspannCleanupTransformer from './transformers/gspann-cleanup.js';
import gspannImagesTransformer from './transformers/gspann-images.js';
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
  "description": "Marketing landing page opening with a text-on-photo hero banner, followed by feature columns, card grids, stats and CTA sections (homepage, services, industries, solutions)",
  "blocks": [
    {
      "name": "hero-banner",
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
      "name": "cards-icon",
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
      "name": "cards-industry",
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
      "name": "cards-article",
      "instances": [
        "section.resource-carousel-section div.rc-track"
      ],
      "pageInstances": {
        "https://www.gspann.com/industries/distribution-logistics": [
          "#main-content > section.resource-carousel-section > div > div.rc-track"
        ],
        "https://www.gspann.com/industries/financial-services": [
          "#main-content > section.resource-carousel-section > div > div.rc-track"
        ],
        "https://www.gspann.com/industries/manufacturing": [
          "#main-content > section.resource-carousel-section > div > div.rc-track"
        ],
        "https://www.gspann.com/industries/retail-ecommerce": [
          "#main-content > section.resource-carousel-section > div > div.rc-track"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "hero",
      "name": "hero",
      "selector": [
        "#main-content > section.service-hero"
      ],
      "style": null,
      "blocks": [
        "hero-banner"
      ],
      "defaultContent": []
    },
    {
      "id": "solutions",
      "name": "solutions",
      "selector": [
        "#solutions"
      ],
      "style": null,
      "blocks": [
        "cards-icon"
      ],
      "defaultContent": [
        "#solutions div.section-header > span.section-tag",
        "#solutions div.section-header > h2",
        "#solutions div.section-header > p"
      ]
    },
    {
      "id": "approach",
      "name": "approach",
      "selector": [
        "#approach"
      ],
      "style": "brand-gradient",
      "blocks": [
        "newsletter-signup"
      ],
      "defaultContent": [
        "#approach h2.cta-banner-title",
        "#approach p.cta-banner-subtitle"
      ]
    },
    {
      "id": "impact",
      "name": "impact",
      "selector": [
        "#impact"
      ],
      "style": "light",
      "blocks": [
        "cards-stats"
      ],
      "defaultContent": [
        "#impact div.section-header > span.section-tag",
        "#impact div.section-header > h2",
        "#impact div.section-header > p"
      ]
    },
    {
      "id": "expertise",
      "name": "expertise",
      "selector": [
        "#expertise"
      ],
      "style": "light",
      "blocks": [
        "cards-industry"
      ],
      "defaultContent": [
        "#expertise div.section-header > span.section-tag",
        "#expertise div.section-header > h2",
        "#expertise div.section-header > p"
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
        "callout"
      ],
      "defaultContent": [
        "#connect div.section-header > span.section-tag",
        "#connect div.section-header > h2"
      ]
    },
    {
      "id": "resources",
      "name": "resources",
      "selector": [
        "#main-content > section.resource-carousel-section"
      ],
      "style": "light",
      "blocks": [
        "cards-article"
      ],
      "defaultContent": [
        "section.resource-carousel-section div.rc-header-text"
      ]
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

const parsers = {
  'hero-banner': heroBannerParser,
  'cards-icon': cardsIconParser,
  'newsletter-signup': newsletterSignupParser,
  'cards-stats': cardsStatsParser,
  'cards-industry': cardsIndustryParser,
  'callout': calloutParser,
  'cards-article': cardsArticleParser,
};
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [gspannSectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections ({sitename}-page-corrections.js, when it exists) run last.
const correctionTransformers = [];
const transformers = [gspannCleanupTransformer, gspannImagesTransformer, gspannLinksTransformer, ...lateTransformers, ...correctionTransformers];
const earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
// Catalog selectors (pageInstances, pageCleanup) count the <script> and <hr> elements the importer
// removes before transform, so a catalog template finds its targets in preprocess.
const CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));

// Target AEM structure (user's choice): every migrated page lives under /index/bhanu
// (AEM author /content/eds-training-2/index/bhanu). The homepage becomes bhanu/home;
// other pages keep their source path below bhanu (e.g. /industries/retail-ecommerce).
const TARGET_ROOT = '/index/bhanu';
const HOME_SLUG = 'home';

// Assets (user's choice): stored in AEM DAM /content/dam/eds-traning/{images,videos,documents}.
// Source asset URLs are rewritten to their DAM path after adjustImageUrls; the original URL of
// each asset is listed in the import report (report.assets) so the files can be fetched into
// content/content/dam/eds-traning/... (tools/importer/fetch-dam-assets.mjs).
const DAM_ROOT = '/content/dam/eds-traning';
const ASSET_HOSTS = ['cdn.sanity.io', 'www.gspann.com', 'gspann.com'];
const DOC_EXT = /\.(pdf|docx?|xlsx?|pptx?|zip)$/i;
const VIDEO_EXT = /\.(mp4|webm|mov|m4v)$/i;
const IMAGE_EXT = /\.(png|jpe?g|gif|webp|svg|avif)$/i;

function hashString(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i += 1) h = ((h * 33) ^ str.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

function damPathFor(raw, kind) {
  if (/^data:image\/svg\+xml/i.test(raw || '')) return `${DAM_ROOT}/images/icon-${hashString(raw)}.svg`;
  let u;
  try { u = new URL(raw); } catch { return null; }
  if (!ASSET_HOSTS.includes(u.hostname)) return null;
  const name = decodeURIComponent(u.pathname.split('/').pop() || '')
    .toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/-+/g, '-');
  if (!name || !name.includes('.')) return null;
  const folder = kind || (DOC_EXT.test(name) ? 'documents' : VIDEO_EXT.test(name) ? 'videos' : IMAGE_EXT.test(name) ? 'images' : null);
  if (!folder) return null;
  return `${DAM_ROOT}/${folder}/${name}`;
}

function moveAssetsToDam(root, assets) {
  root.querySelectorAll('img[src]').forEach((img) => {
    const src = img.getAttribute('src');
    const dam = damPathFor(src, 'images');
    if (!dam) return;
    assets[dam] = src.split('#')[0];
    img.setAttribute('src', dam);
  });
  root.querySelectorAll('video[src], video source[src]').forEach((el) => {
    const src = el.getAttribute('src');
    const dam = damPathFor(src, 'videos');
    if (!dam) return;
    assets[dam] = src;
    el.setAttribute('src', dam);
  });
  root.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href');
    let abs;
    try { abs = new URL(href, 'https://www.gspann.com').href; } catch { return; }
    const path = new URL(abs).pathname;
    if (!DOC_EXT.test(path) && !VIDEO_EXT.test(path)) return;
    const dam = damPathFor(abs);
    if (!dam) return;
    assets[dam] = abs;
    if (a.textContent.trim() === href) a.textContent = dam;
    a.setAttribute('href', dam);
  });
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
    // The pages under bhanu use their own nav and footer (index/bhanu/nav, index/bhanu/footer).
    const meta = WebImporter.rules.createMetadata(main, document) || {};
    const metaTable = [...main.querySelectorAll('table')].reverse()
      .find((t) => /^\s*metadata\s*$/i.test(t.querySelector('tr')?.textContent || ''));
    if (metaTable) {
      [['nav', `${TARGET_ROOT}/nav`], ['footer', `${TARGET_ROOT}/footer`]].forEach(([k, v]) => {
        const tr = document.createElement('tr');
        const a = document.createElement('td'); a.textContent = k;
        const b = document.createElement('td'); b.textContent = v;
        tr.append(a, b);
        (metaTable.querySelector('tbody') || metaTable).append(tr);
      });
    }
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
    const assets = {};
    moveAssetsToDam(main, assets);

    // A fragment's nodes left `main` before afterTransform: finalize it the same way, without the
    // page-only section breaks and metadata.
    params.fragments.forEach(({ element }) => {
      executeTransformers('afterTransform', element, payload, earlyTransformers);
      WebImporter.rules.transformBackgroundImages(element, document);
      WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      moveAssetsToDam(element, assets);
    });

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    const targetPath = rawPath === '' ? `${TARGET_ROOT}/${HOME_SLUG}` : `${TARGET_ROOT}${rawPath}`;
    const path = WebImporter.FileUtils.sanitizePath(targetPath);

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name), assets: JSON.stringify(assets) },
    }, ...params.fragments];
  },
};
