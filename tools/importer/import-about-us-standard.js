/* eslint-disable */
/* global WebImporter */

import heroParser from './parsers/hero.js';
import columnsParser from './parsers/columns.js';
import cardsParser from './parsers/cards.js';
import cleanupTransformer from './transformers/nrg-cleanup.js';
import sectionsTransformer from './transformers/nrg-sections.js';

const PAGE_TEMPLATE = {
  "name": "about-us-standard",
  "urls": [
    "https://www.nrg.com/en/about/about-us"
  ],
  "description": "About Us rebuilt with the standard Hero, Cards, Columns and Quote blocks",
  "blocks": [
    {
      "name": "hero",
      "instances": [
        "#hero-container > .hero"
      ],
      "pageInstances": {
        "https://www.nrg.com/en/about/about-us": [
          "#root-container > div > div:nth-child(2)"
        ]
      }
    },
    {
      "name": "columns",
      "instances": [
        "#body-container > div:nth-child(1) .two-column-container",
        "#body-container > div[class~=\"2-column-container\"]",
        "#body-container .mediumpromo"
      ],
      "pageInstances": {
        "https://www.nrg.com/en/about/about-us": [
          "#body-container > div:nth-child(1)",
          "#body-container > div.\\32 -column-container.responsivegrid",
          "#body-container > div:nth-child(5) > div > div > div > div > div:nth-child(1)",
          "#body-container > div:nth-child(5) > div > div > div > div > div:nth-child(2)",
          "#body-container > div:nth-child(5) > div > div > div > div > div:nth-child(3)"
        ]
      }
    },
    {
      "name": "cards",
      "instances": [
        "#body-container > div:nth-child(2) [class~=\"4-to-2-column-container\"]",
        "#body-container > div:nth-child(6) [class~=\"3-column-container\"]",
        "#body-container > div[class~=\"4-to-2-column-container\"]"
      ],
      "pageInstances": {
        "https://www.nrg.com/en/about/about-us": [
          "#body-container > div:nth-child(2) > div > div > div > div > div.\\34 -to-2-column-container.responsivegrid.section",
          "#body-container > div:nth-child(6) > div > div > div > div > div.\\33 -column-container.responsivegrid.section",
          "#body-container > div.\\34 -to-2-column-container.responsivegrid"
        ]
      }
    }
  ],
  "sections": [
    {
      "id": "hero",
      "name": "hero",
      "selector": [
        "#root-container > div.aem-Grid.aem-Grid--12.aem-Grid--default--12 > div.aem-container.responsivegrid.aem-GridColumn.aem-GridColumn--default--12:nth-of-type(2)",
        "#hero-container"
      ],
      "style": null,
      "blocks": [
        "hero"
      ],
      "defaultContent": []
    },
    {
      "id": "intro",
      "name": "intro",
      "selector": [
        "#body-container > div:nth-child(1)"
      ],
      "style": null,
      "blocks": [
        "quote",
        "columns"
      ],
      "defaultContent": []
    },
    {
      "id": "by-the-numbers",
      "name": "by-the-numbers",
      "selector": [
        "#body-container > div:nth-child(2)"
      ],
      "style": null,
      "blocks": [
        "cards"
      ],
      "defaultContent": [
        "#body-container > div:nth-child(2) > div > div > div > div > div:nth-child(1)",
        "#body-container > div:nth-child(2) > div > div > div > div > div:nth-child(3)"
      ]
    },
    {
      "id": "our-brands",
      "name": "our-brands",
      "selector": [
        "#body-container > div[class~=\"2-column-container\"]"
      ],
      "style": null,
      "blocks": [
        "columns"
      ],
      "defaultContent": []
    },
    {
      "id": "brand-logos",
      "name": "brand-logos",
      "selector": [
        "#body-container > div[class~=\"4-to-2-column-container\"]"
      ],
      "style": null,
      "blocks": [
        "cards"
      ],
      "defaultContent": []
    },
    {
      "id": "focus-areas",
      "name": "focus-areas",
      "selector": [
        "#body-container > div:nth-child(5)"
      ],
      "style": null,
      "blocks": [
        "columns"
      ],
      "defaultContent": []
    },
    {
      "id": "get-to-know-us",
      "name": "get-to-know-us",
      "selector": [
        "#body-container > div:nth-child(6)"
      ],
      "style": null,
      "blocks": [
        "cards"
      ],
      "defaultContent": [
        "#body-container > div:nth-child(6) > div > div > div > div > div.content-block.section"
      ]
    }
  ],
  "pageCleanup": {
    "https://www.nrg.com/en/about/about-us": [
      "#onetrust-banner-sdk",
      "#onetrust-style",
      "#onetrust-consent-sdk"
    ]
  }
};

const parsers = {
  hero: heroParser,
  columns: columnsParser,
  cards: cardsParser,
};

// Page images uploaded to AEM Author (/content/dam/eds-training-2/eds-demo); the page references
// those assets instead of the source site's copies.
const DAM_FOLDER = '/content/dam/eds-training-2/eds-demo/';
const DAM_ASSETS = ["allied-logo.webp", "allied-logo.webp.err", "cirro-energy-logo.webp", "cirro-energy-logo.webp.err", "cpower-logo.webp", "cpower-logo.webp.err", "direct-energy-logo.webp", "direct-energy-logo.webp.err", "discount-power-logo.webp", "discount-power-logo.webp.err", "green-mountain-energy-logo.webp", "green-mountain-energy-logo.webp.err", "green-tree-next-to-glass-building-small.webp", "green-tree-next-to-glass-building-small.webp.err", "green-tree-next-to-glass-building.webp", "green-tree-next-to-glass-building.webp.err", "multiple-people-congregating-around-nrg-hq.webp", "multiple-people-congregating-around-nrg-hq.webp.err", "nrg-logo-in-overhead-view-of-city-block-small.webp", "nrg-logo-in-overhead-view-of-city-block-small.webp.err", "nrg-logo-in-overhead-view-of-city-block.webp", "nrg-logo-in-overhead-view-of-city-block.webp.err", "nrg-logo.webp", "nrg-logo.webp.err", "nrg-protects-logo.webp", "nrg-protects-logo.webp.err", "passionate-employees-smile-while-wearing-headset-small.webp", "passionate-employees-smile-while-wearing-headset-small.webp.err", "passionate-employees-smile-while-wearing-headset.webp", "passionate-employees-smile-while-wearing-headset.webp.err", "reliant-logo-520x520.webp", "reliant-logo-520x520.webp.err", "social-responsibility-mpromo.webp", "social-responsibility-mpromo.webp.err", "stream-logo.webp", "stream-logo.webp.err", "viviant-logo.png", "viviant-logo.png.err", "zoom-logo.webp", "zoom-logo.webp.err"];

function useDamImages(main) {
  main.querySelectorAll('img[src]').forEach((img) => {
    const src = img.getAttribute('src');
    // DAM paths set by a parser (the card icons) were made absolute by adjustImageUrls
    const damAt = src.indexOf(DAM_FOLDER);
    if (damAt > 0) { img.setAttribute('src', src.slice(damAt)); return; }
    if (!/^https:\/\/www\.nrg\.com\//.test(src)) return;
    const file = src.split('?')[0].replace(/\/$/, '').split('/').pop();
    if (DAM_ASSETS.includes(file)) img.setAttribute('src', `${DAM_FOLDER}${file}`);
  });
}

// The source has no quote: the intro statement (the page description, without its call to
// action) opens the intro section as a Quote block.
function addIntroQuote(document, params) {
  const meta = document.querySelector('meta[name="description"]');
  const statement = (meta && meta.getAttribute('content') || '').replace(/\s*Learn more today\.?\s*$/i, '').trim();
  const index = (params.targets.template.sections || []).findIndex((sec) => sec.id === 'intro');
  const target = index >= 0 && document.querySelector(`[data-excat-section="${index}"]`);
  if (!statement || !target) return;
  const cell = document.createDocumentFragment();
  cell.appendChild(document.createComment(' field:quote '));
  const p = document.createElement('p');
  p.textContent = statement;
  cell.appendChild(p);
  target.before(WebImporter.Blocks.createBlock(document, { name: 'Quote', cells: [[cell]] }));
}
// Late transformers change the DOM (section <hr> markers, shared fragments), so their beforeTransform
// runs after block discovery.
const sectionTransformers = [sectionsTransformer];
const fragmentTransformers = [];
const lateTransformers = [...sectionTransformers, ...fragmentTransformers];
// Page corrections (nrg-page-corrections.js, when it exists) run last.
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
    addIntroQuote(document, params);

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
    });

    const rawPath = new URL(params.originalURL).pathname
      .replace(/\/$/, '')
      .replace(/\.html?$/, '');
    // A second version of the source page, built from the standard blocks: <path>-standard.
    const path = WebImporter.FileUtils.sanitizePath(`${rawPath === '' ? '/index' : rawPath}-standard`);

    return [{
      element: main,
      path,
      report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) },
    }, ...params.fragments];
  },
};
