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

  // tools/importer/import-insights-listing.js
  var import_insights_listing_exports = {};
  __export(import_insights_listing_exports, {
    default: () => import_insights_listing_default
  });

  // tools/importer/parsers/filter-bar.js
  var KNOWN = {
    services: {
      param: "service",
      choices: [
        "Application and Modernization",
        "Business Operations",
        "Data & Analytics",
        "DevOps",
        "Digital Commerce",
        "Digital Experience",
        "Digital Marketing",
        "Global Capability Centers",
        "Managed",
        "Mobility",
        "Product Experience Management",
        "Quality Engineering",
        "Retail"
      ]
    },
    industries: { param: "industry", choices: ["Financial Services", "Manufacturing", "Retail"] },
    capabilities: {
      param: "capability",
      choices: [
        "Artificial Intelligence",
        "Automation",
        "CICD Workflow",
        "Cybersecurity",
        "Data Engineering Tools",
        "Data Governance",
        "Generative AI",
        "Integrations",
        "Inventory Management",
        "MACH Architecture",
        "Omnichannel",
        "Order Management",
        "Personalization",
        "Search",
        "Supply Chain Management"
      ]
    },
    partners: {
      param: "partner",
      choices: [
        "Adobe",
        "Akeneo",
        "Algolia",
        "Amplience",
        "BigCommerce",
        "Boomi",
        "Builder.io",
        "Bynder",
        "Cloudinary",
        "Commerce Layer",
        "Commerce Scayle",
        "Commercetools",
        "Contentful",
        "Contentstack",
        "Coveo",
        "Databricks",
        "Datadog",
        "Dynamic Yield",
        "Fluent Commerce",
        "Google Cloud",
        "Kibo",
        "Liferay",
        "Marketplacer",
        "Microsoft",
        "Salesforce",
        "Salsify",
        "Sauce Labs",
        "Shopify",
        "Syndigo",
        "Talon.One",
        "Tricentis",
        "Vercel",
        "dotCMS"
      ]
    },
    solutions: { param: "solution", choices: ["BEAT\u2122", "ContentHubGPT\u2122", "NEON\u2122", "Nitrate\u2122"] },
    "content type": {
      param: "type",
      choices: ["Blogs", "Case Studies", "White Papers", "Newsletters", "Events", "Webinars", "Newsroom"]
    }
  };
  function clean(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function hinted(document, field, node) {
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    if (typeof node === "string") frag.appendChild(document.createTextNode(node));
    else frag.appendChild(node);
    return frag;
  }
  function parse(element, { document }) {
    const cells = [];
    const dropdowns = [...element.querySelectorAll(".filter-dropdown")];
    dropdowns.forEach((dd) => {
      const trigger = dd.querySelector(".filter-dropdown-text, .filter-dropdown-trigger, button");
      const label = clean(trigger && trigger.textContent);
      if (!label) return;
      const known = KNOWN[label.toLowerCase()] || {};
      let choices = [...dd.querySelectorAll('.filter-dropdown-item-text, [role="option"]')].map((el) => clean(el.textContent)).filter(Boolean);
      choices = [...new Set(choices)];
      if (!choices.length && known.choices) choices = known.choices;
      const ul = document.createElement("ul");
      choices.forEach((c) => {
        const li = document.createElement("li");
        li.textContent = c;
        ul.appendChild(li);
      });
      cells.push([
        hinted(document, "label", label),
        hinted(document, "param", known.param || ""),
        choices.length ? hinted(document, "options", ul) : ""
      ]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "filter-bar", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-article.js
  var ITEM_SELECTORS = [
    ".rc-slide",
    ".agentic-ai-card",
    "a.industry-card",
    "article.resource-card",
    ".leader-card",
    ".sol-limit-card"
  ];
  var TAG_SELECTOR = ".resource-type-badge, .sol-pkg-tag, .card-tag, .tag";
  var BADGE_SELECTOR = ".featured-pill-badge";
  var CTA_SELECTOR = ".industry-link, .resource-card-readmore, .leader-contact-link, .card-cta";
  var DATE_SELECTOR = ".resource-card-date, time, .date";
  var CONTACT_PATH = "/contact";
  function has(element, sel) {
    return element.matches(sel) || !!element.querySelector(sel);
  }
  function variantOf(element) {
    if (has(element, ".agentic-ai-grid, .agentic-ai-card")) return "accent-bar";
    if (has(element, ".industries-grid, .industry-card")) return "image-link";
    if (has(element, ".rc-track, .rc-slide") || element.closest(".resource-carousel-inline")) return "carousel";
    if (has(element, ".leadership-grid, .leader-card")) return "light";
    if (has(element, ".sol-limits, .sol-limit-card")) return "top-border";
    if (has(element, ".resource-card-featured, .featured-pill-badge")) return "featured-badge";
    return null;
  }
  function clean2(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function findItems(element) {
    for (const sel of ITEM_SELECTORS) {
      const found = [...element.querySelectorAll(sel)];
      if (found.length) return found;
    }
    return [...element.children];
  }
  function textPara(document, text) {
    const p = document.createElement("p");
    p.textContent = text;
    return p;
  }
  function linkPara(document, href, text) {
    const p = document.createElement("p");
    const a = document.createElement("a");
    a.href = href;
    a.textContent = text;
    p.appendChild(a);
    return p;
  }
  function parse2(element, { document }) {
    const cells = [];
    findItems(element).forEach((item) => {
      const used = /* @__PURE__ */ new Set();
      const nodes = [];
      const linkEl = item.matches("a[href]") ? item : item.querySelector("a[href]") || item.closest("a[href]");
      const href = linkEl ? linkEl.getAttribute("href") : "";
      const badge = item.querySelector(BADGE_SELECTOR);
      if (badge && clean2(badge.textContent)) {
        nodes.push(textPara(document, clean2(badge.textContent)));
        used.add(badge);
      }
      const tag = item.querySelector(TAG_SELECTOR);
      if (tag && clean2(tag.textContent)) {
        nodes.push(textPara(document, clean2(tag.textContent)));
        used.add(tag);
      }
      const headingEl = item.querySelector("h1, h2, h3, h4, h5, h6");
      if (headingEl && clean2(headingEl.textContent)) {
        const h = document.createElement(headingEl.tagName.toLowerCase());
        h.textContent = clean2(headingEl.textContent);
        nodes.push(h);
        used.add(headingEl);
      }
      item.querySelectorAll("p, ul, ol").forEach((el) => {
        if (used.has(el) || el.closest(CTA_SELECTOR) || el.closest("ul, ol") !== (el.matches("ul, ol") ? el : null)) return;
        if (el.matches("ul, ol")) {
          const list = document.createElement(el.tagName.toLowerCase());
          el.querySelectorAll(":scope > li").forEach((li) => {
            const t = clean2(li.textContent);
            if (!t) return;
            const nli = document.createElement("li");
            nli.textContent = t;
            list.appendChild(nli);
          });
          if (list.children.length) nodes.push(list);
        } else if (clean2(el.textContent)) {
          nodes.push(textPara(document, clean2(el.textContent)));
        }
      });
      const date = item.querySelector(DATE_SELECTOR);
      if (date && clean2(date.textContent)) nodes.push(textPara(document, clean2(date.textContent)));
      const ctaEl = item.querySelector(CTA_SELECTOR);
      const ctaText = clean2(ctaEl && ctaEl.textContent);
      if (ctaText) {
        const ctaHref = ctaEl.matches("a[href]") && ctaEl.getAttribute("href") || href || CONTACT_PATH;
        nodes.push(linkPara(document, ctaHref, ctaText));
      } else if (href) {
        const title = nodes.find((n) => /^H[1-6]$/.test(n.tagName));
        if (title) {
          const a = document.createElement("a");
          a.href = href;
          a.textContent = title.textContent;
          title.textContent = "";
          title.appendChild(a);
        }
      }
      let imageCell = "";
      const srcImg = item.querySelector("img");
      if (srcImg) {
        const img = document.createElement("img");
        img.src = srcImg.getAttribute("src") || srcImg.src;
        img.alt = srcImg.getAttribute("alt") || "";
        imageCell = document.createDocumentFragment();
        imageCell.appendChild(document.createComment(" field:image "));
        imageCell.appendChild(img);
      }
      let textCell = "";
      if (nodes.length) {
        textCell = document.createDocumentFragment();
        textCell.appendChild(document.createComment(" field:text "));
        nodes.forEach((n) => textCell.appendChild(n));
      }
      if (imageCell || textCell) cells.push([imageCell, textCell]);
    });
    const variant = variantOf(element);
    const name = variant ? `cards-article (${variant})` : "cards-article";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/newsletter-signup.js
  function clean3(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function hinted2(document, field, node) {
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    frag.appendChild(node);
    return frag;
  }
  function parse3(element, { document }) {
    const form = element.matches("form") ? element : element.querySelector("form");
    const scope = form || element;
    const input = scope.querySelector('input[type="email"], input[name*="email" i], input[type="text"]');
    const button = scope.querySelector('button[type="submit"], button, input[type="submit"]');
    const placeholder = clean3(input && input.getAttribute("placeholder"));
    const buttonLabel = clean3(button && (button.matches("input") ? button.value : button.textContent));
    const actionAttr = form ? clean3(form.getAttribute("action")) : "";
    const placeholderCell = placeholder ? hinted2(document, "placeholder", document.createTextNode(placeholder)) : "";
    const buttonCell = buttonLabel ? hinted2(document, "buttonLabel", document.createTextNode(buttonLabel)) : "";
    let actionCell = "";
    if (actionAttr && !/^javascript:/i.test(actionAttr)) {
      const a = document.createElement("a");
      a.href = actionAttr;
      a.textContent = actionAttr;
      actionCell = hinted2(document, "action", a);
    }
    const cells = [[placeholderCell], [buttonCell], [actionCell], [""]];
    const block = WebImporter.Blocks.createBlock(document, { name: "newsletter-signup", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/gspann-cleanup.js
  var CATALOG_CLEANUP_RULES = [
    '[role="dialog"]',
    "#ch2-dialog",
    ".ch2",
    ".ch2-settings"
  ];
  var CHROME_SELECTORS = [
    "body > nav.navbar",
    "nav.navbar",
    "header",
    "footer",
    ".mobile-menu-overlay",
    ".mobile-menu-backdrop",
    "noscript",
    "iframe",
    "link",
    "script",
    "style"
  ];
  var SITE_SPECIFIC_SELECTORS = [
    // visually hidden SEO text (clip: rect(0,0,0,0))
    "section.key-takeaways-section",
    "section.ai-summary-section",
    // carousel arrows; the cards-article carousel block renders its own
    "div.rc-nav-inline",
    ".rc-nav",
    // accessibility skip link that belongs to the site chrome
    "a.skip-to-main",
    'a[href="#main-content"]',
    // in-page anchor menu (Solutions / Impact / Expertise / Connect) on industry and service pages
    "nav.secondary-nav"
  ];
  var DECORATIVE_SPAN_SELECTORS = ["span.hs-spark"];
  function normaliseUrl(url) {
    if (!url || typeof url !== "string") return "";
    try {
      const u = new URL(url);
      const path = u.pathname.replace(/\/+$/, "");
      return `${u.origin}${path}`.toLowerCase();
    } catch (e) {
      return url.split(/[?#]/)[0].replace(/\/+$/, "").toLowerCase();
    }
  }
  function pathOf(url) {
    try {
      return new URL(url).pathname.replace(/\/+$/, "") || "/";
    } catch (e) {
      return "";
    }
  }
  function getCurrentUrl(payload, document) {
    const candidates = [
      payload && payload.params && payload.params.originalURL,
      payload && payload.originalURL,
      payload && payload.url
    ];
    const found = candidates.find((c) => typeof c === "string" && c);
    if (found) return found;
    return "";
  }
  function resolvePageCleanup(template, currentUrl) {
    const pageCleanup = template && template.pageCleanup;
    if (!pageCleanup) return [];
    if (Array.isArray(pageCleanup)) return pageCleanup;
    if (typeof pageCleanup !== "object") return [];
    const keys = Object.keys(pageCleanup);
    if (!currentUrl) {
      return keys.length === 1 ? pageCleanup[keys[0]] || [] : [];
    }
    const target = normaliseUrl(currentUrl);
    let key = keys.find((k) => normaliseUrl(k) === target);
    if (!key) {
      const targetPath = pathOf(currentUrl);
      key = keys.find((k) => pathOf(k) === targetPath);
    }
    return key ? pageCleanup[key] || [] : [];
  }
  function selectorOf(entry) {
    if (typeof entry === "string") return entry;
    if (entry && typeof entry.selector === "string") return entry.selector;
    return null;
  }
  function safeQueryAll(root, selector) {
    try {
      return Array.from(root.querySelectorAll(selector));
    } catch (e) {
      return [];
    }
  }
  function removeAll(root, selectors) {
    selectors.forEach((sel) => {
      safeQueryAll(root, sel).forEach((el) => {
        if (el.isConnected !== false && el.parentNode) el.remove();
      });
    });
  }
  function transform(hookName, element, payload) {
    const document = element.ownerDocument || payload && payload.document;
    const root = document && document.body || element;
    if (hookName === "beforeTransform") {
      const template = payload && payload.template;
      const currentUrl = getCurrentUrl(payload, document);
      resolvePageCleanup(template, currentUrl).forEach((entry) => {
        const sel = selectorOf(entry);
        if (!sel) return;
        const matches = safeQueryAll(root, sel);
        if (matches.length === 1) matches[0].remove();
      });
      const templateRules = template && template.cleanup && Array.isArray(template.cleanup.rules) ? template.cleanup.rules.map((r) => typeof r === "string" ? r : r && r.rule).filter(Boolean) : [];
      const rules = Array.from(/* @__PURE__ */ new Set([...CATALOG_CLEANUP_RULES, ...templateRules]));
      const mains = safeQueryAll(root, "main");
      rules.forEach((sel) => {
        safeQueryAll(root, sel).forEach((el) => {
          if (!el.parentNode) return;
          const insideMain = el.closest("main");
          const containsMain = mains.some((m) => el.contains(m));
          if (!insideMain && !containsMain) el.remove();
        });
      });
    }
    if (hookName === "afterTransform") {
      removeAll(root, CHROME_SELECTORS);
      removeAll(root, SITE_SPECIFIC_SELECTORS);
      DECORATIVE_SPAN_SELECTORS.forEach((sel) => {
        safeQueryAll(root, sel).forEach((el) => {
          if (!el.textContent.trim() && !el.querySelector("img")) el.remove();
        });
      });
      safeQueryAll(root, "[data-nosnippet], [data-precedence], [data-ch2css]").forEach((el) => {
        el.removeAttribute("data-nosnippet");
        el.removeAttribute("data-precedence");
        el.removeAttribute("data-ch2css");
      });
    }
  }

  // tools/importer/transformers/gspann-images.js
  function unwrap(src) {
    if (!src || !src.includes("/_next/image")) return src;
    try {
      const u = new URL(src, "https://www.gspann.com");
      const original = u.searchParams.get("url");
      if (!original) return src;
      return new URL(original, "https://www.gspann.com").href;
    } catch (e) {
      return src;
    }
  }
  function transform2(hookName, element, payload) {
    if (hookName !== "afterTransform") return;
    element.querySelectorAll("img").forEach((img) => {
      const src = img.getAttribute("src");
      const next = unwrap(src);
      if (next !== src) img.setAttribute("src", next);
      img.removeAttribute("srcset");
      img.removeAttribute("sizes");
    });
    element.querySelectorAll("source").forEach((s) => s.remove());
  }

  // tools/importer/transformers/gspann-links.js
  var SOURCE_ORIGIN = "https://www.gspann.com";
  var TARGET_ROOT = "/index/bhanu";
  var HOME_SLUG = "home";
  var SOURCE_HOSTS = ["www.gspann.com", "gspann.com"];
  var MIGRATED = /* @__PURE__ */ new Set([
    "",
    "/about",
    "/contact",
    "/insights",
    "/privacy-policy",
    "/cookie-policy",
    "/csr-policy",
    "/information-security-policy",
    "/industries/retail-ecommerce",
    "/industries/manufacturing",
    "/industries/financial-services",
    "/industries/distribution-logistics"
  ]);
  function rewrite(href) {
    if (!href) return href;
    const trimmed = href.trim();
    if (/^#(connect|contact)$/i.test(trimmed)) return `${TARGET_ROOT}/contact`;
    if (/^(#|mailto:|tel:|javascript:|data:)/i.test(trimmed)) return href;
    let u;
    try {
      u = new URL(trimmed, SOURCE_ORIGIN);
    } catch (e) {
      return href;
    }
    if (!SOURCE_HOSTS.includes(u.hostname)) return href;
    const path = u.pathname.replace(/\/$/, "").replace(/\.html?$/, "");
    if (MIGRATED.has(path) && !u.search) {
      return `${TARGET_ROOT}${path === "" ? `/${HOME_SLUG}` : path}${u.hash}`;
    }
    return `${SOURCE_ORIGIN}${u.pathname}${u.search}${u.hash}`;
  }
  function transform3(hookName, element, payload) {
    if (hookName !== "afterTransform") return;
    element.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href");
      const next = rewrite(href);
      if (next !== href) a.setAttribute("href", next);
    });
  }

  // tools/importer/transformers/gspann-sections.js
  var MARKER_ATTR = "data-excat-section-id";
  var FIRST_MARKER_ATTR = "data-excat-section-first";
  function getSections(payload) {
    const sections = payload && payload.template && payload.template.sections;
    return Array.isArray(sections) ? sections : [];
  }
  function findSectionElement(root, section) {
    const selectors = Array.isArray(section.selector) ? section.selector : [section.selector].filter(Boolean);
    for (let i = 0; i < selectors.length; i += 1) {
      try {
        const el = root.querySelector(selectors[i]);
        if (el) return el;
      } catch (e) {
      }
    }
    return null;
  }
  function sectionKey(section, index) {
    return String(section.id || section.name || `section-${index}`);
  }
  function cssEscape(value) {
    return String(value).replace(/["\\]/g, "\\$&");
  }
  function transform4(hookName, element, payload) {
    const sections = getSections(payload);
    if (sections.length < 2 && !sections.some((s) => s && s.style)) return;
    const document = element.ownerDocument || payload && payload.document;
    const root = document && document.body || element;
    if (hookName === "beforeTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        const el = findSectionElement(root, section);
        if (!el || !el.parentNode) continue;
        const isFirst = i === 0;
        if (isFirst && !section.style) continue;
        const hr = document.createElement("hr");
        if (section.style) hr.setAttribute(MARKER_ATTR, sectionKey(section, i));
        if (isFirst) hr.setAttribute(FIRST_MARKER_ATTR, "true");
        el.parentNode.insertBefore(hr, el);
      }
    }
    if (hookName === "afterTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        if (!section.style) continue;
        const marker = root.querySelector(`hr[${MARKER_ATTR}="${cssEscape(sectionKey(section, i))}"]`);
        if (!marker || !marker.parentNode) continue;
        let end = marker.nextElementSibling;
        while (end && end.tagName !== "HR") end = end.nextElementSibling;
        const metadata = WebImporter.Blocks.createBlock(document, {
          name: "Section Metadata",
          cells: { style: section.style }
        });
        if (end) end.parentNode.insertBefore(metadata, end);
        else marker.parentNode.appendChild(metadata);
        marker.removeAttribute(MARKER_ATTR);
      }
      root.querySelectorAll(`hr[${FIRST_MARKER_ATTR}]`).forEach((hr) => hr.remove());
      root.querySelectorAll(`hr[${MARKER_ATTR}]`).forEach((hr) => hr.removeAttribute(MARKER_ATTR));
    }
  }

  // tools/importer/import-insights-listing.js
  var PAGE_TEMPLATE = {
    "name": "insights-listing",
    "urls": [
      "https://www.gspann.com/insights",
      "https://www.gspann.com/insights/blog",
      "https://www.gspann.com/insights/case-study",
      "https://www.gspann.com/insights/event",
      "https://www.gspann.com/insights/newsletter",
      "https://www.gspann.com/insights/newsroom",
      "https://www.gspann.com/insights/webinar",
      "https://www.gspann.com/insights/white-paper"
    ],
    "description": "Insights hub and category listing page with intro, filter bar, a grid of article cards and newsletter signup",
    "blocks": [
      {
        "name": "filter-bar",
        "instances": [
          "section.all-resources-section div.insights-filters-row"
        ],
        "pageInstances": {
          "https://www.gspann.com/insights": [
            "#main-content > section.all-resources-section > div > div.insights-filters-row"
          ]
        }
      },
      {
        "name": "cards-article",
        "instances": [
          "section.all-resources-section div.resources-grid"
        ],
        "pageInstances": {
          "https://www.gspann.com/insights": [
            "#main-content > section.all-resources-section > div > div.resources-grid"
          ]
        }
      },
      {
        "name": "newsletter-signup",
        "instances": [
          "section.cta-banner div.cta-banner-form-wrapper"
        ],
        "pageInstances": {
          "https://www.gspann.com/insights": [
            "#main-content > section.cta-banner > div > div > div"
          ]
        }
      }
    ],
    "sections": [
      {
        "id": "insights-hero",
        "name": "insights-hero",
        "selector": [
          "#main-content > section.insights-hero"
        ],
        "style": null,
        "blocks": [],
        "defaultContent": [
          "section.insights-hero span.section-tag",
          "section.insights-hero h1",
          "section.insights-hero p.insights-hero-description"
        ]
      },
      {
        "id": "all-resources",
        "name": "all-resources",
        "selector": [
          "#main-content > section.all-resources-section"
        ],
        "style": "light",
        "blocks": [
          "filter-bar",
          "cards-article"
        ],
        "defaultContent": []
      },
      {
        "id": "cta-banner",
        "name": "cta-banner",
        "selector": [
          "#main-content > section.cta-banner"
        ],
        "style": "brand-gradient",
        "blocks": [
          "newsletter-signup"
        ],
        "defaultContent": [
          "section.cta-banner h2",
          "section.cta-banner p"
        ]
      }
    ],
    "pageCleanup": {
      "https://www.gspann.com/insights": [
        "#ch2-dialog",
        "div.mobile-menu-overlay",
        "div.mobile-menu-backdrop",
        "div.ch2-settings.ch2-settings-scan"
      ]
    }
  };
  var parsers = {
    "filter-bar": parse,
    "cards-article": parse2,
    "newsletter-signup": parse3
  };
  var sectionTransformers = [transform4];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, transform2, transform3, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  var TARGET_ROOT2 = "/index/bhanu";
  var HOME_SLUG2 = "home";
  var DAM_ROOT = "/content/dam/eds-traning";
  var ASSET_HOSTS = ["cdn.sanity.io", "www.gspann.com", "gspann.com"];
  var DOC_EXT = /\.(pdf|docx?|xlsx?|pptx?|zip)$/i;
  var VIDEO_EXT = /\.(mp4|webm|mov|m4v)$/i;
  var IMAGE_EXT = /\.(png|jpe?g|gif|webp|svg|avif)$/i;
  function hashString(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i += 1) h = (h * 33 ^ str.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }
  function damPathFor(raw, kind) {
    if (/^data:image\/svg\+xml/i.test(raw || "")) return `${DAM_ROOT}/images/icon-${hashString(raw)}.svg`;
    let u;
    try {
      u = new URL(raw);
    } catch (e) {
      return null;
    }
    if (!ASSET_HOSTS.includes(u.hostname)) return null;
    const name = decodeURIComponent(u.pathname.split("/").pop() || "").toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/-+/g, "-");
    if (!name || !name.includes(".")) return null;
    const folder = kind || (DOC_EXT.test(name) ? "documents" : VIDEO_EXT.test(name) ? "videos" : IMAGE_EXT.test(name) ? "images" : null);
    if (!folder) return null;
    return `${DAM_ROOT}/${folder}/${name}`;
  }
  function moveAssetsToDam(root, assets) {
    root.querySelectorAll("img[src]").forEach((img) => {
      const src = img.getAttribute("src");
      const dam = damPathFor(src, "images");
      if (!dam) return;
      assets[dam] = src.split("#")[0];
      img.setAttribute("src", dam);
    });
    root.querySelectorAll("video[src], video source[src]").forEach((el) => {
      const src = el.getAttribute("src");
      const dam = damPathFor(src, "videos");
      if (!dam) return;
      assets[dam] = src;
      el.setAttribute("src", dam);
    });
    root.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href");
      let abs;
      try {
        abs = new URL(href, "https://www.gspann.com").href;
      } catch (e) {
        return;
      }
      const path = new URL(abs).pathname;
      if (!DOC_EXT.test(path) && !VIDEO_EXT.test(path)) return;
      const dam = damPathFor(abs);
      if (!dam) return;
      assets[dam] = abs;
      if (a.textContent.trim() === href) a.textContent = dam;
      a.setAttribute("href", dam);
    });
  }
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
  var import_insights_listing_default = {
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
      const meta = WebImporter.rules.createMetadata(main, document) || {};
      const metaTable = [...main.querySelectorAll("table")].reverse().find((t) => {
        var _a;
        return /^\s*metadata\s*$/i.test(((_a = t.querySelector("tr")) == null ? void 0 : _a.textContent) || "");
      });
      if (metaTable) {
        [["nav", `${TARGET_ROOT2}/nav`], ["footer", `${TARGET_ROOT2}/footer`]].forEach(([k, v]) => {
          const tr = document.createElement("tr");
          const a = document.createElement("td");
          a.textContent = k;
          const b = document.createElement("td");
          b.textContent = v;
          tr.append(a, b);
          (metaTable.querySelector("tbody") || metaTable).append(tr);
        });
      }
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      const assets = {};
      moveAssetsToDam(main, assets);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
        moveAssetsToDam(element, assets);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const targetPath = rawPath === "" ? `${TARGET_ROOT2}/${HOME_SLUG2}` : `${TARGET_ROOT2}${rawPath}`;
      const path = WebImporter.FileUtils.sanitizePath(targetPath);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name), assets: JSON.stringify(assets) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_insights_listing_exports);
})();
