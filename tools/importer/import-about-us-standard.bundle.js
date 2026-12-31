/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-about-us-standard.js
  var import_about_us_standard_exports = {};
  __export(import_about_us_standard_exports, {
    default: () => import_about_us_standard_default
  });

  // tools/importer/parsers/hero.js
  function parse(element, { document }) {
    const img = element.querySelector(".hero-wide__background-image img") || element.querySelector("img");
    const imageCell = document.createDocumentFragment();
    if (img) {
      imageCell.appendChild(document.createComment(" field:image "));
      imageCell.appendChild(img);
    }
    const textNodes = [];
    const title = element.querySelector(".hero-wide__title h1, .hero-wide__title h2, .hero-wide__panel h1, .hero-wide__panel h2, h1");
    if (title) textNodes.push(title);
    element.querySelectorAll(".hero-wide__panel .rich-text-body > *").forEach((el) => {
      if (el.textContent.trim()) textNodes.push(el);
    });
    element.querySelectorAll(".hero-wide__cta a[href]").forEach((a) => {
      if (!a.textContent.trim()) return;
      const p = document.createElement("p");
      p.appendChild(a);
      textNodes.push(p);
    });
    const textCell = document.createDocumentFragment();
    if (textNodes.length) {
      textCell.appendChild(document.createComment(" field:text "));
      textNodes.forEach((n) => textCell.appendChild(n));
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "Hero", cells: [[imageCell], [textCell]] });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns.js
  function parse2(element, { document }) {
    const promoRow = element.querySelector(".medium-promo__2__content");
    const colContainer = element.matches(".two-column-container") ? element : element.querySelector(".two-column-container");
    const row = promoRow || colContainer && colContainer.querySelector(".row") || element.querySelector(".row");
    let cols = row ? [...row.children].filter((c) => c.tagName === "DIV") : [];
    if (promoRow && promoRow.classList.contains("flex-row-reverse")) cols = cols.reverse();
    const extractColumn = (col) => {
      const out = [];
      const img = col.querySelector(".desktopimage img") || col.querySelector("img");
      if (img) {
        const p = document.createElement("p");
        p.appendChild(img);
        out.push(p);
      }
      const matched = [...col.querySelectorAll(".rich-text-header > *, .rich-text-body > *, a.link")];
      matched.filter((el) => !matched.some((other) => other !== el && other.contains(el))).forEach((el) => {
        if (!el.textContent.trim()) return;
        if (el.matches("a.link")) {
          const p = document.createElement("p");
          p.appendChild(el);
          out.push(p);
        } else {
          out.push(el);
        }
      });
      return out;
    };
    const block = WebImporter.Blocks.createBlock(document, { name: "Columns", cells: [cols.map(extractColumn)] });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards.js
  var ICON_FOLDER = "/content/dam/eds-training-2/eds-demo/icons/";
  function iconName(title) {
    return `nrg-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").split("-").filter(Boolean).slice(0, 4).join("-")}`;
  }
  function trimTrailingBreaks(el) {
    let last = el.lastChild;
    while (last && (last.nodeType === 3 && !last.textContent.replace(/\u00a0/g, " ").trim() || last.nodeType === 1 && last.tagName === "BR")) {
      last.remove();
      last = el.lastChild;
    }
  }
  function card(document, img, textNodes) {
    const imageCell = document.createDocumentFragment();
    if (img) {
      imageCell.appendChild(document.createComment(" field:image "));
      imageCell.appendChild(img);
    }
    const textCell = document.createDocumentFragment();
    if (textNodes.length) {
      textCell.appendChild(document.createComment(" field:text "));
      textNodes.forEach((n) => textCell.appendChild(n));
    }
    return [imageCell, textCell];
  }
  function benefitCard(document, item) {
    const titleEl = item.querySelector(".benefit__text .rich-text-header > *");
    const titleText = titleEl ? titleEl.textContent.replace(/\s+/g, " ").trim() : "";
    let img = item.querySelector(".benefit__image-container img");
    if (!img && item.querySelector(".benefit__image-container svg") && titleText) {
      img = document.createElement("img");
      img.setAttribute("src", `${ICON_FOLDER}${iconName(titleText)}.svg`);
      img.setAttribute("alt", "");
    }
    const textNodes = [];
    if (titleEl) textNodes.push(titleEl);
    item.querySelectorAll(".benefit__text .rich-text-body > *").forEach((el) => {
      trimTrailingBreaks(el);
      if (el.textContent.trim()) textNodes.push(el);
    });
    const href = item.tagName === "A" ? item.getAttribute("href") : null;
    if (href) {
      const labelEl = item.querySelector(".link");
      const label = labelEl && labelEl.textContent.trim() || item.getAttribute("aria-label") || titleText;
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.setAttribute("href", href);
      a.textContent = label;
      p.appendChild(a);
      textNodes.push(p);
    }
    return card(document, img, textNodes);
  }
  function logoCard(document, item) {
    const img = item.querySelector("img");
    const textNodes = [...item.querySelectorAll(".rich-text-header > *, .rich-text-body > *")].filter((el) => el.textContent.trim());
    const linkEl = item.querySelector("a[href]");
    if (linkEl) {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.setAttribute("href", linkEl.getAttribute("href"));
      const alt = img && (img.getAttribute("alt") || "").replace(/\s*logo\s*$/i, "").trim();
      a.textContent = alt || linkEl.getAttribute("aria-label") || linkEl.getAttribute("href");
      p.appendChild(a);
      textNodes.push(p);
    }
    return card(document, img, textNodes);
  }
  function parse3(element, { document }) {
    const benefits = [...element.querySelectorAll(".benefit")];
    const cells = benefits.length ? benefits.map((item) => benefitCard(document, item)) : [...element.querySelectorAll(".card-component")].map((item) => logoCard(document, item));
    const block = WebImporter.Blocks.createBlock(document, { name: "Cards", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/nrg-cleanup.js
  var CATALOG_RULES = [
    { rule: '[id*="onetrust"]', type: "cookie-banner" }
  ];
  var TRACKER_HOSTS = [
    "bat.bing.com",
    "analytics.yahoo.com",
    "facebook.com/tr",
    "doubleclick.net",
    "google-analytics.com",
    "googletagmanager.com",
    "demdex.net",
    "adsrvr.org",
    "linkedin.com/px",
    "t.co/i/adsct",
    "analytics.twitter.com"
  ];
  function normalizeUrl(url) {
    if (!url) return "";
    try {
      const u = new URL(url);
      let p = u.pathname.replace(/\.html?$/, "").replace(/\/+$/, "");
      return `${u.hostname.replace(/^www\./, "")}${p}`.toLowerCase();
    } catch (e) {
      return String(url).split(/[?#]/)[0].replace(/\.html?$/, "").replace(/\/+$/, "").toLowerCase();
    }
  }
  function currentUrl(payload, document) {
    return payload && payload.params && payload.params.originalURL || payload && payload.url || document && document.location && document.location.href || "";
  }
  function findPageEntry(map, url) {
    if (!map || typeof map !== "object") return null;
    if (map[url]) return map[url];
    const target = normalizeUrl(url);
    const keys = Object.keys(map);
    const key = keys.find((k) => normalizeUrl(k) === target) || (!target && keys.length === 1 ? keys[0] : null);
    return key ? map[key] : null;
  }
  function safeQueryAll(root, selector) {
    try {
      return [...root.querySelectorAll(selector)];
    } catch (e) {
      return [];
    }
  }
  function isInsideMain(el) {
    return !!(el.closest && el.closest("main"));
  }
  function transform(hookName, element, payload) {
    const document = payload && payload.document || element.ownerDocument || element;
    const root = element;
    if (hookName === "beforeTransform") {
      const template = payload && payload.template;
      const entries = findPageEntry(template && template.pageCleanup, currentUrl(payload, document));
      if (Array.isArray(entries)) {
        entries.forEach((entry) => {
          const selector = typeof entry === "string" ? entry : entry && entry.selector;
          if (!selector) return;
          const matches = safeQueryAll(root, selector);
          if (matches.length !== 1) return;
          matches[0].remove();
        });
      }
      CATALOG_RULES.forEach(({ rule }) => {
        safeQueryAll(root, rule).forEach((el) => {
          if (!isInsideMain(el) && el.isConnected !== false) el.remove();
        });
      });
    }
    if (hookName === "afterTransform") {
      WebImporter.DOMUtils.remove(root, [
        "header",
        "footer",
        "nav",
        '[class*="main-header"]',
        '[id^="footer-"]',
        '[id^="ZN_"]',
        '[id^="batBeacon"]',
        '[id^="destination_publishing_iframe"]',
        "script",
        "style",
        "noscript",
        "iframe",
        "link"
      ]);
      safeQueryAll(root, "img").forEach((img) => {
        const src = img.getAttribute("src") || "";
        const alt = (img.getAttribute("alt") || "").toLowerCase();
        const isTracker = TRACKER_HOSTS.some((h) => src.includes(h)) || alt === "dot image pixel" || img.getAttribute("width") === "0" && img.getAttribute("height") === "0" || img.getAttribute("width") === "1" && img.getAttribute("height") === "1";
        if (isTracker) img.remove();
      });
      safeQueryAll(root, "*").forEach((el) => {
        [...el.attributes].forEach((attr) => {
          if (/^data-(cmp-|layer|analytics|track|ueto)/i.test(attr.name) || /^on[a-z]+$/i.test(attr.name)) {
            el.removeAttribute(attr.name);
          }
        });
      });
    }
  }

  // tools/importer/transformers/nrg-sections.js
  var MARKER = "data-excat-section-id";
  function findSectionElement(root, section) {
    const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
    for (const sel of selectors) {
      if (!sel) continue;
      try {
        const el = root.querySelector(sel);
        if (el) return el;
      } catch (e) {
      }
    }
    return null;
  }
  function transform2(hookName, element, payload) {
    const template = payload && payload.template;
    const sections = template && Array.isArray(template.sections) ? template.sections : [];
    if (sections.length < 2) return;
    const document = payload && payload.document || element.ownerDocument;
    if (hookName === "beforeTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        const el = findSectionElement(element, section);
        if (!el || !el.parentNode) continue;
        if (i === 0 && !section.style) continue;
        const hr = document.createElement("hr");
        if (section.style) hr.setAttribute(MARKER, section.id);
        el.parentNode.insertBefore(hr, el);
      }
    }
    if (hookName === "afterTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        if (!section.style) continue;
        const marker = element.querySelector(`hr[${MARKER}="${section.id}"]`);
        const meta = WebImporter.Blocks.createBlock(document, {
          name: "Section Metadata",
          cells: { style: section.style }
        });
        if (marker) {
          let next = marker.nextElementSibling;
          while (next && next.tagName !== "HR") next = next.nextElementSibling;
          if (next) next.parentNode.insertBefore(meta, next);
          else marker.parentNode.appendChild(meta);
          if (i === 0) marker.remove();
          else marker.removeAttribute(MARKER);
        } else {
          const el = findSectionElement(element, section);
          if (el) el.after(meta);
        }
      }
    }
  }

  // tools/importer/import-about-us-standard.js
  var PAGE_TEMPLATE = {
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
          '#body-container > div[class~="2-column-container"]',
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
          '#body-container > div:nth-child(2) [class~="4-to-2-column-container"]',
          '#body-container > div:nth-child(6) [class~="3-column-container"]',
          '#body-container > div[class~="4-to-2-column-container"]'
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
          '#body-container > div[class~="2-column-container"]'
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
          '#body-container > div[class~="4-to-2-column-container"]'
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
  var parsers = {
    hero: parse,
    columns: parse2,
    cards: parse3
  };
  var DAM_FOLDER = "/content/dam/eds-training-2/eds-demo/";
  var DAM_ASSETS = ["allied-logo.webp", "allied-logo.webp.err", "cirro-energy-logo.webp", "cirro-energy-logo.webp.err", "cpower-logo.webp", "cpower-logo.webp.err", "direct-energy-logo.webp", "direct-energy-logo.webp.err", "discount-power-logo.webp", "discount-power-logo.webp.err", "green-mountain-energy-logo.webp", "green-mountain-energy-logo.webp.err", "green-tree-next-to-glass-building-small.webp", "green-tree-next-to-glass-building-small.webp.err", "green-tree-next-to-glass-building.webp", "green-tree-next-to-glass-building.webp.err", "multiple-people-congregating-around-nrg-hq.webp", "multiple-people-congregating-around-nrg-hq.webp.err", "nrg-logo-in-overhead-view-of-city-block-small.webp", "nrg-logo-in-overhead-view-of-city-block-small.webp.err", "nrg-logo-in-overhead-view-of-city-block.webp", "nrg-logo-in-overhead-view-of-city-block.webp.err", "nrg-logo.webp", "nrg-logo.webp.err", "nrg-protects-logo.webp", "nrg-protects-logo.webp.err", "passionate-employees-smile-while-wearing-headset-small.webp", "passionate-employees-smile-while-wearing-headset-small.webp.err", "passionate-employees-smile-while-wearing-headset.webp", "passionate-employees-smile-while-wearing-headset.webp.err", "reliant-logo-520x520.webp", "reliant-logo-520x520.webp.err", "social-responsibility-mpromo.webp", "social-responsibility-mpromo.webp.err", "stream-logo.webp", "stream-logo.webp.err", "viviant-logo.png", "viviant-logo.png.err", "zoom-logo.webp", "zoom-logo.webp.err"];
  function useDamImages(main) {
    main.querySelectorAll("img[src]").forEach((img) => {
      const src = img.getAttribute("src");
      const damAt = src.indexOf(DAM_FOLDER);
      if (damAt > 0) {
        img.setAttribute("src", src.slice(damAt));
        return;
      }
      if (!/^https:\/\/www\.nrg\.com\//.test(src)) return;
      const file = src.split("?")[0].replace(/\/$/, "").split("/").pop();
      if (DAM_ASSETS.includes(file)) img.setAttribute("src", `${DAM_FOLDER}${file}`);
    });
  }
  function addIntroQuote(document, params) {
    const meta = document.querySelector('meta[name="description"]');
    const statement = (meta && meta.getAttribute("content") || "").replace(/\s*Learn more today\.?\s*$/i, "").trim();
    const index = (params.targets.template.sections || []).findIndex((sec) => sec.id === "intro");
    const target = index >= 0 && document.querySelector(`[data-excat-section="${index}"]`);
    if (!statement || !target) return;
    const cell = document.createDocumentFragment();
    cell.appendChild(document.createComment(" field:quote "));
    const p = document.createElement("p");
    p.textContent = statement;
    cell.appendChild(p);
    target.before(WebImporter.Blocks.createBlock(document, { name: "Quote", cells: [[cell]] }));
  }
  var sectionTransformers = [transform2];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function executeTransformers(hookName, element, payload, list = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list.forEach((fn) => {
      try {
        fn(hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
  function findBlocksOnPage(document, template, url) {
    const pageBlocks = [];
    const pageKey = (u) => {
      try {
        const { origin, pathname } = new URL(u);
        return `${origin}${pathname.replace(/\/$/, "")}`;
      } catch (e) {
        return u;
      }
    };
    const key = pageKey(url);
    const claim = (blockDef, selector) => {
      let matches = [];
      try {
        matches = document.querySelectorAll(selector);
      } catch (e) {
        return;
      }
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
    executeTransformers("beforeTransform", document.body, payload, earlyTransformers);
    const blocks = findBlocksOnPage(document, PAGE_TEMPLATE, params.originalURL).map(({ name, selector, element }, i) => {
      element.setAttribute("data-excat-block", String(i));
      return { name, selector };
    });
    const sections = (PAGE_TEMPLATE.sections || []).map((section, i) => {
      const target = (section.selector || []).map((s) => {
        try {
          return document.querySelector(s);
        } catch (e) {
          return null;
        }
      }).find(Boolean);
      if (!target) return section;
      target.setAttribute("data-excat-section", String(i));
      return __spreadProps(__spreadValues({}, section), { selector: [`[data-excat-section="${i}"]`] });
    });
    params.targets = { blocks, template: __spreadProps(__spreadValues({}, PAGE_TEMPLATE), { sections }) };
  }
  var import_about_us_standard_default = {
    preprocess: (payload) => {
      if (CATALOG) markPageTargets(payload);
    },
    transform: (payload) => {
      const { document, url, params } = payload;
      const main = document.body;
      params.fragments = [];
      if (!params.targets) markPageTargets(payload);
      const pageBlocks = params.targets.blocks.map((block, i) => __spreadProps(__spreadValues({}, block), { element: document.querySelector(`[data-excat-block="${i}"]`) })).filter((block) => block.element);
      executeTransformers("beforeTransform", main, __spreadProps(__spreadValues({}, payload), { pageBlocks }), lateTransformers);
      addIntroQuote(document, params);
      pageBlocks.forEach((block) => {
        if (!main.contains(block.element)) return;
        const parser = parsers[block.name];
        if (!parser) return;
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      });
      executeTransformers("afterTransform", main, payload);
      main.appendChild(document.createElement("hr"));
      WebImporter.rules.createMetadata(main, document);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      useDamImages(main);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(`${rawPath === "" ? "/index" : rawPath}-standard`);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_about_us_standard_exports);
})();
