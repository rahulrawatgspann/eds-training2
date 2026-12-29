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

  // tools/importer/import-contact-form.js
  var import_contact_form_exports = {};
  __export(import_contact_form_exports, {
    default: () => import_contact_form_default
  });

  // tools/importer/parsers/cards-icon.js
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
  function withHint(document, name, nodes) {
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${name} `));
    (Array.isArray(nodes) ? nodes : [nodes]).forEach((n) => n && frag.appendChild(n));
    return frag;
  }
  function parse(element, { document }) {
    const cells = [];
    const cards = [...element.querySelectorAll(":scope > .service-card, :scope > a, :scope > div")];
    let tileArrow = false;
    cards.forEach((card) => {
      let imageCell = "";
      const srcImg = card.querySelector(".service-icon img, img");
      if (srcImg && srcImg.getAttribute("src")) {
        const img = document.createElement("img");
        img.src = resolveImageSrc(srcImg.getAttribute("src"));
        img.alt = srcImg.getAttribute("alt") || "";
        imageCell = withHint(document, "image", img);
      }
      const textNodes = [];
      const use = !imageCell && card.querySelector("svg use");
      const iconId = use && (use.getAttribute("href") || use.getAttribute("xlink:href") || "").replace(/^#icon-/, "");
      if (iconId && /^[a-z0-9-]+$/.test(iconId)) {
        const p = document.createElement("p");
        p.textContent = `:${iconId}:`;
        textNodes.push(p);
      }
      const title = card.querySelector("h1, h2, h3, h4, h5, h6, .service-title");
      if (title && title.textContent.trim()) {
        const h3 = document.createElement("h3");
        h3.textContent = title.textContent.trim();
        textNodes.push(h3);
      }
      card.querySelectorAll("p, .service-description").forEach((p) => {
        if (p.textContent.trim()) {
          const np = document.createElement("p");
          np.textContent = p.textContent.trim();
          textNodes.push(np);
        }
      });
      const href = card.tagName === "A" ? card.getAttribute("href") : card.querySelector("a[href]") && card.querySelector("a[href]").getAttribute("href");
      let linkCell = "";
      if (href) {
        const a = document.createElement("a");
        a.href = href;
        const arrow = card.querySelector(".service-link");
        const cta = card.querySelector("a.contact-option-cta");
        let label = arrow && arrow.textContent.trim();
        if (!label && cta) {
          const clone = cta.cloneNode(true);
          clone.querySelectorAll(".arrow").forEach((el) => el.remove());
          label = clone.textContent.replace(/\s+/g, " ").replace(/[\s→]+$/, "").trim();
        }
        a.textContent = label || href;
        linkCell = withHint(document, "link", a);
      }
      if (card.tagName === "A" && card.querySelector(".service-link")) tileArrow = true;
      if (!imageCell && !textNodes.length && !linkCell) return;
      cells.push([imageCell, textNodes.length ? withHint(document, "text", textNodes) : "", linkCell]);
    });
    let name = tileArrow ? "cards-icon (tile-arrow)" : "cards-icon";
    if (!tileArrow && (element.matches(".advantages-grid, .contact-options-grid") || element.closest(".advantages-section, .contact-options-section"))) {
      name = "cards-icon (icon-top-centred)";
    }
    const block = WebImporter.Blocks.createBlock(document, { name, cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/download-form.js
  function hint(document, name, value) {
    if (!value) return "";
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${name} `));
    (Array.isArray(value) ? value : [value]).forEach((v) => {
      if (!v) return;
      frag.appendChild(typeof v === "string" ? document.createTextNode(v) : v);
    });
    return frag;
  }
  var TYPES = ["text", "email", "tel", "textarea", "checkbox", "select"];
  function fieldType(control) {
    if (control.tagName === "TEXTAREA") return "textarea";
    if (control.tagName === "SELECT") return "select";
    const t = (control.getAttribute("type") || "text").toLowerCase();
    return TYPES.includes(t) ? t : "text";
  }
  function clean(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }
  function parse2(element, { document }) {
    const form = element.matches("form") ? element : element.querySelector("form") || element;
    const cells = [];
    let action = form.getAttribute("action") || "";
    if (action && !/^https?:\/\//i.test(action) && !action.startsWith("/")) action = "";
    cells.push([hint(document, "action", action)]);
    const submit = form.querySelector('button[type="submit"], input[type="submit"], button');
    const submitLabel = submit ? clean(submit.textContent) || clean(submit.getAttribute("value")) : "";
    cells.push([hint(document, "submitLabel", submitLabel || "Submit")]);
    const consentNodes = [];
    form.querySelectorAll("p").forEach((p) => {
      if (!clean(p.textContent)) return;
      const np = document.createElement("p");
      p.childNodes.forEach((n) => {
        if (n.nodeType === 1 && n.tagName === "A" && n.getAttribute("href")) {
          const a = document.createElement("a");
          a.href = n.getAttribute("href");
          a.textContent = clean(n.textContent);
          np.append(a);
        } else {
          np.append(document.createTextNode((n.textContent || "").replace(/\s+/g, " ")));
        }
      });
      consentNodes.push(np);
    });
    cells.push([hint(document, "consent", consentNodes)]);
    form.querySelectorAll("input, textarea, select").forEach((control) => {
      const type = (control.getAttribute("type") || "").toLowerCase();
      if (["hidden", "submit", "button", "reset", "image"].includes(type)) return;
      const kind = fieldType(control);
      let labelText = "";
      const id = control.getAttribute("id");
      const forLabel = id && form.querySelector(`label[for="${id}"]`);
      const wrapLabel = control.closest("label");
      if (forLabel) labelText = clean(forLabel.textContent);
      else if (wrapLabel) labelText = clean(wrapLabel.textContent);
      labelText = labelText.replace(/\s*\*\s*$/, "");
      const required = control.hasAttribute("required");
      const half = !!control.closest(".contact-form-row");
      const placeholder = kind === "checkbox" ? "" : clean(control.getAttribute("placeholder"));
      cells.push([
        hint(document, "label", labelText),
        hint(document, "name", control.getAttribute("name") || ""),
        hint(document, "type", kind),
        hint(document, "placeholder", placeholder),
        // model defaults (not required, full width) are left empty
        hint(document, "required", required ? "true" : ""),
        hint(document, "width", half ? "half" : "")
      ]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "download-form", cells });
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
  function withHint2(document, name, nodes) {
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
        imageCell = withHint2(document, "image", img);
      }
      if (card.matches(".headquarters-card, .office-card")) {
        const locNodes = locationText(document, card);
        if (locNodes.length) cells.push([imageCell, withHint2(document, "text", locNodes)]);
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
      cells.push([imageCell, textNodes.length ? withHint2(document, "text", textNodes) : ""]);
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

  // tools/importer/import-contact-form.js
  var PAGE_TEMPLATE = {
    "name": "contact-form",
    "urls": [
      "https://www.gspann.com/contact"
    ],
    "description": "Contact page built around a form with supporting text and office location cards",
    "blocks": [
      {
        "name": "cards-icon",
        "instances": [
          "#main-content > section.contact-options-section div.contact-options-grid"
        ],
        "pageInstances": {
          "https://www.gspann.com/contact": [
            "#main-content > section.contact-options-section > div > div.contact-options-grid"
          ]
        }
      },
      {
        "name": "download-form",
        "instances": [
          "#main-content > section.contact-form-section form.contact-form"
        ],
        "pageInstances": {
          "https://www.gspann.com/contact": [
            "#main-content > section.contact-form-section > div > div > form"
          ]
        }
      },
      {
        "name": "cards-text",
        "instances": [
          "#main-content > section.headquarters-section div.headquarters-grid",
          "#main-content > section.regional-offices-section div.offices-grid",
          "#main-content > section.delivery-centers-section div.offices-grid"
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
          "#main-content > section.cta-banner div.cta-banner-form-wrapper"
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
        "name": "Contact hero",
        "selector": [
          "#main-content > section.contact-hero"
        ],
        "style": "page-hero-centered",
        "blocks": [],
        "defaultContent": [
          "#main-content > section.contact-hero div.contact-hero-content"
        ]
      },
      {
        "id": "contact-options",
        "name": "Contact options",
        "selector": [
          "#main-content > section.contact-options-section"
        ],
        "style": null,
        "blocks": [
          "cards-icon"
        ],
        "defaultContent": [
          "#main-content > section.contact-options-section div.section-header > span",
          "#main-content > section.contact-options-section div.section-header > h2"
        ]
      },
      {
        "id": "contact-form",
        "name": "Contact form",
        "selector": [
          "#main-content > section.contact-form-section"
        ],
        "style": "light-lavender",
        "blocks": [
          "download-form"
        ],
        "defaultContent": [
          "#main-content > section.contact-form-section div.contact-form-wrapper > h2"
        ]
      },
      {
        "id": "headquarters",
        "name": "Headquarters",
        "selector": [
          "#main-content > section.headquarters-section"
        ],
        "style": "light-grey",
        "blocks": [
          "cards-text"
        ],
        "defaultContent": [
          "#main-content > section.headquarters-section div.section-header > span",
          "#main-content > section.headquarters-section div.section-header > h2"
        ]
      },
      {
        "id": "regional-offices",
        "name": "Regional offices",
        "selector": [
          "#main-content > section.regional-offices-section"
        ],
        "style": null,
        "blocks": [
          "cards-text"
        ],
        "defaultContent": [
          "#main-content > section.regional-offices-section div.section-header"
        ]
      },
      {
        "id": "delivery-centers",
        "name": "Delivery centers",
        "selector": [
          "#main-content > section.delivery-centers-section"
        ],
        "style": "light-grey",
        "blocks": [
          "cards-text"
        ],
        "defaultContent": [
          "#main-content > section.delivery-centers-section div.section-header"
        ]
      },
      {
        "id": "newsletter",
        "name": "Newsletter CTA",
        "selector": [
          "#main-content > section.cta-banner"
        ],
        "style": "cta-gradient",
        "blocks": [
          "newsletter-signup"
        ],
        "defaultContent": [
          "#main-content > section.cta-banner div.cta-banner-content > h2",
          "#main-content > section.cta-banner div.cta-banner-content > p"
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
  var PATH_PREFIX = "/sai-alakunta-training";
  var CONTENT_SITE_ROOT = "/content/eds-training-2";
  var parsers = {
    "cards-icon": parse,
    "download-form": parse2,
    "cards-text": parse3,
    "newsletter-signup": parse4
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
  var import_contact_form_default = {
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
  return __toCommonJS(import_contact_form_exports);
})();
