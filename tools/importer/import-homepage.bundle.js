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

  // tools/importer/import-homepage.js
  var import_homepage_exports = {};
  __export(import_homepage_exports, {
    default: () => import_homepage_default
  });

  // tools/importer/parsers/hero-prompt.js
  var FULL_PLACEHOLDER = "What's next for your data, cloud, or commerce?";
  function withHint(document, field, nodes) {
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    nodes.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function parse(element, { document }) {
    const cells = [];
    const root = element.closest && element.closest("section.hero-section") || element;
    const bg = root.querySelector("img.hero-bg-image, .hero-background img");
    if (bg) {
      const img = document.createElement("img");
      img.src = bg.getAttribute("src") || bg.src;
      img.alt = bg.getAttribute("alt") || "";
      cells.push([withHint(document, "image", [img])]);
    } else {
      cells.push([""]);
    }
    const textNodes = [];
    const tag = root.querySelector(".hero-tag");
    if (tag && tag.textContent.trim()) {
      const p = document.createElement("p");
      p.textContent = tag.textContent.trim();
      textNodes.push(p);
    }
    const heading = root.querySelector("h1, .hero-title");
    if (heading) {
      const h1 = document.createElement("h1");
      h1.textContent = heading.textContent.trim();
      textNodes.push(h1);
    }
    const desc = root.querySelector("p.hero-description");
    if (desc) {
      const p = document.createElement("p");
      p.textContent = desc.textContent.trim();
      textNodes.push(p);
    }
    cells.push([textNodes.length ? withHint(document, "text", textNodes) : ""]);
    const placeholder = FULL_PLACEHOLDER;
    cells.push([withHint(document, "placeholder", [document.createTextNode(placeholder)])]);
    const form = root.querySelector("form[action]");
    const actionHref = form && form.getAttribute("action");
    if (actionHref) {
      const a = document.createElement("a");
      a.href = actionHref;
      const btn = form.querySelector("button");
      a.textContent = btn && (btn.textContent.trim() || btn.getAttribute("aria-label")) || "Search";
      cells.push([withHint(document, "action", [a])]);
    } else {
      cells.push([""]);
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-prompt", cells });
    if (root !== element) {
      root.querySelectorAll(":scope > .hero-content").forEach((n) => n.remove());
    }
    element.replaceWith(block);
  }

  // tools/importer/parsers/promo-banner.js
  function withHint2(document, field, nodes) {
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    nodes.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function para(document, text) {
    const p = document.createElement("p");
    p.textContent = text;
    return p;
  }
  function parse2(element, { document }) {
    const cells = [];
    const textNodes = [];
    const tag = element.querySelector(".webinar-tag");
    if (tag && tag.textContent.trim()) textNodes.push(para(document, tag.textContent.trim()));
    const title = element.querySelector("h2, .webinar-title");
    if (title) {
      const h2 = document.createElement("h2");
      h2.textContent = title.textContent.trim();
      textNodes.push(h2);
    }
    const cta = element.querySelector("a.webinar-cta, .webinar-card-main a[href]");
    if (cta) {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = cta.getAttribute("href");
      a.textContent = cta.textContent.trim();
      p.appendChild(a);
      textNodes.push(p);
    }
    cells.push([textNodes.length ? withHint2(document, "text", textNodes) : ""]);
    const photo = element.querySelector("img.webinar-speaker-photo, .webinar-speaker img");
    if (photo) {
      const img = document.createElement("img");
      img.src = photo.getAttribute("src") || photo.src;
      img.alt = photo.getAttribute("alt") || "";
      cells.push([withHint2(document, "image", [img])]);
    } else {
      cells.push([""]);
    }
    const speakerNodes = [];
    const name = element.querySelector(".webinar-speaker-name");
    if (name && name.textContent.trim()) speakerNodes.push(para(document, name.textContent.trim()));
    const role = element.querySelector(".webinar-speaker-title");
    if (role && role.textContent.trim()) speakerNodes.push(para(document, role.textContent.trim()));
    cells.push([speakerNodes.length ? withHint2(document, "speaker", speakerNodes) : ""]);
    const block = WebImporter.Blocks.createBlock(document, { name: "promo-banner", cells });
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
    ["Client retention rate", "98"]
  ];
  function variantOf(element) {
    const has2 = (sel) => element.matches(sel) || !!element.querySelector(sel);
    if (has2(".agentic-stats-grid")) return "dark";
    if (has2(".sol-stats-grid, .sol-stats-band")) return "single-box-dividers";
    return null;
  }
  function clean(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function parse3(element, { document }) {
    const cells = [];
    let items = [...element.querySelectorAll(ITEM_SELECTOR)];
    if (!items.length) items = [...element.children];
    items.forEach((item) => {
      const nodes = [];
      const valueEl = item.querySelector(VALUE_SELECTOR);
      const labelEl = item.querySelector(LABEL_SELECTOR);
      if (valueEl) {
        const parts = [...valueEl.childNodes].map((n) => n.textContent);
        if (/^\d+$/.test(clean(parts[0]))) {
          const label = clean(labelEl && labelEl.textContent);
          const known = COUNTER_FALLBACKS.find(([prefix]) => label.startsWith(prefix));
          if (known) parts[0] = known[1];
        }
        const value = clean(parts.join(""));
        if (value) {
          const p = document.createElement("p");
          p.textContent = value;
          nodes.push(p);
        }
      }
      if (labelEl && clean(labelEl.textContent)) {
        const p = document.createElement("p");
        p.textContent = clean(labelEl.textContent);
        nodes.push(p);
      }
      const linkEl = item.matches("a[href]") ? item : item.querySelector("a[href]");
      if (linkEl) {
        const ctaEl = linkEl.querySelector(".impact-cta");
        let text = clean(ctaEl ? ctaEl.textContent : "");
        if (!text && linkEl.classList.contains("agentic-stat-link")) text = clean(linkEl.textContent);
        if (!text && !linkEl.querySelector(VALUE_SELECTOR)) text = clean(linkEl.textContent);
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
    const variant = variantOf(element);
    const name = variant ? `cards-stats (${variant})` : "cards-stats";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/logo-marquee.js
  function imageKey(img) {
    const src = img.getAttribute("src") || "";
    let key = src;
    try {
      const u = new URL(src, "https://www.gspann.com");
      key = u.searchParams.get("url") || `${u.origin}${u.pathname}`;
    } catch (e) {
    }
    return key;
  }
  function parse4(element, { document }) {
    const cells = [];
    const seenSrc = /* @__PURE__ */ new Set();
    const seenAlt = /* @__PURE__ */ new Set();
    let logos = [...element.querySelectorAll(".partner-logo")];
    if (!logos.length) logos = [...element.querySelectorAll("img")].map((img) => img.parentElement);
    logos.forEach((logo) => {
      const srcImg = logo.matches("img") ? logo : logo.querySelector("img");
      if (!srcImg) return;
      const key = imageKey(srcImg);
      const alt = (srcImg.getAttribute("alt") || "").trim();
      if (seenSrc.has(key) || alt && seenAlt.has(alt.toLowerCase())) return;
      seenSrc.add(key);
      if (alt) seenAlt.add(alt.toLowerCase());
      const img = document.createElement("img");
      img.src = srcImg.getAttribute("src") || srcImg.src;
      img.alt = alt;
      const imageCell = document.createDocumentFragment();
      imageCell.appendChild(document.createComment(" field:image "));
      imageCell.appendChild(img);
      let linkCell = "";
      const linkEl = logo.closest("a[href]") || logo.querySelector("a[href]");
      if (linkEl) {
        const a = document.createElement("a");
        a.href = linkEl.getAttribute("href");
        a.textContent = alt || a.href;
        linkCell = document.createDocumentFragment();
        linkCell.appendChild(document.createComment(" field:link "));
        linkCell.appendChild(a);
      }
      cells.push([imageCell, linkCell]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "logo-marquee", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-service-tile.js
  var ICON_COLOR = "#7c3aed";
  var SVG_NS = "http://www.w3.org/2000/svg";
  var SHAPES = "path, circle, rect, ellipse, line, polyline, polygon, g";
  var ICON_SIZES = { "icon-sm": 16, "icon-md": 24, "icon-lg": 32 };
  function toBase64(str) {
    if (typeof btoa === "function") return btoa(unescape(encodeURIComponent(str)));
    return Buffer.from(str, "utf8").toString("base64");
  }
  function attrsOf(el, skip) {
    return [...el.attributes].filter((a) => !skip.includes(a.name)).map((a) => ` ${a.name}="${a.value.replace(/"/g, "&quot;")}"`).join("");
  }
  function svgToDataUri(svg, document) {
    if (!svg) return "";
    let inner = svg.innerHTML;
    let attrs = attrsOf(svg, ["class", "style", "aria-hidden", "focusable", "role", "xmlns"]);
    const use = svg.querySelector("use");
    if (use && !svg.querySelector(SHAPES)) {
      const ref = use.getAttribute("href") || use.getAttribute("xlink:href") || "";
      if (!ref.startsWith("#")) return "";
      const symbol = document.getElementById(ref.slice(1));
      if (!symbol) return "";
      inner = symbol.innerHTML;
      attrs = attrsOf(symbol, ["id", "class", "style"]) + attrs;
    }
    if (!/<(path|circle|rect|ellipse|line|polyline|polygon|g)\b/i.test(inner)) return "";
    if (!svg.hasAttribute("width")) {
      const sizeClass = Object.keys(ICON_SIZES).find((c) => svg.classList.contains(c));
      if (sizeClass) attrs += ` width="${ICON_SIZES[sizeClass]}" height="${ICON_SIZES[sizeClass]}"`;
    }
    const markup = `<svg xmlns="${SVG_NS}"${attrs}>${inner}</svg>`.replace(/<!--[\s\S]*?-->/g, "").replace(/currentColor/gi, ICON_COLOR);
    return `data:image/svg+xml;base64,${toBase64(markup)}`;
  }
  function parse5(element, { document }) {
    const cells = [];
    let cards = [...element.querySelectorAll("a.service-card")];
    if (!cards.length) cards = [...element.querySelectorAll(":scope > a[href], :scope > div")];
    cards.forEach((card) => {
      const titleEl = card.querySelector(".service-title, h2, h3, h4");
      const title = titleEl ? titleEl.textContent.replace(/\s+/g, " ").trim() : "";
      const linkEl = card.matches("a[href]") ? card : card.querySelector("a[href]");
      let imageCell = "";
      const icon = card.querySelector(".service-icon img, img");
      const svgSrc = icon ? "" : svgToDataUri(card.querySelector(".service-icon svg, svg"), document);
      if (icon || svgSrc) {
        const img = document.createElement("img");
        img.src = icon ? icon.getAttribute("src") || icon.src : svgSrc;
        img.alt = icon ? icon.getAttribute("alt") || "" : "";
        imageCell = document.createDocumentFragment();
        imageCell.appendChild(document.createComment(" field:image "));
        imageCell.appendChild(img);
      }
      const textCell = document.createDocumentFragment();
      textCell.appendChild(document.createComment(" field:text "));
      if (title) {
        const h3 = document.createElement("h3");
        h3.textContent = title;
        textCell.appendChild(h3);
      }
      if (linkEl) {
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.href = linkEl.getAttribute("href");
        const arrow = card.querySelector(".service-link");
        a.textContent = arrow && arrow.textContent.trim() || (title ? "\u2192" : linkEl.textContent.trim());
        p.appendChild(a);
        textCell.appendChild(p);
      }
      cells.push([imageCell, textCell]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-service-tile", cells });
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
  function variantOf2(element) {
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
  function parse6(element, { document }) {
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
    const variant = variantOf2(element);
    const name = variant ? `cards-article (${variant})` : "cards-article";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cta-signup.js
  var CONTACT_PATH2 = "/contact";
  function clean3(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function withHint3(document, field, nodes) {
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    nodes.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function para2(document, text) {
    const p = document.createElement("p");
    p.textContent = text;
    return p;
  }
  function parse7(element, { document }) {
    const cells = [];
    const textCol = element.querySelector(".contact-text") || element;
    const newsletter = element.querySelector(".newsletter-signup");
    const textNodes = [];
    const h2Src = textCol.querySelector("h2, .section-title");
    if (h2Src) {
      const h2 = document.createElement("h2");
      h2.textContent = clean3(h2Src.textContent);
      textNodes.push(h2);
    }
    const subtitle = textCol.querySelector(".section-subtitle, p");
    if (subtitle && clean3(subtitle.textContent)) textNodes.push(para2(document, clean3(subtitle.textContent)));
    const ctaSrc = [...textCol.querySelectorAll("a[href], button")].find((el) => !(newsletter && newsletter.contains(el)) && clean3(el.textContent));
    if (ctaSrc) {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = ctaSrc.getAttribute("href") || CONTACT_PATH2;
      a.textContent = clean3(ctaSrc.textContent);
      p.appendChild(a);
      textNodes.push(p);
    }
    cells.push([textNodes.length ? withHint3(document, "text", textNodes) : ""]);
    const formContentNodes = [];
    if (newsletter) {
      const h3Src = newsletter.querySelector("h3, .newsletter-title");
      if (h3Src) {
        const h3 = document.createElement("h3");
        h3.textContent = clean3(h3Src.textContent);
        formContentNodes.push(h3);
      }
      const desc = newsletter.querySelector(".newsletter-description");
      if (desc && clean3(desc.textContent)) formContentNodes.push(para2(document, clean3(desc.textContent)));
    }
    cells.push([formContentNodes.length ? withHint3(document, "formContent", formContentNodes) : ""]);
    const formNodes = [];
    if (newsletter) {
      const input = newsletter.querySelector('input[type="email"], input');
      const placeholder = clean3(input && input.getAttribute("placeholder")) || "Email address";
      formNodes.push(para2(document, placeholder));
      const form = newsletter.querySelector("form");
      const button = newsletter.querySelector('button[type="submit"], button');
      const label = clean3(button && button.textContent) || "Submit";
      const action = form && form.getAttribute("action");
      if (action) {
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.href = action;
        a.textContent = label;
        p.appendChild(a);
        formNodes.push(p);
      } else {
        formNodes.push(para2(document, label));
      }
      newsletter.querySelectorAll(".privacy-note, small").forEach((note) => {
        if (clean3(note.textContent)) formNodes.push(para2(document, clean3(note.textContent)));
      });
    }
    cells.push([formNodes.length ? withHint3(document, "form", formNodes) : ""]);
    const formRight = !!(newsletter && element.querySelector(".contact-header-grid"));
    const name = formRight ? "cta-signup (form-right)" : "cta-signup";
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

  // tools/importer/import-homepage.js
  var PAGE_TEMPLATE = {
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
  var parsers = {
    "hero-prompt": parse,
    "promo-banner": parse2,
    "cards-stats": parse3,
    "logo-marquee": parse4,
    "cards-service-tile": parse5,
    "cards-article": parse6,
    "cta-signup": parse7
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
  var import_homepage_default = {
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
  return __toCommonJS(import_homepage_exports);
})();
