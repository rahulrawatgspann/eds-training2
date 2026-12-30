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

  // tools/importer/import-landing-page.js
  var import_landing_page_exports = {};
  __export(import_landing_page_exports, {
    default: () => import_landing_page_default
  });

  // tools/importer/parsers/hero-banner.js
  function clean(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function firstSrcsetUrl(srcset) {
    if (!srcset) return "";
    return srcset.split(",")[0].trim().split(/\s+/)[0] || "";
  }
  function absolute(url, document) {
    if (!url) return "";
    try {
      return new URL(url, document.baseURI || "https://www.gspann.com/").href;
    } catch (e) {
      return url;
    }
  }
  function pickBackground(bg, document) {
    if (!bg) return null;
    const srcImg = bg.querySelector("img");
    if (!srcImg) return null;
    let url = "";
    const sources = [...bg.querySelectorAll("picture > source")];
    const desktop = sources.find((s) => /min-width:\s*1[0-9]{3}px/.test(s.getAttribute("media") || "")) || sources[0];
    if (desktop) url = desktop.getAttribute("src") || firstSrcsetUrl(desktop.getAttribute("srcset"));
    if (!url) url = srcImg.getAttribute("src") || srcImg.src;
    const img = document.createElement("img");
    img.src = absolute(url, document);
    img.alt = srcImg.getAttribute("alt") || "";
    return img;
  }
  function variantOf(element, hasBackground, hasLogo) {
    if (hasLogo) return "logo-right";
    const cls = element.className || "";
    if (/\bdark\b/.test(cls) || !hasBackground) return "dark";
    return null;
  }
  function parse(element, { document }) {
    const bg = element.querySelector(".service-hero-background, .hero-background");
    const content = element.querySelector(".service-hero-content") || element;
    const bgImg = pickBackground(bg, document);
    let imageCell = "";
    if (bgImg) {
      imageCell = document.createDocumentFragment();
      imageCell.appendChild(document.createComment(" field:image "));
      imageCell.appendChild(bgImg);
    }
    const nodes = [];
    const eyebrow = content.querySelector(".service-hero-eyebrow, .eyebrow");
    if (eyebrow && clean(eyebrow.textContent)) {
      const p = document.createElement("p");
      p.textContent = clean(eyebrow.textContent);
      nodes.push(p);
    }
    const heading = content.querySelector("h1, h2");
    if (heading && clean(heading.textContent)) {
      const h = document.createElement(heading.tagName.toLowerCase());
      h.textContent = clean(heading.textContent);
      nodes.push(h);
    }
    content.querySelectorAll("p.service-hero-description, .service-hero-description, :scope > p").forEach((el, i, all) => {
      if ([...all].indexOf(el) !== i) return;
      if (el === eyebrow || !clean(el.textContent)) return;
      if (nodes.some((n) => n.textContent === clean(el.textContent))) return;
      const p = document.createElement("p");
      p.textContent = clean(el.textContent);
      nodes.push(p);
    });
    const ctas = [...content.querySelectorAll(".service-hero-ctas a[href], a.btn[href]")].filter((a, i, all) => all.indexOf(a) === i);
    ctas.forEach((link) => {
      const label = clean(link.textContent);
      if (!label) return;
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = link.getAttribute("href");
      a.textContent = label;
      if (link.classList.contains("btn-secondary")) {
        const em = document.createElement("em");
        em.appendChild(a);
        p.appendChild(em);
      } else {
        p.appendChild(a);
      }
      nodes.push(p);
    });
    let textCell = "";
    if (nodes.length) {
      textCell = document.createDocumentFragment();
      textCell.appendChild(document.createComment(" field:text "));
      nodes.forEach((n) => textCell.appendChild(n));
    }
    let logoCell = "";
    const logoSrc = content.querySelector(".service-hero-logo img, .hero-logo img");
    if (logoSrc) {
      const img = document.createElement("img");
      img.src = absolute(logoSrc.getAttribute("src") || logoSrc.src, document);
      img.alt = logoSrc.getAttribute("alt") || "";
      logoCell = document.createDocumentFragment();
      logoCell.appendChild(document.createComment(" field:logo "));
      logoCell.appendChild(img);
    }
    const cells = [[imageCell], [textCell], [logoCell]];
    const variant = variantOf(element, !!bgImg, !!logoSrc);
    const name = variant ? `hero-banner (${variant})` : "hero-banner";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-icon.js
  var ICON_COLOR = "#005dff";
  var CENTERED_ICON_COLOR = "#7c3aed";
  var SVG_NS = "http://www.w3.org/2000/svg";
  function clean2(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function toBase64(str) {
    if (typeof btoa === "function") return btoa(unescape(encodeURIComponent(str)));
    return Buffer.from(str, "utf8").toString("base64");
  }
  function attrsOf(el, skip) {
    return [...el.attributes].filter((a) => !skip.includes(a.name)).map((a) => ` ${a.name}="${a.value.replace(/"/g, "&quot;")}"`).join("");
  }
  function svgToDataUri(svg, document, color = ICON_COLOR) {
    if (!svg) return "";
    const skip = ["class", "style", "aria-hidden", "focusable", "role", "xmlns"];
    let inner = svg.innerHTML;
    let attrs = attrsOf(svg, skip);
    const use = svg.querySelector("use");
    if (use && !svg.querySelector("path, circle, rect, ellipse, line, polyline, polygon, g")) {
      const ref = use.getAttribute("href") || use.getAttribute("xlink:href") || "";
      if (!ref.startsWith("#")) return "";
      const symbol = document.getElementById(ref.slice(1));
      if (!symbol) return "";
      inner = symbol.innerHTML;
      attrs = attrsOf(symbol, ["id", "class", "style"]) + attrs;
    }
    if (!/<(path|circle|rect|ellipse|line|polyline|polygon|g)\b/i.test(inner)) return "";
    const markup = `<svg xmlns="${SVG_NS}"${attrs}>${inner}</svg>`.replace(/<!--[\s\S]*?-->/g, "").replace(/currentColor/gi, color);
    return `data:image/svg+xml;base64,${toBase64(markup)}`;
  }
  function variantOf2(element) {
    const has2 = (sel) => element.matches(sel) || !!element.querySelector(sel);
    if (has2(".offerings-grid, .offering-card")) return "boxed-stacked";
    if (has2(".contact-option-card, .advantages-grid, .centered-boxed, .cards-centered")) return "centered-boxed";
    return null;
  }
  function parse2(element, { document }) {
    const cells = [];
    const variant = variantOf2(element);
    const centered = variant === "centered-boxed";
    let items = [...element.querySelectorAll(".offering-card")];
    if (!items.length) items = [...element.querySelectorAll(".contact-option-card")];
    if (!items.length) items = [...element.children];
    items.forEach((item) => {
      let imageCell = "";
      const iconWrap = item.querySelector(".offering-icon, .contact-option-icon") || item;
      const srcImg = iconWrap.querySelector("img");
      let src = "";
      let alt = "";
      if (srcImg) {
        src = srcImg.getAttribute("src") || srcImg.src;
        alt = srcImg.getAttribute("alt") || "";
      } else {
        src = svgToDataUri(iconWrap.querySelector("svg"), document, centered ? CENTERED_ICON_COLOR : ICON_COLOR);
      }
      if (src) {
        const img = document.createElement("img");
        img.src = src;
        img.alt = alt;
        imageCell = document.createDocumentFragment();
        imageCell.appendChild(document.createComment(" field:image "));
        imageCell.appendChild(img);
      }
      const nodes = [];
      const titleEl = item.querySelector(".offering-title, .contact-option-title, h2, h3, h4");
      if (titleEl && clean2(titleEl.textContent)) {
        const h3 = document.createElement("h3");
        h3.textContent = clean2(titleEl.textContent);
        nodes.push(h3);
      }
      item.querySelectorAll("p").forEach((pEl) => {
        if (!clean2(pEl.textContent)) return;
        const p = document.createElement("p");
        p.textContent = clean2(pEl.textContent);
        nodes.push(p);
      });
      [...item.querySelectorAll("a[href]")].filter((a) => !a.closest("p") && clean2(a.textContent)).forEach((a) => {
        const p = document.createElement("p");
        const link = document.createElement("a");
        link.href = a.getAttribute("href");
        link.textContent = clean2(a.textContent);
        p.appendChild(link);
        nodes.push(p);
      });
      let textCell = "";
      if (nodes.length) {
        textCell = document.createDocumentFragment();
        textCell.appendChild(document.createComment(" field:text "));
        nodes.forEach((n) => textCell.appendChild(n));
      }
      if (imageCell || textCell) cells.push([imageCell, textCell]);
    });
    const name = variant ? `cards-icon (${variant})` : "cards-icon";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/newsletter-signup.js
  function clean3(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function hinted(document, field, node) {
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
    const placeholderCell = placeholder ? hinted(document, "placeholder", document.createTextNode(placeholder)) : "";
    const buttonCell = buttonLabel ? hinted(document, "buttonLabel", document.createTextNode(buttonLabel)) : "";
    let actionCell = "";
    if (actionAttr && !/^javascript:/i.test(actionAttr)) {
      const a = document.createElement("a");
      a.href = actionAttr;
      a.textContent = actionAttr;
      actionCell = hinted(document, "action", a);
    }
    const cells = [[placeholderCell], [buttonCell], [actionCell], [""]];
    const block = WebImporter.Blocks.createBlock(document, { name: "newsletter-signup", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-stats.js
  var ITEM_SELECTOR = [
    ".metric-item",
    ".agentic-stat-card",
    ".sol-stat",
    ".impact-metric-item",
    ".stat-item"
  ].join(", ");
  var VALUE_SELECTOR = [
    ".metric-value-wrapper",
    ".agentic-stat-value",
    ".sol-stat-value",
    ".impact-metric-value",
    ".stat-value"
  ].join(", ");
  var LABEL_SELECTOR = [
    ".metric-label",
    ".agentic-stat-label",
    ".sol-stat-label",
    ".impact-label",
    ".stat-label"
  ].join(", ");
  var COUNTER_FALLBACKS = [
    ["Years of excellence", "20"],
    ["Enterprise clients trust us", "65"],
    ["In cost savings generated", "2"],
    ["Client retention rate", "98"],
    // about page stats bar
    ["Employees", "2500"],
    ["Founded", "2004"],
    ["Global Delivery Centers", "6"],
    ["Enterprise Clients", "65"]
  ];
  function variantOf3(element) {
    const has2 = (sel) => element.matches(sel) || !!element.querySelector(sel);
    if (has2(".agentic-stats-grid")) return "dark";
    if (has2(".sol-stats-grid, .sol-stats-band")) return "single-box-dividers";
    if (element.closest(".stats-bar") || has2(".stats-bar")) return "plain";
    return null;
  }
  function clean4(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function parse4(element, { document }) {
    const cells = [];
    let items = [...element.querySelectorAll(ITEM_SELECTOR)];
    if (!items.length) items = [...element.children];
    items.forEach((item) => {
      const nodes = [];
      const valueEl = item.querySelector(VALUE_SELECTOR);
      const labelEl = item.querySelector(LABEL_SELECTOR);
      if (valueEl) {
        const parts = [...valueEl.childNodes].map((n) => n.textContent);
        if (/^\d+$/.test(clean4(parts[0]))) {
          const label = clean4(labelEl && labelEl.textContent);
          const known = COUNTER_FALLBACKS.find(([prefix]) => label.startsWith(prefix));
          if (known) parts[0] = known[1];
        }
        const value = clean4(parts.join(""));
        if (value) {
          const p = document.createElement("p");
          p.textContent = value;
          nodes.push(p);
        }
      }
      if (labelEl && clean4(labelEl.textContent)) {
        const p = document.createElement("p");
        p.textContent = clean4(labelEl.textContent);
        nodes.push(p);
      }
      const linkEl = item.matches("a[href]") ? item : item.querySelector("a[href]");
      if (linkEl) {
        const ctaEl = linkEl.querySelector(".impact-cta");
        let text = clean4(ctaEl ? ctaEl.textContent : "");
        if (!text && linkEl.classList.contains("agentic-stat-link")) text = clean4(linkEl.textContent);
        if (!text && !linkEl.querySelector(VALUE_SELECTOR)) text = clean4(linkEl.textContent);
        if (!text) text = "Read case study \u2192";
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.href = linkEl.getAttribute("href");
        a.textContent = text;
        p.appendChild(a);
        nodes.push(p);
      }
      if (!nodes.length) return;
      const frag = document.createDocumentFragment();
      frag.appendChild(document.createComment(" field:text "));
      nodes.forEach((n) => frag.appendChild(n));
      cells.push([frag]);
    });
    const variant = variantOf3(element);
    const name = variant ? `cards-stats (${variant})` : "cards-stats";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-industry.js
  function clean5(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function para(document, text) {
    const p = document.createElement("p");
    p.textContent = text;
    return p;
  }
  function list(document, texts) {
    const ul = document.createElement("ul");
    texts.forEach((t) => {
      const li = document.createElement("li");
      li.textContent = t;
      ul.appendChild(li);
    });
    return ul;
  }
  function group(document, groupEl, itemSelector) {
    if (!groupEl) return [];
    const labelEl = groupEl.querySelector("h4, h5, h6, .label");
    const items = [...groupEl.querySelectorAll(itemSelector)].map((el) => clean5(el.textContent)).filter(Boolean);
    const out = [];
    if (labelEl && clean5(labelEl.textContent)) {
      const tag = /^H[4-6]$/.test(labelEl.tagName) ? labelEl.tagName.toLowerCase() : "p";
      const h = document.createElement(tag);
      h.textContent = clean5(labelEl.textContent);
      out.push(h);
    }
    if (items.length) out.push(list(document, items));
    return out;
  }
  function parse5(element, { document }) {
    const cells = [];
    let items = [...element.querySelectorAll(".sub-industry-card")];
    if (!items.length) items = [...element.children];
    items.forEach((item) => {
      const nodes = [];
      const titleEl = item.querySelector(".sub-industry-card-title, h3, h2");
      if (titleEl && clean5(titleEl.textContent)) {
        const h3 = document.createElement("h3");
        h3.textContent = clean5(titleEl.textContent);
        nodes.push(h3);
      }
      item.querySelectorAll(":scope > p, .sub-industry-card-description").forEach((pEl, i, all) => {
        if ([...all].indexOf(pEl) !== i || !clean5(pEl.textContent)) return;
        nodes.push(para(document, clean5(pEl.textContent)));
      });
      nodes.push(...group(document, item.querySelector(".sub-industry-challenges"), "li"));
      nodes.push(...group(document, item.querySelector(".sub-industry-solutions-list"), ".solution-tag, li"));
      if (!nodes.length) return;
      const frag = document.createDocumentFragment();
      frag.appendChild(document.createComment(" field:text "));
      nodes.forEach((n) => frag.appendChild(n));
      cells.push([frag]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-industry", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/callout.js
  function clean6(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function parse6(element, { document }) {
    const content = element.querySelector(".connect-cta-content") || element;
    const nodes = [];
    const heading = content.querySelector("h1, h2, h3, h4");
    if (heading && clean6(heading.textContent)) {
      const h = document.createElement(heading.tagName.toLowerCase());
      h.textContent = clean6(heading.textContent);
      nodes.push(h);
    }
    content.querySelectorAll("p").forEach((pEl) => {
      if (!clean6(pEl.textContent) || pEl.querySelector("a.btn")) return;
      const p = document.createElement("p");
      p.textContent = clean6(pEl.textContent);
      nodes.push(p);
    });
    content.querySelectorAll("a[href]").forEach((link) => {
      const label = clean6(link.textContent);
      if (!label) return;
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = link.getAttribute("href");
      a.textContent = label;
      p.appendChild(a);
      nodes.push(p);
    });
    const cells = [];
    if (nodes.length) {
      const frag = document.createDocumentFragment();
      frag.appendChild(document.createComment(" field:text "));
      nodes.forEach((n) => frag.appendChild(n));
      cells.push([frag]);
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "callout", cells });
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
  function variantOf4(element) {
    if (has(element, ".agentic-ai-grid, .agentic-ai-card")) return "accent-bar";
    if (has(element, ".industries-grid, .industry-card")) return "image-link";
    if (has(element, ".rc-track, .rc-slide") || element.closest(".resource-carousel-inline")) return "carousel";
    if (has(element, ".leadership-grid, .leader-card")) return "light";
    if (has(element, ".sol-limits, .sol-limit-card")) return "top-border";
    if (has(element, ".resource-card-featured, .featured-pill-badge")) return "featured-badge";
    return null;
  }
  function clean7(text) {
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
  function parse7(element, { document }) {
    const cells = [];
    findItems(element).forEach((item) => {
      const used = /* @__PURE__ */ new Set();
      const nodes = [];
      const linkEl = item.matches("a[href]") ? item : item.querySelector("a[href]") || item.closest("a[href]");
      const href = linkEl ? linkEl.getAttribute("href") : "";
      const badge = item.querySelector(BADGE_SELECTOR);
      if (badge && clean7(badge.textContent)) {
        nodes.push(textPara(document, clean7(badge.textContent)));
        used.add(badge);
      }
      const tag = item.querySelector(TAG_SELECTOR);
      if (tag && clean7(tag.textContent)) {
        nodes.push(textPara(document, clean7(tag.textContent)));
        used.add(tag);
      }
      const headingEl = item.querySelector("h1, h2, h3, h4, h5, h6");
      if (headingEl && clean7(headingEl.textContent)) {
        const h = document.createElement(headingEl.tagName.toLowerCase());
        h.textContent = clean7(headingEl.textContent);
        nodes.push(h);
        used.add(headingEl);
      }
      item.querySelectorAll("p, ul, ol").forEach((el) => {
        if (used.has(el) || el.closest(CTA_SELECTOR) || el.closest("ul, ol") !== (el.matches("ul, ol") ? el : null)) return;
        if (el.matches("ul, ol")) {
          const list2 = document.createElement(el.tagName.toLowerCase());
          el.querySelectorAll(":scope > li").forEach((li) => {
            const t = clean7(li.textContent);
            if (!t) return;
            const nli = document.createElement("li");
            nli.textContent = t;
            list2.appendChild(nli);
          });
          if (list2.children.length) nodes.push(list2);
        } else if (clean7(el.textContent)) {
          nodes.push(textPara(document, clean7(el.textContent)));
        }
      });
      const date = item.querySelector(DATE_SELECTOR);
      if (date && clean7(date.textContent)) nodes.push(textPara(document, clean7(date.textContent)));
      const ctaEl = item.querySelector(CTA_SELECTOR);
      const ctaText = clean7(ctaEl && ctaEl.textContent);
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
    const variant = variantOf4(element);
    const name = variant ? `cards-article (${variant})` : "cards-article";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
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
    if (trimmed === TARGET_ROOT || trimmed.startsWith(`${TARGET_ROOT}/`)) return href;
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
    const doc = element.ownerDocument || (payload == null ? void 0 : payload.document);
    element.querySelectorAll("button.btn").forEach((btn) => {
      if (btn.closest("form") || !doc) return;
      const text = (btn.textContent || "").replace(/\s+/g, " ").trim();
      if (!text) return;
      const a = doc.createElement("a");
      a.href = `${TARGET_ROOT}/contact`;
      a.textContent = text;
      const p = doc.createElement("p");
      p.appendChild(a);
      btn.replaceWith(p);
    });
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

  // tools/importer/import-landing-page.js
  var PAGE_TEMPLATE = {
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
  var parsers = {
    "hero-banner": parse,
    "cards-icon": parse2,
    "newsletter-signup": parse3,
    "cards-stats": parse4,
    "cards-industry": parse5,
    "callout": parse6,
    "cards-article": parse7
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
  function executeTransformers(hookName, element, payload, list2 = transformers) {
    var _a, _b;
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), { template: ((_b = (_a = payload.params) == null ? void 0 : _a.targets) == null ? void 0 : _b.template) || PAGE_TEMPLATE });
    list2.forEach((fn) => {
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
  var import_landing_page_default = {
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
  return __toCommonJS(import_landing_page_exports);
})();
