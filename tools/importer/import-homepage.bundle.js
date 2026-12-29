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
  var ORIGIN = "https://www.gspann.com";
  function resolveImageSrc(src) {
    if (!src) return src;
    try {
      const url = new URL(src, ORIGIN);
      if (url.pathname.startsWith("/_next/image")) {
        const inner = url.searchParams.get("url");
        if (inner) return new URL(inner, ORIGIN).href;
      }
      return url.href;
    } catch (e) {
      return src;
    }
  }
  function hinted(document, field, nodes) {
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    nodes.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function parse(element, { document }) {
    const root = element.closest && element.closest("section.hero-section") || element;
    const cells = [];
    const srcImg = root.querySelector(".hero-background img.hero-bg-image, .hero-background img");
    if (srcImg && srcImg.getAttribute("src")) {
      const img = document.createElement("img");
      img.src = resolveImageSrc(srcImg.getAttribute("src"));
      img.alt = srcImg.getAttribute("alt") || "";
      cells.push([hinted(document, "image", [img])]);
    } else {
      cells.push([""]);
    }
    const textNodes = [];
    const tag = root.querySelector(".hero-text .hero-tag");
    if (tag && tag.textContent.trim()) {
      const p = document.createElement("p");
      p.textContent = tag.textContent.trim();
      textNodes.push(p);
    }
    const title = root.querySelector(".hero-text h1, .hero-text h2");
    if (title) textNodes.push(title);
    root.querySelectorAll(".hero-text p.hero-description").forEach((p) => textNodes.push(p));
    cells.push([textNodes.length ? hinted(document, "text", textNodes) : ""]);
    const input = root.querySelector('input.hs-input, .hero-actions input[type="text"]');
    const PHRASES = ["How can we help?", "What can we get working for you?", "What's next for your data, cloud, or commerce?"];
    const typed = input ? (input.getAttribute("placeholder") || "").trim() : "";
    const placeholder = PHRASES.find((ph) => typed && ph.startsWith(typed)) || (input ? PHRASES[0] : "");
    cells.push([placeholder ? hinted(document, "placeholder", [document.createTextNode(placeholder)]) : ""]);
    const form = root.querySelector("form.hs-form");
    const action = form ? (form.getAttribute("action") || "").trim() : "";
    if (action) {
      const a = document.createElement("a");
      a.href = action;
      a.textContent = action;
      cells.push([hinted(document, "action", [a])]);
    } else {
      cells.push([""]);
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-prompt", cells });
    if (root !== element) {
      [...root.children].forEach((child) => {
        if (child !== element && !child.contains(element)) child.remove();
      });
    }
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-stats.js
  function valueFromPayload(document, label) {
    if (!label) return null;
    const scripts = Array.from(document.querySelectorAll("script"));
    for (let i = 0; i < scripts.length; i += 1) {
      const text = scripts[i].textContent || "";
      const at = text.indexOf(label);
      if (at >= 0) {
        const tail = text.slice(at, at + 400);
        const m = tail.match(/value\\*"\s*:\s*([\d.]+)/);
        if (m) return m[1];
      }
    }
    return null;
  }
  function parse2(element, { document }) {
    const items = Array.from(element.querySelectorAll(":scope > .metric-item, :scope > .agentic-stat-card"));
    const row = items.map((item) => {
      const col = [];
      const number = item.querySelector(".metric-value, .agentic-stat-number");
      const suffix = item.querySelector(".metric-suffix, .agentic-stat-suffix");
      const labelEl = item.querySelector(".metric-label, .agentic-stat-label");
      let numText = number ? number.getAttribute("data-final-value") || number.textContent.trim() : "";
      if (!numText || /^0+$/.test(numText)) {
        const fromPayload = valueFromPayload(document, labelEl ? labelEl.textContent.trim() : "");
        if (fromPayload) numText = fromPayload;
      }
      const valueText = [numText, suffix ? suffix.textContent.trim() : ""].filter(Boolean).join(" ");
      if (valueText) {
        const h = document.createElement("h3");
        h.textContent = valueText;
        col.push(h);
      }
      const label = item.querySelector(".metric-label, .agentic-stat-label");
      if (label && label.textContent.trim()) {
        const p = document.createElement("p");
        p.textContent = label.textContent.trim();
        col.push(p);
      }
      const link = item.querySelector("a.agentic-stat-link, a[href]");
      if (link && link.getAttribute("href")) {
        const a = document.createElement("a");
        a.href = link.getAttribute("href");
        const clone = link.cloneNode(true);
        clone.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
        a.textContent = clone.textContent.trim() || "Read case study";
        const p = document.createElement("p");
        p.append(a);
        col.push(p);
      }
      return col;
    });
    const cells = row.length ? [row] : [[""]];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-stats", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-logo.js
  var ORIGIN2 = "https://www.gspann.com";
  function resolveImageSrc2(src) {
    if (!src) return src;
    try {
      const url = new URL(src, ORIGIN2);
      if (url.pathname.startsWith("/_next/image")) {
        const inner = url.searchParams.get("url");
        if (inner) return new URL(inner, ORIGIN2).href;
      }
      return url.href;
    } catch (e) {
      return src;
    }
  }
  function parse3(element, { document }) {
    const logos = Array.from(element.querySelectorAll(".partner-logo img"));
    if (!logos.length) return;
    const seen = /* @__PURE__ */ new Set();
    const cells = [];
    logos.forEach((srcImg) => {
      const src = resolveImageSrc2(srcImg.getAttribute("src") || "");
      if (!src || seen.has(src)) return;
      seen.add(src);
      const img = document.createElement("img");
      img.src = src;
      img.alt = srcImg.getAttribute("alt") || "";
      const imageFrag = document.createDocumentFragment();
      imageFrag.appendChild(document.createComment(" field:image "));
      imageFrag.appendChild(img);
      const link = srcImg.closest("a[href]");
      if (link) {
        const a = document.createElement("a");
        a.href = link.getAttribute("href");
        a.textContent = img.alt || link.getAttribute("href");
        const p = document.createElement("p");
        p.append(a);
        const textFrag = document.createDocumentFragment();
        textFrag.appendChild(document.createComment(" field:text "));
        textFrag.appendChild(p);
        cells.push([imageFrag, textFrag]);
      } else {
        cells.push([imageFrag, ""]);
      }
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-logo", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-service.js
  var ORIGIN3 = "https://www.gspann.com";
  function resolveImageSrc3(src) {
    if (!src) return src;
    try {
      const url = new URL(src, ORIGIN3);
      if (url.pathname.startsWith("/_next/image")) {
        const inner = url.searchParams.get("url");
        if (inner) return new URL(inner, ORIGIN3).href;
      }
      return url.href;
    } catch (e) {
      return src;
    }
  }
  function parse4(element, { document }) {
    const cards = Array.from(element.querySelectorAll(":scope > a.service-card, :scope > .service-card"));
    const cells = [];
    cards.forEach((card) => {
      var _a, _b;
      let imageCell = "";
      const srcImg = card.querySelector(".service-icon img, img");
      if (srcImg && srcImg.getAttribute("src")) {
        const img = document.createElement("img");
        img.src = resolveImageSrc3(srcImg.getAttribute("src"));
        img.alt = srcImg.getAttribute("alt") || "";
        const frag = document.createDocumentFragment();
        frag.appendChild(document.createComment(" field:image "));
        frag.appendChild(img);
        imageCell = frag;
      }
      const nodes = [];
      if (!imageCell) {
        const use = card.querySelector("svg use");
        const ref = use && (use.getAttribute("href") || use.getAttribute("xlink:href") || "");
        const iconId = ref.startsWith("#icon-") ? ref.slice(6).replace(/[^a-z0-9-]/gi, "").toLowerCase() : "";
        if (iconId) {
          const p = document.createElement("p");
          p.textContent = `:gspann-${iconId}:`;
          nodes.push(p);
        }
      }
      const titleEl = card.querySelector(".service-title, h3, h2, h4");
      const title = titleEl ? titleEl.textContent.trim() : "";
      if (title) {
        const h = document.createElement("h3");
        h.textContent = title;
        nodes.push(h);
      }
      const desc = card.querySelector(".service-description, p");
      if (desc && desc.textContent.trim()) {
        const p = document.createElement("p");
        p.textContent = desc.textContent.trim();
        nodes.push(p);
      }
      const href = card.matches("a[href]") ? card.getAttribute("href") : (_b = (_a = card.querySelector("a[href]") || {}).getAttribute) == null ? void 0 : _b.call(_a, "href");
      if (href) {
        const a = document.createElement("a");
        a.href = href;
        const arrow = card.querySelector(".service-link");
        a.textContent = arrow && arrow.textContent.trim() || title || href;
        if (title) a.title = title;
        const p = document.createElement("p");
        p.append(a);
        nodes.push(p);
      }
      let textCell = "";
      if (nodes.length) {
        const frag = document.createDocumentFragment();
        frag.appendChild(document.createComment(" field:text "));
        nodes.forEach((n) => frag.appendChild(n));
        textCell = frag;
      }
      cells.push([imageCell, textCell]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-service", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-feature.js
  var ORIGIN4 = "https://www.gspann.com";
  function resolveImageSrc4(src) {
    if (!src) return src;
    try {
      const url = new URL(src, ORIGIN4);
      if (url.pathname.startsWith("/_next/image")) {
        const inner = url.searchParams.get("url");
        if (inner) return new URL(inner, ORIGIN4).href;
      }
      return url.href;
    } catch (e) {
      return src;
    }
  }
  function parse5(element, { document }) {
    const isLight = element.classList.contains("industries-grid");
    const cards = Array.from(element.querySelectorAll(
      ":scope > .agentic-ai-card, :scope > .industry-card"
    ));
    const cells = [];
    cards.forEach((card) => {
      let imageCell = "";
      const srcImg = card.querySelector(".industry-image img, img");
      if (srcImg && srcImg.getAttribute("src")) {
        const img = document.createElement("img");
        img.src = resolveImageSrc4(srcImg.getAttribute("src"));
        img.alt = srcImg.getAttribute("alt") || "";
        const frag = document.createDocumentFragment();
        frag.appendChild(document.createComment(" field:image "));
        frag.appendChild(img);
        imageCell = frag;
      }
      const nodes = [];
      const titleEl = card.querySelector(".agentic-ai-card-title, .industry-content h4, h3, h4, h2");
      if (titleEl && titleEl.textContent.trim()) {
        const h = document.createElement(isLight ? "h4" : "h3");
        h.textContent = titleEl.textContent.trim();
        nodes.push(h);
      }
      const descEl = card.querySelector(".agentic-ai-card-desc, .industry-content p, p");
      if (descEl && descEl.textContent.trim()) {
        const p = document.createElement("p");
        p.textContent = descEl.textContent.trim();
        nodes.push(p);
      }
      const href = card.matches("a[href]") ? card.getAttribute("href") : card.querySelector("a[href]") ? card.querySelector("a[href]").getAttribute("href") : "";
      if (href) {
        const ctaEl = card.querySelector(".industry-link");
        const a = document.createElement("a");
        a.href = href;
        a.textContent = ctaEl && ctaEl.textContent.trim() || (titleEl ? titleEl.textContent.trim() : href);
        const p = document.createElement("p");
        p.append(a);
        nodes.push(p);
      }
      let textCell = "";
      if (nodes.length) {
        const frag = document.createDocumentFragment();
        frag.appendChild(document.createComment(" field:text "));
        nodes.forEach((n) => frag.appendChild(n));
        textCell = frag;
      }
      cells.push([imageCell, textCell]);
    });
    const name = isLight ? "cards-feature (light)" : "cards-feature";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-article.js
  var ORIGIN5 = "https://www.gspann.com";
  function resolveImageSrc5(src) {
    if (!src) return src;
    try {
      const url = new URL(src, ORIGIN5);
      if (url.pathname.startsWith("/_next/image")) {
        const inner = url.searchParams.get("url");
        if (inner) return new URL(inner, ORIGIN5).href;
      }
      return url.href;
    } catch (e) {
      return src;
    }
  }
  function imageSrcOf(img) {
    const src = img.getAttribute("src");
    if (src && !src.startsWith("data:")) return resolveImageSrc5(src);
    const srcset = img.getAttribute("srcset") || "";
    const first = srcset.split(",")[0].trim().split(/\s+/)[0];
    return first ? resolveImageSrc5(first) : "";
  }
  function parse6(element, { document }) {
    const cards = Array.from(element.querySelectorAll(".rc-slide article.resource-card, :scope > article.resource-card"));
    const seen = /* @__PURE__ */ new Set();
    const cells = [];
    cards.forEach((card) => {
      const linkEl = card.querySelector("a.resource-card-link, a[href]");
      const href = linkEl ? linkEl.getAttribute("href") : "";
      if (href) {
        if (seen.has(href)) return;
        seen.add(href);
      }
      let imageCell = "";
      const srcImg = card.querySelector(".resource-card-image img, img");
      const src = srcImg ? imageSrcOf(srcImg) : "";
      if (src) {
        const img = document.createElement("img");
        img.src = src;
        img.alt = srcImg.getAttribute("alt") || "";
        const frag = document.createDocumentFragment();
        frag.appendChild(document.createComment(" field:image "));
        frag.appendChild(img);
        imageCell = frag;
      }
      const nodes = [];
      const badge = card.querySelector(".resource-type-badge");
      if (badge && badge.textContent.trim()) {
        const p = document.createElement("p");
        p.textContent = badge.textContent.trim();
        nodes.push(p);
      }
      const titleEl = card.querySelector(".resource-card-title, h3, h2, h4");
      if (titleEl && titleEl.textContent.trim()) {
        const h = document.createElement("h3");
        h.textContent = titleEl.textContent.trim();
        nodes.push(h);
      }
      const excerpt = card.querySelector(".resource-card-excerpt");
      if (excerpt && excerpt.textContent.trim()) {
        const p = document.createElement("p");
        p.textContent = excerpt.textContent.trim();
        nodes.push(p);
      }
      if (href) {
        const more = card.querySelector(".resource-card-readmore");
        const a = document.createElement("a");
        a.href = href;
        a.textContent = more ? more.textContent.replace(/\s+/g, " ").trim() : "Read More";
        const p = document.createElement("p");
        p.append(a);
        nodes.push(p);
      }
      let textCell = "";
      if (nodes.length) {
        const frag = document.createDocumentFragment();
        frag.appendChild(document.createComment(" field:text "));
        nodes.forEach((n) => frag.appendChild(n));
        textCell = frag;
      }
      cells.push([imageCell, textCell]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-article", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cta-subscribe.js
  var CONTACT_URL = "https://www.gspann.com/contact-us";
  function hinted2(document, field, nodes) {
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    nodes.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function textEl(document, tag, text) {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
  }
  function parse7(element, { document }) {
    const cells = [];
    const ctaNodes = [];
    const ctaRoot = element.querySelector(".contact-text") || element;
    const h2 = ctaRoot.querySelector("h2");
    if (h2 && h2.textContent.trim()) ctaNodes.push(textEl(document, "h2", h2.textContent.replace(/\s+/g, " ").trim()));
    const subtitle = ctaRoot.querySelector(".section-subtitle, p");
    if (subtitle && subtitle.textContent.trim()) ctaNodes.push(textEl(document, "p", subtitle.textContent.trim()));
    const ctaBtn = ctaRoot.querySelector("a.btn[href], button.btn, a[href], button");
    if (ctaBtn && ctaBtn.textContent.trim()) {
      const a = document.createElement("a");
      a.href = ctaBtn.tagName === "A" && ctaBtn.getAttribute("href") || CONTACT_URL;
      a.textContent = ctaBtn.textContent.trim();
      const p = document.createElement("p");
      p.append(a);
      ctaNodes.push(p);
    }
    cells.push([ctaNodes.length ? hinted2(document, "content", ctaNodes) : ""]);
    const panel = element.querySelector(".newsletter-signup") || element;
    const subNodes = [];
    const subTitle = panel.querySelector(".newsletter-title, h3");
    if (subTitle && subTitle.textContent.trim()) subNodes.push(textEl(document, "h3", subTitle.textContent.trim()));
    const subDesc = panel.querySelector(".newsletter-description");
    if (subDesc && subDesc.textContent.trim()) subNodes.push(textEl(document, "p", subDesc.textContent.trim()));
    cells.push([subNodes.length ? hinted2(document, "subscribe", subNodes) : ""]);
    const input = panel.querySelector('input[type="email"], form input');
    const placeholder = input ? (input.getAttribute("placeholder") || "").trim() : "";
    cells.push([placeholder ? hinted2(document, "placeholder", [document.createTextNode(placeholder)]) : ""]);
    const submit = panel.querySelector('form button[type="submit"], form button');
    const label = submit ? submit.textContent.trim() : "";
    cells.push([label ? hinted2(document, "label", [document.createTextNode(label)]) : ""]);
    const note = panel.querySelector(".privacy-note");
    cells.push([note && note.textContent.trim() ? hinted2(document, "note", [textEl(document, "p", note.textContent.trim())]) : ""]);
    const form = panel.querySelector("form");
    const action = form ? (form.getAttribute("action") || "").trim() : "";
    if (action) {
      const a = document.createElement("a");
      a.href = action;
      a.textContent = action;
      cells.push([hinted2(document, "action", [a])]);
    } else {
      cells.push([""]);
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "cta-subscribe", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/gspann-cleanup.js
  var ORIGIN6 = "https://www.gspann.com";
  var CATALOG_RULES = ['[role="dialog"]'];
  function normalizeUrl(u) {
    try {
      const url = new URL(u);
      return `${url.origin}${url.pathname.replace(/\/+$/, "")}`;
    } catch (e) {
      return (u || "").replace(/[?#].*$/, "").replace(/\/+$/, "");
    }
  }
  function getPageUrl(document, payload) {
    if (payload && payload.url) return payload.url;
    if (payload && payload.params && payload.params.originalURL) return payload.params.originalURL;
    try {
      return document.location ? document.location.href : "";
    } catch (e) {
      return "";
    }
  }
  function findPageCleanup(template, pageUrl) {
    const pc = template && template.pageCleanup || {};
    const target = normalizeUrl(pageUrl);
    const key = Object.keys(pc).find((k) => normalizeUrl(k) === target);
    if (key) return pc[key];
    const keys = Object.keys(pc);
    if (!pageUrl || /^(about|file):/.test(pageUrl)) {
      if (keys.length === 1) return pc[keys[0]];
    }
    return null;
  }
  function unwrapNextImage(src) {
    if (!src) return src;
    try {
      const url = new URL(src, ORIGIN6);
      if (!url.pathname.startsWith("/_next/image")) return src;
      const inner = url.searchParams.get("url");
      if (!inner) return src;
      return new URL(inner, ORIGIN6).href;
    } catch (e) {
      return src;
    }
  }
  function stampFinalCounterValues(element) {
    const scripts = Array.from(element.ownerDocument.querySelectorAll("script")).map((s) => s.textContent || "").filter((t) => t.includes("value"));
    if (!scripts.length) return;
    const norm = (t) => t.replace(/\\"/g, '"');
    const texts = scripts.map(norm);
    element.querySelectorAll(".metric-item, .agentic-stat-card").forEach((item) => {
      const num = item.querySelector(".metric-value, .agentic-stat-number");
      const label = item.querySelector(".metric-label, .agentic-stat-label");
      if (!num || !label) return;
      const key = label.textContent.trim().slice(0, 60);
      if (!key) return;
      for (let i = 0; i < texts.length; i += 1) {
        const at = texts[i].indexOf(key);
        if (at >= 0) {
          const tail = texts[i].slice(at, at + 600);
          const m = tail.match(/"value"\s*:\s*"?([\d.]+)/);
          if (m) {
            num.setAttribute("data-final-value", m[1]);
            return;
          }
        }
      }
    });
  }
  function transform(hookName, element, payload) {
    const document = payload && payload.document || element.ownerDocument;
    const template = payload && payload.template || {};
    if (hookName === "beforeTransform") {
      try {
        stampFinalCounterValues(element);
      } catch (e) {
      }
      const pageUrl = getPageUrl(document, payload);
      const selectors = findPageCleanup(template, pageUrl);
      if (Array.isArray(selectors)) {
        selectors.forEach((sel) => {
          let matches;
          try {
            matches = element.querySelectorAll(sel);
          } catch (e) {
            return;
          }
          if (matches.length === 1) matches[0].remove();
        });
      }
      const main = element.querySelector("#main-content, main");
      CATALOG_RULES.forEach((rule) => {
        element.querySelectorAll(rule).forEach((el) => {
          if (main && (main === el || main.contains(el) || el.contains(main))) return;
          el.remove();
        });
      });
    }
    if (hookName === "afterTransform") {
      WebImporter.DOMUtils.remove(element, [
        "nav.navbar",
        'a[href="#main-content"]',
        // Visually hidden (clip: rect(0 0 0 0)) SEO "key takeaways" summary, not shown to visitors.
        "section.key-takeaways-section",
        "section.ai-summary-section",
        "footer.footer",
        "div.ch2",
        "#ch2-dialog",
        "div.mobile-menu-overlay",
        "div.mobile-menu-backdrop",
        "div.rc-nav-inline",
        "style",
        "script",
        "noscript",
        "link",
        "iframe"
      ]);
      element.querySelectorAll("img").forEach((img) => {
        const src = img.getAttribute("src");
        const unwrapped = unwrapNextImage(src);
        if (unwrapped && unwrapped !== src) img.setAttribute("src", unwrapped);
        if (img.hasAttribute("srcset")) {
          const srcset = img.getAttribute("srcset");
          if ((!src || src.startsWith("data:")) && srcset) {
            const first = srcset.split(",")[0].trim().split(/\s+/)[0];
            const u = unwrapNextImage(first);
            if (u) img.setAttribute("src", u);
          }
          img.removeAttribute("srcset");
        }
        img.removeAttribute("sizes");
      });
      element.querySelectorAll("picture source[srcset]").forEach((source) => {
        source.remove();
      });
    }
  }

  // tools/importer/transformers/gspann-sections.js
  var MARKER = "data-excat-section-id";
  function findSection(root, section) {
    const selectors = Array.isArray(section.selector) ? section.selector : [section.selector];
    for (let i = 0; i < selectors.length; i += 1) {
      const sel = selectors[i];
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
    const document = payload && payload.document || element.ownerDocument;
    const template = payload && payload.template || {};
    const sections = template.sections || [];
    if (sections.length < 2) return;
    if (hookName === "beforeTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        const el = findSection(element, section);
        if (!el || !el.parentNode) continue;
        if (i === 0 && !section.style) continue;
        const hr = document.createElement("hr");
        if (section.style) hr.setAttribute(MARKER, section.id);
        if (i === 0) hr.setAttribute("data-excat-first-section", "true");
        el.parentNode.insertBefore(hr, el);
      }
    }
    if (hookName === "afterTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        if (!section.style) continue;
        const marker = element.querySelector(`hr[${MARKER}="${section.id}"]`);
        if (!marker) continue;
        let next = marker.nextElementSibling;
        let last = marker;
        while (next && next.tagName !== "HR") {
          last = next;
          next = next.nextElementSibling;
        }
        const meta = WebImporter.Blocks.createBlock(document, {
          name: "Section Metadata",
          cells: { style: section.style }
        });
        if (next) {
          next.parentNode.insertBefore(meta, next);
        } else {
          last.parentNode.insertBefore(meta, last.nextSibling);
        }
        if (marker.hasAttribute("data-excat-first-section")) {
          marker.remove();
        } else {
          marker.removeAttribute(MARKER);
        }
      }
    }
  }

  // tools/importer/gspann-dam-images.json
  var gspann_dam_images_default = {
    folder: "/content/dam/eds-vishal/index/vishal/gspann-home",
    source: "https://cdn.sanity.io/images/l19qdyr5/production/",
    images: {
      "c27aa2700c14b5a2b306e0b3c9b5d4bbf6c62519-1920x1080.png": "hero-background.png",
      "6aa4e13dd9f12a4be72c9d3f3b3a0748eb71d67f-330x300.png": "speaker-praveen-chandra.png",
      "2fe45e58995d11c750ba9d6a9d7c74ee8c7277e2-2560x1533.png": "partner-aws.png",
      "9793cc4808deda6af453037e4711382aecd6aeb6-2560x546.png": "partner-microsoft.png",
      "80092e20711967c04aa8fbeca0a816048c12179b-2484x390.png": "partner-google-cloud.png",
      "25e3c06ee37a0e66bfa3fad5e42efddc8f69d2c6-1280x896.png": "partner-salesforce.png",
      "f5ec01a0c00fb9f5b6945d78f0c786f3db026af2-2560x675.png": "partner-adobe.png",
      "7402b851cd6394d4a8bcd9e9d4dfc67642393382-2168x498.png": "partner-algolia.png",
      "feeaa1e7d453e825c9a9246a9c2680597c015b34-2179x695.png": "partner-commercetools.png",
      "1492385a89b5118972710474b0370e64a4dfef55-2625x501.png": "partner-syndigo.png",
      "05f7dbd1b3906f41b9ce5efb97fdc6b4cae0297d-1001x194.png": "partner-cloudinary.png",
      "6341e44b26fe1f0d20b6b0607d4a56e202523dfe-1120x446.png": "partner-tricentis.png",
      "3864068d072222e6264f1b8b502bdf86571a1793-600x400.jpg": "industry-retail-ecommerce.jpg",
      "34f67dd5981685bb4e62c61fc139bbbea251b029-600x400.jpg": "industry-manufacturing.jpg",
      "bc9ba0de2e0a237db4d76b2f47609ff586859457-600x400.jpg": "industry-financial-services.jpg",
      "3f5a90652634509daaaac7fc482da294782894e7-600x400.jpg": "industry-distribution-logistics.jpg",
      "0d505eb921e09d1069f35f6b99a538904e5d63af-2100x900.png": "insight-agentic-ai-manufacturing-data.png",
      "0eb24196620901016bd967b369038b7da6cf048e-2100x900.jpg": "insight-ai-shelf-answer-engine.jpg",
      "fee89351ade982215dcdf427e81f9659b559682e-2100x900.jpg": "insight-ai-knows-your-brand.jpg",
      "4628a03bde112e166740cc068e860d299c97f306-2101x901.jpg": "insight-site-search-conversations.jpg",
      "3996887e784fb170c7411d5fd05cdaff29fda969-2100x900.png": "insight-voice-of-customer-analytics.png"
    }
  };

  // tools/importer/import-homepage.js
  function useDamImages(root) {
    root.querySelectorAll("img[src]").forEach((img) => {
      let file = "";
      try {
        const { href } = new URL(img.getAttribute("src"));
        if (href.startsWith(gspann_dam_images_default.source)) file = href.slice(gspann_dam_images_default.source.length).split("?")[0];
      } catch (e) {
        return;
      }
      const name = gspann_dam_images_default.images[file];
      if (name) img.setAttribute("src", `${gspann_dam_images_default.folder}/${name}`);
      else if (file) console.warn(`Image not in gspann-dam-images.json, kept on the source CDN: ${file}`);
    });
  }
  var PAGE_TEMPLATE = {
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
  var PATH_OVERRIDES = {
    "https://www.gspann.com": "/index/vishal/gspann-home"
  };
  var parsers = {
    "hero-prompt": parse,
    "columns-stats": parse2,
    "cards-logo": parse3,
    "cards-service": parse4,
    "cards-feature": parse5,
    "cards-article": parse6,
    "cta-subscribe": parse7
  };
  var sectionTransformers = [transform2];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, ...lateTransformers, ...correctionTransformers];
  var earlyTransformers = transformers.filter((fn) => !lateTransformers.includes(fn));
  var CATALOG = Boolean(PAGE_TEMPLATE.pageCleanup || PAGE_TEMPLATE.blocks.some((b) => b.pageInstances));
  function pageKey(u) {
    try {
      const { origin, pathname } = new URL(u);
      return `${origin}${pathname.replace(/\/$/, "")}`;
    } catch (e) {
      return u;
    }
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
      WebImporter.rules.createMetadata(main, document);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      useDamImages(main);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
        useDamImages(element);
      });
      const override = PATH_OVERRIDES[pageKey(params.originalURL)];
      const rawPath = override || new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_homepage_exports);
})();
