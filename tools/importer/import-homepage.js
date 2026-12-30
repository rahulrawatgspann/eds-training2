/* eslint-disable */
/* global WebImporter */

import heroPromptParser from './parsers/hero-prompt.js';
import promoBannerParser from './parsers/promo-banner.js';
import cardsStatsParser from './parsers/cards-stats.js';
import logoMarqueeParser from './parsers/logo-marquee.js';
import cardsServiceTileParser from './parsers/cards-service-tile.js';
import cardsArticleParser from './parsers/cards-article.js';
import ctaSignupParser from './parsers/cta-signup.js';
import gspannCleanupTransformer from './transformers/gspann-cleanup.js';
import gspannImagesTransformer from './transformers/gspann-images.js';
import gspannLinksTransformer from './transformers/gspann-links.js';
import gspannSectionsTransformer from './transformers/gspann-sections.js';

const PAGE_TEMPLATE = {
  "name": "homepage",
  "urls": [
    "https://www.gspann.com"
  ],
  "description": "Site homepage with prompt-style hero, partner logo strip, service tiles, stats, featured insights and signup CTA",
  "blocks": [
    {
      "name": "hero-prompt",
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
        "section.webinar-banner"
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
        "div.metrics-grid",
        "div.agentic-stats-grid"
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
        "div.partners-marquee"
      ],
      "pageInstances": {
        "https://www.gspann.com": [
          "#main-content > section.partners > div > div > div.partners-marquee"
        ]
      }
    },
    {
      "name": "cards-service-tile",
      "instances": [
        "div.services-grid"
      ],
      "pageInstances": {
        "https://www.gspann.com": [
          "#services > div > div.services-grid"
        ]
      }
    },
    {
      "name": "cards-article",
      "instances": [
        "div.agentic-ai-grid",
        "div.industries-grid",
        "div.resource-carousel-inline > div.rc-track"
      ],
      "pageInstances": {
        "https://www.gspann.com": [
          "#main-content > section.agentic-ai-section > div > div.agentic-ai-grid",
          "#main-content > section.industries-section > div > div.industries-grid",
          "#insights > div > div.resource-carousel-inline > div.rc-track"
        ]
      }
    },
    {
      "name": "cta-signup",
      "instances": [
        "section.contact-section"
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
      "name": "hero",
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
      "name": "webinar-banner",
      "selector": [
        "#main-content > section.webinar-banner"
      ],
      "style": null,
      "blocks": [
        "promo-banner"
      ],
      "defaultContent": []
    },
    {
      "id": "impact",
      "name": "impact",
      "selector": [
        "#impact",
        "section.metrics-section"
      ],
      "style": null,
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
      "id": "partners",
      "name": "partners",
      "selector": [
        "#main-content > section.partners"
      ],
      "style": "brand-gradient",
      "blocks": [
        "logo-marquee"
      ],
      "defaultContent": [
        "section.partners div.partners-text"
      ]
    },
    {
      "id": "services",
      "name": "services",
      "selector": [
        "#services",
        "section.services"
      ],
      "style": null,
      "blocks": [
        "cards-service-tile"
      ],
      "defaultContent": [
        "#services div.section-header > span.section-tag",
        "#services div.section-header > h2",
        "#services div.section-header > p"
      ]
    },
    {
      "id": "agentic-ai",
      "name": "agentic-ai",
      "selector": [
        "#main-content > section.agentic-ai-section"
      ],
      "style": "dark",
      "blocks": [
        "cards-article",
        "cards-stats"
      ],
      "defaultContent": [
        "div.agentic-ai-header > span.section-tag",
        "div.agentic-ai-header > h2",
        "div.agentic-ai-header > p",
        "div.agentic-stats-cta-wrap"
      ]
    },
    {
      "id": "industries",
      "name": "industries",
      "selector": [
        "#main-content > section.industries-section"
      ],
      "style": null,
      "blocks": [
        "cards-article"
      ],
      "defaultContent": [
        "div.industries-header > span.section-tag",
        "div.industries-header > h2",
        "div.industries-header > p"
      ]
    },
    {
      "id": "insights",
      "name": "insights",
      "selector": [
        "#insights",
        "section.insights"
      ],
      "style": null,
      "blocks": [
        "cards-article"
      ],
      "defaultContent": [
        "#insights div.section-header > span.section-tag",
        "#insights div.section-header > h2",
        "#insights div.section-header > p"
      ]
    },
    {
      "id": "contact",
      "name": "contact",
      "selector": [
        "#contact",
        "section.contact-section"
      ],
      "style": "brand-gradient",
      "blocks": [
        "cta-signup"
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

const parsers = {
  'hero-prompt': heroPromptParser,
  'promo-banner': promoBannerParser,
  'cards-stats': cardsStatsParser,
  'logo-marquee': logoMarqueeParser,
  'cards-service-tile': cardsServiceTileParser,
  'cards-article': cardsArticleParser,
  'cta-signup': ctaSignupParser,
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
