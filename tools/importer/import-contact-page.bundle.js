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

  // tools/importer/import-contact-page.js
  var import_contact_page_exports = {};
  __export(import_contact_page_exports, {
    default: () => import_contact_page_default
  });

  // tools/importer/parsers/cards-icon.js
  var ICON_COLOR = "#005dff";
  var CENTERED_ICON_COLOR = "#7c3aed";
  var SVG_NS = "http://www.w3.org/2000/svg";
  function clean(text) {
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
  function variantOf(element) {
    const has = (sel) => element.matches(sel) || !!element.querySelector(sel);
    if (has(".offerings-grid, .offering-card")) return "boxed-stacked";
    if (has(".contact-option-card, .centered-boxed, .cards-centered")) return "centered-boxed";
    return null;
  }
  function parse(element, { document }) {
    const cells = [];
    const variant = variantOf(element);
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
      if (titleEl && clean(titleEl.textContent)) {
        const h3 = document.createElement("h3");
        h3.textContent = clean(titleEl.textContent);
        nodes.push(h3);
      }
      item.querySelectorAll("p").forEach((pEl) => {
        if (!clean(pEl.textContent)) return;
        const p = document.createElement("p");
        p.textContent = clean(pEl.textContent);
        nodes.push(p);
      });
      [...item.querySelectorAll("a[href]")].filter((a) => !a.closest("p") && clean(a.textContent)).forEach((a) => {
        const p = document.createElement("p");
        const link = document.createElement("a");
        link.href = a.getAttribute("href");
        link.textContent = clean(a.textContent);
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

  // tools/importer/parsers/lead-form.js
  function clean2(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function hinted(document, field, nodes) {
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    nodes.forEach((n) => frag.appendChild(n));
    return frag;
  }
  function labelFor(control, form) {
    const id = control.getAttribute("id");
    let label = id ? form.querySelector(`label[for="${id}"]`) : null;
    if (!label) label = control.closest("label");
    if (!label) label = control.parentElement && control.parentElement.querySelector("label");
    let text = "";
    if (label) {
      const span = label.querySelector("span");
      text = clean2(span && control.closest("label") === label ? span.textContent : label.textContent);
    }
    if (!text) text = clean2(control.getAttribute("aria-label") || control.getAttribute("placeholder") || control.getAttribute("name"));
    return text;
  }
  function typeOf(control) {
    const tag = control.tagName.toLowerCase();
    if (tag === "textarea") return "textarea";
    if (tag === "select") return "text";
    const t = (control.getAttribute("type") || "text").toLowerCase();
    return ["text", "email", "tel", "url", "checkbox", "number"].includes(t) ? t : "text";
  }
  function parse2(element, { document }) {
    const form = element.matches("form") ? element : element.querySelector("form") || element;
    const ul = document.createElement("ul");
    const controls = [...form.querySelectorAll("input, textarea, select")].filter((c) => !["hidden", "submit", "button", "reset", "image"].includes((c.getAttribute("type") || "").toLowerCase()));
    controls.forEach((control) => {
      let label = labelFor(control, form);
      if (!label) return;
      const required = control.hasAttribute("required") || control.getAttribute("aria-required") === "true";
      label = label.replace(/\s*\*\s*$/, "");
      if (required) label = `${label}*`;
      const type = typeOf(control);
      const placeholder = type === "checkbox" ? "" : clean2(control.getAttribute("placeholder"));
      const row = control.closest('.contact-form-row, [class*="form-row"]');
      const half = !!row && row !== form && row.querySelectorAll("input, textarea, select").length > 1;
      const implicit = type === "text" || type === "email" && /e-?mail/i.test(label);
      const spec = [implicit ? "" : type, half ? "half" : ""].filter(Boolean).join(" ");
      const parts = [label];
      if (placeholder || spec) parts.push(placeholder);
      if (spec) parts.push(spec);
      const li = document.createElement("li");
      li.textContent = parts.join(" | ");
      ul.appendChild(li);
    });
    const fieldsCell = ul.children.length ? hinted(document, "fields", [ul]) : "";
    const button = form.querySelector('button[type="submit"], input[type="submit"], button');
    const buttonLabel = clean2(button && (button.matches("input") ? button.value : button.textContent));
    let formCell = "";
    if (buttonLabel) {
      const p = document.createElement("p");
      p.textContent = buttonLabel;
      formCell = hinted(document, "form", [p]);
    }
    const consentNodes = [...form.querySelectorAll("p")].filter((p) => clean2(p.textContent)).map((p) => {
      const out = document.createElement("p");
      [...p.childNodes].forEach((n) => {
        if (n.nodeType === 1 && n.tagName === "A") {
          const a = document.createElement("a");
          a.href = n.getAttribute("href") || "";
          a.textContent = clean2(n.textContent);
          out.appendChild(a);
        } else if (n.nodeType === 1 || n.nodeType === 3) {
          out.appendChild(document.createTextNode(n.textContent.replace(/\s+/g, " ")));
        }
      });
      return out;
    });
    const consentCell = consentNodes.length ? hinted(document, "consent", consentNodes) : "";
    const cells = [[""], [fieldsCell], [formCell], [consentCell]];
    const block = WebImporter.Blocks.createBlock(document, { name: "lead-form", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-location.js
  var ICON_COLOR2 = "#4361ee";
  var SVG_NS2 = "http://www.w3.org/2000/svg";
  function clean3(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function toBase642(str) {
    if (typeof btoa === "function") return btoa(unescape(encodeURIComponent(str)));
    return Buffer.from(str, "utf8").toString("base64");
  }
  function attrsOf2(el, skip) {
    return [...el.attributes].filter((a) => !skip.includes(a.name)).map((a) => ` ${a.name}="${a.value.replace(/"/g, "&quot;")}"`).join("");
  }
  function svgToDataUri2(svg, document) {
    if (!svg) return "";
    const skip = ["class", "style", "aria-hidden", "focusable", "role", "xmlns"];
    let inner = svg.innerHTML;
    let attrs = attrsOf2(svg, skip);
    const use = svg.querySelector("use");
    if (use && !svg.querySelector("path, circle, rect, ellipse, line, polyline, polygon, g")) {
      const ref = use.getAttribute("href") || use.getAttribute("xlink:href") || "";
      if (!ref.startsWith("#")) return "";
      const symbol = document.getElementById(ref.slice(1));
      if (!symbol) return "";
      inner = symbol.innerHTML;
      attrs = attrsOf2(symbol, ["id", "class", "style"]) + attrs;
    }
    if (!/<(path|circle|rect|ellipse|line|polyline|polygon|g)\b/i.test(inner)) return "";
    const markup = `<svg xmlns="${SVG_NS2}"${attrs}>${inner}</svg>`.replace(/<!--[\s\S]*?-->/g, "").replace(/>\s+</g, "><").replace(/currentColor/gi, ICON_COLOR2);
    return `data:image/svg+xml;base64,${toBase642(markup)}`;
  }
  function textParagraph(document, el) {
    const p = document.createElement("p");
    p.textContent = clean3(el.textContent);
    return p;
  }
  function linkParagraph(document, a) {
    const p = document.createElement("p");
    const link = document.createElement("a");
    link.href = a.getAttribute("href") || "";
    const label = a.cloneNode(true);
    label.querySelectorAll(".arrow").forEach((s) => s.remove());
    link.textContent = clean3(label.textContent).replace(/\s*[→›]+\s*$/, "");
    p.appendChild(link);
    return p;
  }
  function parse3(element, { document }) {
    const cells = [];
    const items = [...element.querySelectorAll(".headquarters-card, .office-card")];
    items.forEach((item) => {
      let imageCell = "";
      const iconWrap = item.querySelector(".hq-icon, .office-icon");
      if (iconWrap) {
        const srcImg = iconWrap.querySelector("img");
        const src = srcImg ? srcImg.getAttribute("src") || srcImg.src : svgToDataUri2(iconWrap.querySelector("svg"), document);
        if (src) {
          const img = document.createElement("img");
          img.src = src;
          img.alt = srcImg ? srcImg.getAttribute("alt") || "" : "";
          imageCell = document.createDocumentFragment();
          imageCell.appendChild(document.createComment(" field:image "));
          imageCell.appendChild(img);
        }
      }
      const nodes = [];
      const title = item.querySelector(".hq-title, .office-city, h2, h3, h4");
      if (title && clean3(title.textContent)) {
        const h3 = document.createElement("h3");
        h3.textContent = clean3(title.textContent);
        nodes.push(h3);
      }
      item.querySelectorAll(".hq-company, .office-company, .hq-subtitle, .office-subtitle").forEach((el) => {
        if (clean3(el.textContent)) nodes.push(textParagraph(document, el));
      });
      const address = item.querySelector(".hq-address, .office-address");
      if (address) {
        const lines = [...address.querySelectorAll("p")].map((p) => clean3(p.textContent)).filter(Boolean);
        if (!lines.length && clean3(address.textContent)) lines.push(clean3(address.textContent));
        if (lines.length) {
          const p = document.createElement("p");
          lines.forEach((line, i) => {
            if (i) p.appendChild(document.createElement("br"));
            p.appendChild(document.createTextNode(line));
          });
          nodes.push(p);
        }
      }
      item.querySelectorAll("a[href]").forEach((a) => {
        if (clean3(a.textContent)) nodes.push(linkParagraph(document, a));
      });
      let textCell = "";
      if (nodes.length) {
        textCell = document.createDocumentFragment();
        textCell.appendChild(document.createComment(" field:text "));
        nodes.forEach((n) => textCell.appendChild(n));
      }
      if (imageCell || textCell) cells.push([imageCell, textCell]);
    });
    const shadow = element.matches(".shadow") || !!element.querySelector(".location-card-shadow");
    const name = shadow ? "cards-location (shadow)" : "cards-location";
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/newsletter-signup.js
  function clean4(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function hinted2(document, field, node) {
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${field} `));
    frag.appendChild(node);
    return frag;
  }
  function parse4(element, { document }) {
    const form = element.matches("form") ? element : element.querySelector("form");
    const scope = form || element;
    const input = scope.querySelector('input[type="email"], input[name*="email" i], input[type="text"]');
    const button = scope.querySelector('button[type="submit"], button, input[type="submit"]');
    const placeholder = clean4(input && input.getAttribute("placeholder"));
    const buttonLabel = clean4(button && (button.matches("input") ? button.value : button.textContent));
    const actionAttr = form ? clean4(form.getAttribute("action")) : "";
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

  // tools/importer/import-contact-page.js
  var PAGE_TEMPLATE = {
    "name": "contact-page",
    "urls": [
      "https://www.gspann.com/contact"
    ],
    "description": "Contact page with a centered heading, contact form, office location cards and newsletter signup",
    "blocks": [
      {
        "name": "cards-icon",
        "instances": [
          "section.contact-options-section div.contact-options-grid"
        ],
        "pageInstances": {
          "https://www.gspann.com/contact": [
            "#main-content > section.contact-options-section > div > div.contact-options-grid"
          ]
        }
      },
      {
        "name": "lead-form",
        "instances": [
          "section.contact-form-section form.contact-form"
        ],
        "pageInstances": {
          "https://www.gspann.com/contact": [
            "#main-content > section.contact-form-section > div > div > form"
          ]
        }
      },
      {
        "name": "cards-location",
        "instances": [
          "section.headquarters-section div.headquarters-grid",
          "section.regional-offices-section div.offices-grid",
          "section.delivery-centers-section div.offices-grid"
        ],
        "pageInstances": {
          "https://www.gspann.com/contact": [
            "#main-content > section.headquarters-section > div > div.headquarters-grid",
            "#main-content > section.regional-offices-section > div > div.offices-grid",
            "#main-content > section.delivery-centers-section > div > div.offices-grid"
          ]
        }
      },
      {
        "name": "newsletter-signup",
        "instances": [
          "section.cta-banner div.cta-banner-form-wrapper",
          "section.cta-banner form"
        ],
        "pageInstances": {
          "https://www.gspann.com/contact": [
            "#main-content > section.cta-banner > div > div > div"
          ]
        }
      }
    ],
    "sections": [
      {
        "id": "contact-hero",
        "name": "contact-hero",
        "selector": [
          "#main-content > section.contact-hero"
        ],
        "style": null,
        "blocks": [],
        "defaultContent": [
          "section.contact-hero h1",
          "section.contact-hero p.contact-hero-subtitle"
        ]
      },
      {
        "id": "contact-options",
        "name": "contact-options",
        "selector": [
          "#main-content > section.contact-options-section"
        ],
        "style": null,
        "blocks": [
          "cards-icon"
        ],
        "defaultContent": [
          "section.contact-options-section div.section-header > span.section-tag",
          "section.contact-options-section div.section-header > h2"
        ]
      },
      {
        "id": "contact-form",
        "name": "contact-form",
        "selector": [
          "#main-content > section.contact-form-section"
        ],
        "style": "highlight",
        "blocks": [
          "lead-form"
        ],
        "defaultContent": [
          "section.contact-form-section h2.contact-form-heading"
        ]
      },
      {
        "id": "headquarters",
        "name": "headquarters",
        "selector": [
          "#main-content > section.headquarters-section"
        ],
        "style": "light",
        "blocks": [
          "cards-location"
        ],
        "defaultContent": [
          "section.headquarters-section div.section-header > span.section-tag",
          "section.headquarters-section div.section-header > h2"
        ]
      },
      {
        "id": "regional-offices",
        "name": "regional-offices",
        "selector": [
          "#main-content > section.regional-offices-section"
        ],
        "style": null,
        "blocks": [
          "cards-location"
        ],
        "defaultContent": [
          "section.regional-offices-section div.section-header"
        ]
      },
      {
        "id": "delivery-centers",
        "name": "delivery-centers",
        "selector": [
          "#main-content > section.delivery-centers-section"
        ],
        "style": "light",
        "blocks": [
          "cards-location"
        ],
        "defaultContent": [
          "section.delivery-centers-section div.section-header"
        ]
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
      "https://www.gspann.com/contact": [
        "#ch2-dialog",
        "div.mobile-menu-overlay",
        "div.mobile-menu-backdrop",
        "div.ch2-settings.ch2-settings-scan"
      ]
    }
  };
  var parsers = {
    "cards-icon": parse,
    "lead-form": parse2,
    "cards-location": parse3,
    "newsletter-signup": parse4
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
  var import_contact_page_default = {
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
  return __toCommonJS(import_contact_page_exports);
})();
