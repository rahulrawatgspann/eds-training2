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
  var __export = (target2, all) => {
    for (var name in all)
      __defProp(target2, name, { get: all[name], enumerable: true });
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

  // tools/importer/parsers/anchor-menu.js
  function parse(element, { document }) {
    const nodes = [];
    const title = element.querySelector(".secondary-nav-title, h1, h2, h3, h4, h5, h6");
    if (title && title.textContent.trim()) {
      const h2 = document.createElement("h2");
      h2.textContent = title.textContent.replace(/\s+/g, " ").trim();
      nodes.push(h2);
    }
    const links = [...element.querySelectorAll("ul.anchor-menu a[href], a.anchor-link[href]")].filter((a, i, arr) => arr.indexOf(a) === i);
    if (links.length) {
      const ul = document.createElement("ul");
      links.forEach((link) => {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = link.getAttribute("href");
        a.textContent = link.textContent.replace(/\s+/g, " ").trim();
        li.append(a);
        ul.append(li);
      });
      nodes.push(ul);
    }
    const cells = [];
    if (nodes.length) {
      const frag = document.createDocumentFragment();
      frag.appendChild(document.createComment(" field:text "));
      nodes.forEach((n) => frag.appendChild(n));
      cells.push([frag]);
    } else {
      cells.push([""]);
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "anchor-menu", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/hero-service.js
  function resolveImageSrc(src) {
    if (!src) return src;
    try {
      const u = new URL(src.replace(/&amp;/g, "&"), "https://www.gspann.com");
      if (/\/_next\/image$/.test(u.pathname) && u.searchParams.get("url")) {
        return new URL(u.searchParams.get("url"), "https://www.gspann.com").href;
      }
      return u.href;
    } catch (e) {
      return src;
    }
  }
  function largestFromSrcset(srcset) {
    if (!srcset) return null;
    let best = null;
    let bestW = -1;
    srcset.split(/,\s+(?=\S)/).forEach((entry) => {
      const [url, desc] = entry.trim().split(/\s+/);
      if (!url) return;
      const w = desc && /w$/.test(desc) ? parseInt(desc, 10) : 0;
      if (w > bestW) {
        bestW = w;
        best = url;
      }
    });
    return best;
  }
  function minWidth(source) {
    const m = (source.getAttribute("media") || "").match(/min-width:\s*(\d+)/);
    return m ? parseInt(m[1], 10) : 0;
  }
  function pickHeroImage(element, document) {
    const picture = element.querySelector(".service-hero-background picture") || element.querySelector("picture");
    const fallback = element.querySelector(".service-hero-background img") || element.querySelector("img");
    let src = null;
    if (picture) {
      const sources = [...picture.querySelectorAll("source")].filter((s) => s.getAttribute("srcset") || s.getAttribute("src")).sort((a, b) => minWidth(b) - minWidth(a));
      if (sources.length) {
        const s = sources[0];
        src = s.getAttribute("src") || largestFromSrcset(s.getAttribute("srcset"));
      }
    }
    if (!src && fallback) {
      src = largestFromSrcset(fallback.getAttribute("srcset")) || fallback.getAttribute("src");
    }
    if (!src) return null;
    const img = document.createElement("img");
    img.src = resolveImageSrc(src);
    img.alt = fallback && fallback.getAttribute("alt") || "";
    return img;
  }
  function parse2(element, { document }) {
    const cells = [];
    const img = pickHeroImage(element, document);
    if (img) {
      const frag = document.createDocumentFragment();
      frag.appendChild(document.createComment(" field:image "));
      frag.appendChild(img);
      cells.push([frag]);
    } else {
      cells.push([""]);
    }
    const content = element.querySelector(".service-hero-content") || element;
    const nodes = [];
    const h1 = content.querySelector("h1") || content.querySelector("h2");
    if (h1 && h1.textContent.trim()) {
      const h = document.createElement("h1");
      h.textContent = h1.textContent.replace(/\s+/g, " ").trim();
      nodes.push(h);
    }
    content.querySelectorAll("p").forEach((p) => {
      const t = p.textContent.replace(/\s+/g, " ").trim();
      if (!t || p.querySelector("a")) return;
      const np = document.createElement("p");
      np.textContent = t;
      nodes.push(np);
    });
    const ctas = content.querySelector(".service-hero-ctas");
    const links = ctas ? [...ctas.querySelectorAll("a[href]")] : [...content.querySelectorAll("a.btn[href]")];
    links.forEach((link) => {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = link.getAttribute("href");
      a.textContent = link.textContent.replace(/\s+/g, " ").trim();
      p.append(a);
      nodes.push(p);
    });
    if (nodes.length) {
      const frag = document.createDocumentFragment();
      frag.appendChild(document.createComment(" field:text "));
      nodes.forEach((n) => frag.appendChild(n));
      cells.push([frag]);
    } else {
      cells.push([""]);
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-service", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-text.js
  function resolveImageSrc2(src) {
    if (!src) return src;
    try {
      const u = new URL(src.replace(/&amp;/g, "&"), "https://www.gspann.com");
      if (/\/_next\/image$/.test(u.pathname) && u.searchParams.get("url")) {
        return new URL(u.searchParams.get("url"), "https://www.gspann.com").href;
      }
      return u.href;
    } catch (e) {
      return src;
    }
  }
  function withHint(document, name, nodes) {
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${name} `));
    (Array.isArray(nodes) ? nodes : [nodes]).forEach((n) => n && frag.appendChild(n));
    return frag;
  }
  function getVariant(element) {
    if (element.matches(".agentic-ai-grid") || element.closest(".agentic-ai-section")) return "accent-border";
    if (element.matches(".offerings-grid")) return "accent-border";
    if (element.matches(".industries-grid") || element.closest(".industries-section")) return "locations";
    if (element.matches(".headquarters-grid") || element.closest(".headquarters-section")) return "headquarters";
    if (element.matches(".offices-grid") || element.closest(".regional-offices-section, .delivery-centers-section")) return "offices";
    return null;
  }
  function linkLabel(a) {
    const clone = a.cloneNode(true);
    clone.querySelectorAll(".arrow").forEach((el) => el.remove());
    return clone.textContent.replace(/\s+/g, " ").replace(/[\s→]+$/, "").trim();
  }
  function locationText(document, card) {
    const nodes = [];
    if (card.matches(".headquarters-card") && card.querySelector(".hq-icon svg")) {
      const ip = document.createElement("p");
      ip.textContent = ":building:";
      nodes.push(ip);
    }
    const heading = card.querySelector("h1, h2, h3, h4, h5, h6");
    if (heading && heading.textContent.trim()) {
      const h = document.createElement(heading.tagName.toLowerCase());
      h.textContent = heading.textContent.trim();
      nodes.push(h);
    }
    card.querySelectorAll("p").forEach((p) => {
      if (!p.textContent.trim()) return;
      const np = document.createElement("p");
      np.textContent = p.textContent.replace(/\s+/g, " ").trim();
      nodes.push(np);
    });
    card.querySelectorAll("a[href]").forEach((src) => {
      const label = linkLabel(src);
      if (!label) return;
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = src.getAttribute("href");
      a.textContent = label;
      p.append(a);
      nodes.push(p);
    });
    return nodes;
  }
  function parse3(element, { document }) {
    const cells = [];
    let cards = [...element.querySelectorAll(
      ":scope > .agentic-ai-card, :scope > .industry-card, :scope > .offering-card, :scope > .headquarters-card, :scope > .office-card, :scope > .contact-option-card"
    )];
    if (!cards.length) cards = [...element.children];
    cards.forEach((card) => {
      let imageCell = "";
      const srcImg = card.querySelector("img");
      if (srcImg && srcImg.getAttribute("src")) {
        const img = document.createElement("img");
        img.src = resolveImageSrc2(srcImg.getAttribute("src"));
        img.alt = srcImg.getAttribute("alt") || "";
        imageCell = withHint(document, "image", img);
      }
      if (card.matches(".headquarters-card, .office-card")) {
        const locNodes = locationText(document, card);
        if (locNodes.length) cells.push([imageCell, withHint(document, "text", locNodes)]);
        return;
      }
      const textNodes = [];
      const heading = card.querySelector("h1, h2, h3, h4, h5, h6");
      if (!imageCell && card.matches(".offering-card") && card.querySelector(".offering-icon svg") && heading) {
        const slug = heading.textContent.trim().toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50);
        if (slug) {
          const ip = document.createElement("p");
          ip.textContent = `:offering-${slug}:`;
          textNodes.push(ip);
        }
      }
      if (heading && heading.textContent.trim()) {
        const h = document.createElement(heading.tagName.toLowerCase());
        h.textContent = heading.textContent.trim();
        textNodes.push(h);
      }
      card.querySelectorAll("p").forEach((p) => {
        if (!p.textContent.trim()) return;
        const np = document.createElement("p");
        np.textContent = p.textContent.trim();
        textNodes.push(np);
      });
      card.querySelectorAll("ul, ol").forEach((list) => textNodes.push(list.cloneNode(true)));
      const href = card.tagName === "A" ? card.getAttribute("href") : card.querySelector("a[href]") && card.querySelector("a[href]").getAttribute("href");
      if (href) {
        const labelEl = card.querySelector(".industry-link") || card.querySelector("a[href]");
        const label = labelEl && labelEl.textContent.trim() || (heading ? heading.textContent.trim() : href);
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.href = href;
        a.textContent = label;
        p.append(a);
        textNodes.push(p);
      }
      if (!imageCell && !textNodes.length) return;
      cells.push([imageCell, textNodes.length ? withHint(document, "text", textNodes) : ""]);
    });
    const variant = getVariant(element);
    const name = variant ? `cards-text (${variant})` : "cards-text";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/newsletter-signup.js
  function textCell(document, name, value) {
    if (!value) return "";
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${name} `));
    frag.appendChild(document.createTextNode(value));
    return frag;
  }
  function parse4(element, { document }) {
    const form = element.querySelector("form") || element;
    const input = form.querySelector('input[type="email"]') || form.querySelector('input:not([type="hidden"])');
    const button = form.querySelector('button[type="submit"]') || form.querySelector('button, input[type="submit"]');
    const placeholder = input ? (input.getAttribute("placeholder") || "").trim() : "";
    const buttonLabel = button ? button.textContent.replace(/\s+/g, " ").trim() || (button.getAttribute("value") || "").trim() : "";
    let action = form.getAttribute && form.getAttribute("action") || "";
    if (action && !/^https?:\/\//i.test(action) && !action.startsWith("/")) action = "";
    const cells = [
      [textCell(document, "placeholder", placeholder)],
      [textCell(document, "buttonLabel", buttonLabel)],
      [textCell(document, "action", action)]
    ];
    const block = WebImporter.Blocks.createBlock(document, { name: "newsletter-signup", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-stats.js
  function withHint2(document, name, nodes) {
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${name} `));
    (Array.isArray(nodes) ? nodes : [nodes]).forEach((n) => n && frag.appendChild(n));
    return frag;
  }
  function isDark(element) {
    if (element.matches(".impact-metrics-grid")) return false;
    return !!(element.matches(".metrics-grid, .agentic-stats-grid") || element.closest("#impact, .impact-section, .agentic-ai-section"));
  }
  var flightText = null;
  function getFlightText(document) {
    if (flightText === null) {
      flightText = [...document.querySelectorAll("script")].map((s) => s.textContent || "").filter((t) => t.includes("__next_f") || t.includes('"value')).join("\n");
    }
    return flightText;
  }
  function lookupAnimatedValue(document, label) {
    if (!label) return null;
    const text = getFlightText(document);
    if (!text) return null;
    const key = label.slice(0, 40).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`${key}[^{}]*?value\\\\*"\\s*:\\s*([0-9][0-9.,]*)`);
    const m = text.match(re);
    return m ? m[1] : null;
  }
  function parse5(element, { document }) {
    const cells = [];
    flightText = null;
    const root = element.matches(".stats-grid") ? element : element.querySelector(".stats-grid") || element;
    const items = [...root.querySelectorAll(":scope > .metric-item, :scope > .agentic-stat-card, :scope > .impact-metric-item, :scope > .stat-item")];
    const units = items.length ? items : [...root.children];
    units.forEach((item) => {
      const valueEl = item.querySelector(".metric-value-wrapper, .agentic-stat-value, .impact-metric-value, .stat-value");
      const label = item.querySelector(".metric-label, .agentic-stat-label, .impact-label, .stat-label");
      let value = "";
      if (valueEl && valueEl.matches(".stat-value")) {
        const sufEl = valueEl.querySelector(".stat-suffix");
        const suffix = sufEl ? sufEl.textContent.trim() : "";
        let num = valueEl.getAttribute("data-value") || "";
        if (!num) {
          const clone = valueEl.cloneNode(true);
          clone.querySelectorAll(".stat-suffix").forEach((s) => s.remove());
          num = clone.textContent.trim();
          if (/^0*$/.test(num)) {
            num = valueEl.getAttribute("data-target") || lookupAnimatedValue(document, label ? label.textContent.trim() : "") || num;
          }
        }
        value = `${num}${suffix}`;
      } else if (valueEl) {
        const numEl = valueEl.querySelector(".metric-value, .agentic-stat-number, .impact-number");
        const sufEl = valueEl.querySelector(".metric-suffix, .agentic-stat-suffix, .impact-suffix");
        let num = numEl ? numEl.textContent.trim() : "";
        if (numEl && numEl.getAttribute("data-value")) {
          num = numEl.getAttribute("data-value");
        } else if (numEl && /^0*$/.test(num)) {
          num = numEl.getAttribute("data-target") || lookupAnimatedValue(document, label ? label.textContent.trim() : "") || num;
        }
        value = numEl ? `${num}${sufEl ? sufEl.textContent.trim() : ""}` : valueEl.textContent.trim();
      }
      const textNodes = [];
      if (label && label.textContent.trim()) {
        const p = document.createElement("p");
        p.textContent = label.textContent.trim();
        textNodes.push(p);
      }
      item.querySelectorAll("a[href]").forEach((link) => {
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.href = link.getAttribute("href");
        a.textContent = link.textContent.trim();
        p.append(a);
        textNodes.push(p);
      });
      if (!value && !textNodes.length) return;
      cells.push([
        value ? withHint2(document, "value", document.createTextNode(value)) : "",
        textNodes.length ? withHint2(document, "text", textNodes) : ""
      ]);
    });
    const name = isDark(element) ? "cards-stats (dark)" : "cards-stats";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-segment.js
  function clean(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function parse6(element, { document }) {
    const cells = [];
    let cards = [...element.querySelectorAll(":scope > .sub-industry-card")];
    if (!cards.length) cards = [...element.children];
    cards.forEach((card) => {
      const nodes = [];
      const title = card.querySelector(".sub-industry-card-title, h2, h3");
      if (title && clean(title.textContent)) {
        const h3 = document.createElement("h3");
        h3.textContent = clean(title.textContent);
        nodes.push(h3);
      }
      const desc = card.querySelector(".sub-industry-card-description");
      if (desc && clean(desc.textContent)) {
        const p = document.createElement("p");
        p.textContent = clean(desc.textContent);
        nodes.push(p);
      }
      card.querySelectorAll(".sub-industry-challenges, .sub-industry-solutions-list").forEach((group) => {
        const label = group.querySelector("h4, h5, h6");
        if (label && clean(label.textContent)) {
          const h4 = document.createElement("h4");
          h4.textContent = clean(label.textContent);
          nodes.push(h4);
        }
        const items = group.querySelector("ul, ol") ? [...group.querySelectorAll("li")] : [...group.querySelectorAll(".solution-tag")];
        const ul = document.createElement("ul");
        items.forEach((item) => {
          if (!clean(item.textContent)) return;
          const li = document.createElement("li");
          li.textContent = clean(item.textContent);
          ul.append(li);
        });
        if (ul.children.length) nodes.push(ul);
      });
      if (!nodes.length) return;
      const frag = document.createDocumentFragment();
      frag.appendChild(document.createComment(" field:text "));
      nodes.forEach((n) => frag.appendChild(n));
      cells.push([frag]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-segment", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/callout.js
  function parse7(element, { document }) {
    const cells = [];
    const root = element.querySelector(".connect-cta-content") || element;
    const link = root.querySelector("a[href]");
    const textNodes = [];
    [...root.querySelectorAll("h1, h2, h3, h4, h5, h6, p")].forEach((el) => {
      if (link && el.contains(link)) return;
      const txt = el.textContent.replace(/\s+/g, " ").trim();
      if (!txt) return;
      const n = document.createElement(el.tagName.toLowerCase());
      n.textContent = txt;
      textNodes.push(n);
    });
    if (textNodes.length) {
      const frag = document.createDocumentFragment();
      frag.appendChild(document.createComment(" field:text "));
      textNodes.forEach((n) => frag.appendChild(n));
      cells.push([frag]);
    } else {
      cells.push([""]);
    }
    if (link) {
      const frag = document.createDocumentFragment();
      frag.appendChild(document.createComment(" field:link "));
      const a = document.createElement("a");
      a.href = link.getAttribute("href");
      a.textContent = link.textContent.replace(/\s+/g, " ").trim();
      frag.appendChild(a);
      cells.push([frag]);
    } else {
      cells.push([""]);
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "callout", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-related.js
  function resolveImageSrc3(src) {
    if (!src) return src;
    try {
      const u = new URL(src.replace(/&amp;/g, "&"), "https://www.gspann.com");
      if (/\/_next\/image$/.test(u.pathname) && u.searchParams.get("url")) {
        return new URL(u.searchParams.get("url"), "https://www.gspann.com").href;
      }
      return u.href;
    } catch (e) {
      return src;
    }
  }
  function withHint3(document, name, nodes) {
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${name} `));
    (Array.isArray(nodes) ? nodes : [nodes]).forEach((n) => n && frag.appendChild(n));
    return frag;
  }
  function para(document, text) {
    const p = document.createElement("p");
    p.textContent = text;
    return p;
  }
  function parse8(element, { document }) {
    const cells = [];
    const root = element.closest && element.closest("#insights > .container") || element;
    const header = root.querySelector(".section-header") || root.querySelector(".rc-header-text");
    const introNodes = [];
    if (header) {
      const tag = header.querySelector(".section-tag");
      if (tag && tag.textContent.trim()) introNodes.push(para(document, tag.textContent.trim()));
      const heading = header.querySelector("h1, h2, h3");
      if (heading) {
        const h2 = document.createElement("h2");
        h2.textContent = heading.textContent.replace(/\s+/g, " ").trim();
        introNodes.push(h2);
      }
      header.querySelectorAll("p").forEach((p) => {
        if (p.textContent.trim()) introNodes.push(para(document, p.textContent.trim()));
      });
    }
    cells.push([introNodes.length ? withHint3(document, "text", introNodes) : ""]);
    root.querySelectorAll(".resource-card").forEach((card) => {
      let imageCell = "";
      const srcImg = card.querySelector(".resource-card-image img, img");
      if (srcImg && srcImg.getAttribute("src")) {
        const img = document.createElement("img");
        img.src = resolveImageSrc3(srcImg.getAttribute("src"));
        img.alt = srcImg.getAttribute("alt") || "";
        imageCell = withHint3(document, "image", img);
      }
      const textNodes = [];
      const badge = card.querySelector(".resource-type-badge");
      if (badge && badge.textContent.trim()) textNodes.push(para(document, badge.textContent.trim()));
      const title = card.querySelector("h1, h2, h3, h4, .resource-card-title");
      if (title && title.textContent.trim()) {
        const h3 = document.createElement("h3");
        h3.textContent = title.textContent.trim();
        textNodes.push(h3);
      }
      const excerpt = card.querySelector(".resource-card-excerpt");
      if (excerpt && excerpt.textContent.trim()) textNodes.push(para(document, excerpt.textContent.trim()));
      const link = card.querySelector("a[href]") || card.closest("a[href]");
      if (link) {
        const more = card.querySelector(".resource-card-readmore");
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.href = link.getAttribute("href");
        a.textContent = more ? more.textContent.replace(/\s+/g, " ").trim() : "Read More";
        p.append(a);
        textNodes.push(p);
      }
      if (!imageCell && !textNodes.length) return;
      cells.push([imageCell, textNodes.length ? withHint3(document, "text", textNodes) : ""]);
    });
    const purple = !!(root.closest && root.closest("#insights, .resource-carousel-section")) || !!root.querySelector(".resource-carousel-inline, .rc-track");
    const name = purple ? "carousel-related (purple-shadow)" : "carousel-related";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    if (root !== element && root.contains(element)) {
      [...root.children].forEach((child) => {
        if (child !== element) child.remove();
      });
    }
    element.replaceWith(block);
  }

  // tools/importer/transformers/gspann-cleanup.js
  var SITE_ORIGIN = "https://www.gspann.com";
  var CATALOG_CLEANUP_RULES = ['[role="dialog"]'];
  var CATALOG_LISTED_PAGES = ["https://www.gspann.com"];
  function normalizeUrl(url) {
    if (!url) return "";
    try {
      const u = new URL(url, SITE_ORIGIN);
      let path = u.pathname.replace(/\/+$/, "");
      if (path === "/index" || path === "/index.html") path = "";
      return `${u.origin}${path}`.toLowerCase();
    } catch (e) {
      return String(url).split(/[?#]/)[0].replace(/\/+$/, "").toLowerCase();
    }
  }
  function getPageUrl(payload) {
    const params = payload && payload.params || {};
    return params.originalURL || payload && payload.url || "";
  }
  function getPageCleanup(template, pageUrl) {
    const map = template && template.pageCleanup || {};
    const keys = Object.keys(map);
    if (!keys.length) return [];
    if (!pageUrl) {
      return keys.length === 1 ? map[keys[0]] : [];
    }
    const target2 = normalizeUrl(pageUrl);
    const key = keys.find((k) => normalizeUrl(k) === target2);
    return key ? map[key] : [];
  }
  function isListedCatalogPage(pageUrl) {
    if (!pageUrl) return true;
    const target2 = normalizeUrl(pageUrl);
    return CATALOG_LISTED_PAGES.some((p) => normalizeUrl(p) === target2);
  }
  function decodeNextImageUrl(value) {
    if (!value) return null;
    const first = value.trim().split(",")[0].trim().split(/\s+/)[0];
    if (!first || !/(^|\/)_next\/image\?/.test(first)) return null;
    try {
      const u = new URL(first.replace(/&amp;/g, "&"), SITE_ORIGIN);
      const inner = u.searchParams.get("url");
      if (!inner) return null;
      return new URL(inner, SITE_ORIGIN).href;
    } catch (e) {
      return null;
    }
  }
  function fixNextImages(element) {
    element.querySelectorAll("img").forEach((img) => {
      const decoded = decodeNextImageUrl(img.getAttribute("src")) || decodeNextImageUrl(img.getAttribute("srcset"));
      if (!decoded) return;
      img.setAttribute("src", decoded);
      ["srcset", "sizes", "data-nimg", "style", "loading", "decoding", "fetchpriority"].forEach((a) => img.removeAttribute(a));
    });
    element.querySelectorAll("picture source[srcset]").forEach((source) => {
      const decoded = decodeNextImageUrl(source.getAttribute("srcset"));
      if (decoded) source.setAttribute("srcset", decoded);
    });
  }
  function transform(hookName, element, payload) {
    const document = payload && payload.document || element.ownerDocument;
    const template = payload && payload.template;
    const pageUrl = getPageUrl(payload);
    if (hookName === "beforeTransform") {
      getPageCleanup(template, pageUrl).forEach((selector) => {
        let matches;
        try {
          matches = document.querySelectorAll(selector);
        } catch (e) {
          return;
        }
        if (matches.length === 1) matches[0].remove();
      });
      if (!isListedCatalogPage(pageUrl)) {
        CATALOG_CLEANUP_RULES.forEach((selector) => {
          let matches;
          try {
            matches = document.querySelectorAll(selector);
          } catch (e) {
            return;
          }
          matches.forEach((el) => {
            if (!el.closest("main")) el.remove();
          });
        });
      }
      const flight = [...document.querySelectorAll("script")].map((s) => s.textContent || "").filter((t) => t.includes('"value')).join("\n");
      if (flight) {
        document.querySelectorAll(".metric-value, .agentic-stat-number, .impact-number, .stat-value").forEach((numEl) => {
          if (numEl.hasAttribute("data-value")) return;
          const item = numEl.closest(".metric-item, .agentic-stat-card, .impact-metric-item, .stat-item");
          const labelEl = item && item.querySelector(".metric-label, .agentic-stat-label, .impact-label, .stat-label");
          const label = labelEl ? labelEl.textContent.trim() : "";
          if (!label) return;
          const key = label.slice(0, 40).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
          const m = flight.match(new RegExp(`${key}[^{}]*?value\\\\*"\\s*:\\s*([0-9][0-9.,]*)`));
          if (m) numEl.setAttribute("data-value", m[1]);
        });
      }
    }
    if (hookName === "afterTransform") {
      WebImporter.DOMUtils.remove(element, [
        "body > nav.navbar",
        "nav.navbar",
        "body > footer.footer",
        "footer.footer",
        "div.ch2",
        '[class^="ch2-"]',
        "#ch2-dialog",
        "div.mobile-menu-overlay",
        "div.mobile-menu-backdrop",
        "div.mobile-nav-actions",
        "a.skip-to-main",
        // visually hidden (1px clipped) SEO / AI-summary text, not visible page content
        "section.key-takeaways-section",
        "section.ai-summary-section",
        // policy hero description / effective date: present in markup but display:none on the source
        "p.policy-hero-description",
        "p.policy-effective-date",
        "script",
        "style",
        "noscript",
        "link",
        // tracker iframes only (keep authorable embeds such as videos)
        'iframe[src*="googletagmanager"]',
        'iframe[src*="doubleclick"]',
        'iframe[src*="facebook.com/tr"]',
        'iframe[src*="linkedin"]',
        'iframe[src*="bat.bing"]',
        'iframe[src*="hotjar"]',
        'iframe[src*="consentmanager"]',
        'iframe[style*="display: none"]',
        'iframe[style*="display:none"]',
        'iframe[width="0"]',
        'iframe[height="0"]'
      ]);
      element.querySelectorAll(".about-cta-actions button").forEach((btn) => {
        const a = element.ownerDocument.createElement("a");
        a.href = "https://www.gspann.com/contact";
        a.textContent = btn.textContent.trim();
        btn.replaceWith(a);
      });
      element.querySelectorAll(".about-cta-actions").forEach((wrap) => {
        [...wrap.querySelectorAll("a")].forEach((a) => {
          const p = element.ownerDocument.createElement("p");
          a.removeAttribute("class");
          if (a.previousElementSibling === null && wrap.firstElementChild === a) {
            const strong = element.ownerDocument.createElement("strong");
            strong.append(a.cloneNode(true));
            p.append(strong);
          } else {
            const em = element.ownerDocument.createElement("em");
            em.append(a.cloneNode(true));
            p.append(em);
          }
          wrap.parentNode.insertBefore(p, wrap);
        });
        wrap.remove();
      });
      element.querySelectorAll("span.cta-highlight").forEach((span) => {
        const strong = element.ownerDocument.createElement("strong");
        strong.textContent = span.textContent;
        span.replaceWith(strong);
      });
      fixNextImages(element);
      element.querySelectorAll("[data-nosnippet], [data-region], [data-precedence]").forEach((el) => {
        ["data-nosnippet", "data-region", "data-precedence"].forEach((a) => el.removeAttribute(a));
      });
    }
  }

  // tools/importer/transformers/gspann-dam-assets.js
  var DAM_ROOT = "/content/dam/eds-training-2/sai-alakunta-training";
  var IMAGE_EXT = ["jpg", "jpeg", "png", "gif", "webp", "svg", "avif"];
  var VIDEO_EXT = ["mp4", "webm", "mov", "m4v"];
  var DOC_EXT = ["pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "csv", "txt", "zip"];
  function folderFor(ext, fallback) {
    if (IMAGE_EXT.includes(ext)) return "images";
    if (VIDEO_EXT.includes(ext)) return "videos";
    if (DOC_EXT.includes(ext)) return "documents";
    return fallback;
  }
  function target(src, fallbackFolder) {
    let u;
    try {
      u = new URL(src, "https://www.gspann.com/");
    } catch (e) {
      return null;
    }
    if (!/^https?:$/.test(u.protocol)) return null;
    if (u.pathname.startsWith(DAM_ROOT)) return null;
    if (/\/_next\/image$/.test(u.pathname) && u.searchParams.get("url")) {
      try {
        u = new URL(u.searchParams.get("url"), "https://www.gspann.com/");
      } catch (e) {
        return null;
      }
    }
    const raw = decodeURIComponent(u.pathname.split("/").pop() || "");
    const name = raw.toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
    const m = name.match(/\.([a-z0-9]+)$/);
    if (!m) return null;
    const folder = folderFor(m[1], fallbackFolder);
    if (!folder) return null;
    u.hash = "";
    return { from: u.href, to: `${DAM_ROOT}/${folder}/${name}` };
  }
  function transform2(hookName, element, payload) {
    if (hookName === "beforeTransform" || hookName === "afterTransform") return;
    if (hookName !== "afterRules") return;
    const params = payload && payload.params || {};
    params.damAssets = params.damAssets || [];
    const record = (t) => {
      if (!params.damAssets.some((a) => a.to === t.to)) params.damAssets.push(t);
    };
    element.querySelectorAll("img[src]").forEach((img) => {
      const t = target(img.getAttribute("src"), "images");
      if (!t) return;
      img.setAttribute("src", t.to);
      img.removeAttribute("srcset");
      record(t);
    });
    element.querySelectorAll("picture source[srcset]").forEach((s) => s.remove());
    element.querySelectorAll("video[src], video source[src]").forEach((v) => {
      const t = target(v.getAttribute("src"), "videos");
      if (!t) return;
      v.setAttribute("src", t.to);
      record(t);
    });
    element.querySelectorAll("a[href]").forEach((a) => {
      const t = target(a.getAttribute("href"), null);
      if (!t) return;
      a.setAttribute("href", t.to);
      record(t);
    });
  }

  // tools/importer/transformers/gspann-links.js
  var SITE_HOSTS = ["www.gspann.com", "gspann.com"];
  var LIVE_ORIGIN = "https://www.gspann.com";
  var CONTENT_ROOT = "/content/eds-training-2/sai-alakunta-training";
  var MIGRATED = /* @__PURE__ */ new Set([
    "/",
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
  var MIGRATED_PREFIX = "/sai-alakunta-training";
  function rewrite(href) {
    if (!href || href.startsWith("#") || /^(mailto|tel|javascript|data):/i.test(href)) return null;
    if (href.startsWith(CONTENT_ROOT) || href.startsWith("/content/dam/")) return null;
    let u;
    try {
      u = new URL(href, `${LIVE_ORIGIN}/`);
    } catch (e) {
      return null;
    }
    if (!SITE_HOSTS.includes(u.hostname)) return null;
    let path = u.pathname.replace(/\/$/, "").replace(/\.html?$/, "") || "/";
    if (path === MIGRATED_PREFIX || path.startsWith(`${MIGRATED_PREFIX}/`)) {
      path = path.slice(MIGRATED_PREFIX.length) || "/";
    }
    if (MIGRATED.has(path)) {
      const target2 = path === "/" ? `${CONTENT_ROOT}/index` : `${CONTENT_ROOT}${path}`;
      return `${target2}${u.search}${u.hash}`;
    }
    return `${LIVE_ORIGIN}${u.pathname}${u.search}${u.hash}`;
  }
  function transform3(hookName, element, payload) {
    if (hookName !== "afterTransform") return;
    element.querySelectorAll("a[href]").forEach((a) => {
      const next = rewrite(a.getAttribute("href"));
      if (next) a.setAttribute("href", next);
    });
  }

  // tools/importer/transformers/gspann-sections.js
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
  function transform4(hookName, element, payload) {
    const template = payload && payload.template;
    const sections = template && template.sections || [];
    if (sections.length < 2) return;
    const document = payload && payload.document || element.ownerDocument;
    if (hookName === "beforeTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        const el = findSectionElement(element, section);
        if (!el || !el.parentNode) continue;
        const hasMeta = Boolean(section.style || section.anchor);
        if (i === 0 && !hasMeta) continue;
        const hr = document.createElement("hr");
        if (hasMeta) hr.setAttribute(MARKER, section.id);
        el.parentNode.insertBefore(hr, el);
      }
    }
    if (hookName === "afterTransform") {
      const firstId = sections[0] && sections[0].id;
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        if (!section.style && !section.anchor) continue;
        const marker = element.querySelector(`hr[${MARKER}="${section.id}"]`);
        if (!marker) continue;
        let last = marker;
        let node = marker.nextElementSibling;
        while (node && node.tagName !== "HR") {
          last = node;
          node = node.nextElementSibling;
        }
        const meta = WebImporter.Blocks.createBlock(document, {
          name: "Section Metadata",
          cells: __spreadValues(__spreadValues({}, section.style ? { style: section.style } : {}), section.anchor ? { anchor: section.anchor } : {})
        });
        last.parentNode.insertBefore(meta, last.nextSibling);
        if (i === 0 && section.id === firstId) {
          marker.remove();
        } else {
          marker.removeAttribute(MARKER);
        }
      }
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
    "description": "Service, solution and industry landing page opening with a text-on-photo hero, followed by columns and card grid sections",
    "blocks": [
      {
        "name": "anchor-menu",
        "instances": [
          "#main-content > nav.secondary-nav"
        ]
      },
      {
        "name": "hero-service",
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
        "name": "cards-text",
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
        "name": "cards-segment",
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
        "name": "carousel-related",
        "instances": [
          "#main-content > section.resource-carousel-section > div"
        ],
        "pageInstances": {
          "https://www.gspann.com/industries/distribution-logistics": [
            "#main-content > section.resource-carousel-section > div"
          ],
          "https://www.gspann.com/industries/financial-services": [
            "#main-content > section.resource-carousel-section > div"
          ],
          "https://www.gspann.com/industries/manufacturing": [
            "#main-content > section.resource-carousel-section > div"
          ],
          "https://www.gspann.com/industries/retail-ecommerce": [
            "#main-content > section.resource-carousel-section > div"
          ]
        }
      }
    ],
    "sections": [
      {
        "id": "anchor-nav",
        "name": "In-page menu",
        "selector": [
          "#main-content > nav.secondary-nav"
        ],
        "style": null,
        "blocks": [
          "anchor-menu"
        ],
        "defaultContent": []
      },
      {
        "id": "hero",
        "name": "Hero",
        "selector": [
          "#main-content > section.service-hero"
        ],
        "style": null,
        "blocks": [
          "hero-service"
        ],
        "defaultContent": []
      },
      {
        "id": "solutions",
        "name": "Solutions",
        "selector": [
          "#solutions"
        ],
        "style": null,
        "anchor": "solutions",
        "blocks": [
          "cards-text"
        ],
        "defaultContent": [
          "#solutions div.section-header > span",
          "#solutions div.section-header > h2",
          "#solutions div.section-header > p"
        ]
      },
      {
        "id": "approach",
        "name": "Get started CTA",
        "selector": [
          "#approach"
        ],
        "style": "cta-gradient",
        "blocks": [
          "newsletter-signup"
        ],
        "defaultContent": [
          "#approach div.cta-banner-content > h2",
          "#approach div.cta-banner-content > p"
        ]
      },
      {
        "id": "impact",
        "name": "Impact",
        "selector": [
          "#impact"
        ],
        "style": "light-grey",
        "anchor": "impact",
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
        "id": "expertise",
        "name": "Specializations",
        "selector": [
          "#expertise"
        ],
        "style": "light-blue",
        "anchor": "expertise",
        "blocks": [
          "cards-segment"
        ],
        "defaultContent": [
          "#expertise div.section-header > span",
          "#expertise div.section-header > h2",
          "#expertise div.section-header > p"
        ]
      },
      {
        "id": "connect",
        "name": "Leadership CTA",
        "selector": [
          "#connect"
        ],
        "style": null,
        "anchor": "connect",
        "blocks": [
          "callout"
        ],
        "defaultContent": [
          "#connect div.section-header > span",
          "#connect div.section-header > h2"
        ]
      },
      {
        "id": "resources",
        "name": "Publications and resources",
        "selector": [
          "#main-content > section.resource-carousel-section"
        ],
        "style": "light-grey",
        "blocks": [
          "carousel-related"
        ],
        "defaultContent": []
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
  var PATH_PREFIX = "/sai-alakunta-training";
  var CONTENT_SITE_ROOT = "/content/eds-training-2";
  var parsers = {
    "anchor-menu": parse,
    "hero-service": parse2,
    "cards-text": parse3,
    "newsletter-signup": parse4,
    "cards-stats": parse5,
    "cards-segment": parse6,
    "callout": parse7,
    "carousel-related": parse8
  };
  var sectionTransformers = [transform4];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform, transform3, ...lateTransformers, ...correctionTransformers];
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
      const target2 = (section.selector || []).map((s) => {
        try {
          return document.querySelector(s);
        } catch (e) {
          return null;
        }
      }).find(Boolean);
      if (!target2) return section;
      target2.setAttribute("data-excat-section", String(i));
      return __spreadProps(__spreadValues({}, section), { selector: [`[data-excat-section="${i}"]`] });
    });
    params.targets = { blocks, template: __spreadProps(__spreadValues({}, PAGE_TEMPLATE), { sections }) };
  }
  var import_landing_page_default = {
    preprocess: (payload) => {
      if (CATALOG) markPageTargets(payload);
    },
    transform: (payload) => {
      var _a;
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
      const meta = WebImporter.Blocks.getMetadata(document) || {};
      meta.nav = `${CONTENT_SITE_ROOT}${PATH_PREFIX}/nav`;
      meta.footer = `${CONTENT_SITE_ROOT}${PATH_PREFIX}/footer`;
      const keywords = (_a = document.querySelector('meta[name="keywords"]')) == null ? void 0 : _a.getAttribute("content");
      if (keywords && !meta.Keywords) meta.Keywords = keywords;
      main.append(WebImporter.Blocks.getMetadataBlock(document, meta));
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      params.damAssets = [];
      executeTransformers("afterRules", main, payload, [transform2]);
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
        executeTransformers("afterRules", element, payload, [transform2]);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(`${PATH_PREFIX}${rawPath === "" ? "/index" : rawPath}`);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name), damAssets: JSON.stringify(params.damAssets) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_landing_page_exports);
})();
