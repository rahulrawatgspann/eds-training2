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

  // tools/importer/import-insights-listing.js
  var import_insights_listing_exports = {};
  __export(import_insights_listing_exports, {
    default: () => import_insights_listing_default
  });

  // tools/importer/parsers/insights-filter.js
  var FILTER_VALUES = {
    Services: ["Application and Modernization", "Business Operations", "Data & Analytics", "DevOps", "Digital Commerce", "Digital Experience", "Digital Marketing", "Global Capability Centers", "Managed", "Mobility", "Product Experience Management", "Quality Engineering", "Retail"],
    Industries: ["Financial Services", "Manufacturing", "Retail"],
    Capabilities: ["Artificial Intelligence", "Automation", "CICD Workflow", "Cybersecurity", "Data Engineering Tools", "Data Governance", "Generative AI", "Integrations", "Inventory Management", "MACH Architecture", "Omnichannel", "Order Management", "Personalization", "Search", "Supply Chain Management"],
    Partners: ["Adobe", "Akeneo", "Algolia", "Amplience", "BigCommerce", "Boomi", "Builder.io", "Bynder", "Cloudinary", "Commerce Layer", "Commerce Scayle", "Commercetools", "Contentful", "Contentstack", "Coveo", "Databricks", "Datadog", "Dynamic Yield", "Fluent Commerce", "Google Cloud", "Kibo", "Liferay", "Marketplacer", "Microsoft", "Salesforce", "Salsify", "Sauce Labs", "Shopify", "Syndigo", "Talon.One", "Tricentis", "Vercel", "dotCMS"],
    Solutions: ["BEAT\u2122", "ContentHubGPT\u2122", "NEON\u2122", "Nitrate\u2122"],
    "Content Type": ["Blogs", "Case Studies", "White Papers", "Newsletters", "Events", "Webinars", "Newsroom"]
  };
  var FILTER_KEYS = { "Content Type": "type" };
  function withHint(document, name, nodes) {
    const frag = document.createDocumentFragment();
    frag.appendChild(document.createComment(` field:${name} `));
    (Array.isArray(nodes) ? nodes : [nodes]).forEach((n) => n && frag.appendChild(n));
    return frag;
  }
  function parse(element, { document }) {
    const cells = [];
    let triggers = [...element.querySelectorAll(".filter-dropdown-trigger")];
    if (!triggers.length) triggers = [...element.querySelectorAll("button")];
    triggers.forEach((trigger) => {
      const labelEl = trigger.querySelector(".filter-dropdown-text") || trigger;
      const label = labelEl.textContent.replace(/\s+/g, " ").trim();
      if (!label) return;
      const values = FILTER_VALUES[label] || [];
      let valuesCell = "";
      if (values.length) {
        const ul = document.createElement("ul");
        values.forEach((v) => {
          const li = document.createElement("li");
          li.textContent = v;
          ul.append(li);
        });
        valuesCell = withHint(document, "values", ul);
      }
      const key = FILTER_KEYS[label] || "";
      cells.push([
        withHint(document, "label", document.createTextNode(label)),
        valuesCell,
        key ? withHint(document, "key", document.createTextNode(key)) : ""
      ]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "insights-filter (dropdowns)", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-insights-listing.js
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
  function withHint2(document, name, nodes) {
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
  var clean = (el) => el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  function parse2(element, { document }) {
    const cells = [];
    let cards = [...element.querySelectorAll(":scope > article.resource-card")];
    if (!cards.length) cards = [...element.children];
    cards.forEach((card) => {
      const link = card.matches("a[href]") ? card : card.querySelector("a.resource-card-link, a[href]");
      let imageCell = "";
      const srcImg = card.querySelector(".resource-card-image img, img");
      if (srcImg && srcImg.getAttribute("src")) {
        const img = document.createElement("img");
        img.src = resolveImageSrc(srcImg.getAttribute("src"));
        img.alt = srcImg.getAttribute("alt") || "";
        imageCell = withHint2(document, "image", img);
      }
      const textNodes = [];
      card.querySelectorAll(".featured-pill-badge").forEach((badge) => {
        const t = clean(badge);
        if (t) textNodes.push(para(document, t));
      });
      const typeTag = clean(card.querySelector(".resource-type-badge"));
      if (typeTag) textNodes.push(para(document, typeTag));
      const heading = card.querySelector(".resource-card-title, h1, h2, h3, h4, h5, h6");
      if (clean(heading)) {
        const h3 = document.createElement("h3");
        h3.textContent = clean(heading);
        textNodes.push(h3);
      }
      card.querySelectorAll("p").forEach((p) => {
        const t = clean(p);
        if (t) textNodes.push(para(document, t));
      });
      const href = link && link.getAttribute("href");
      if (href && !/^(javascript:|#$)/i.test(href)) {
        const more2 = card.querySelector(".resource-card-readmore");
        let label = "";
        if (more2) {
          const clone = more2.cloneNode(true);
          clone.querySelectorAll(".arrow").forEach((el) => el.remove());
          label = clean(clone).replace(/[\s→]+$/, "");
        }
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.href = href;
        a.textContent = label || "Read More";
        p.append(a);
        textNodes.push(p);
      }
      if (!imageCell && !textNodes.length) return;
      cells.push([imageCell, textNodes.length ? withHint2(document, "text", textNodes) : ""]);
    });
    let more = [];
    try {
      more = JSON.parse(element.getAttribute("data-excat-insights") || "[]");
    } catch (e) {
      more = [];
    }
    const seen = new Set(cards.map((card) => {
      const a = card.matches("a[href]") ? card : card.querySelector("a[href]");
      try {
        return new URL(a.getAttribute("href"), "https://www.gspann.com").pathname.replace(/\/$/, "");
      } catch (e) {
        return "";
      }
    }));
    more.forEach((item) => {
      if (!item || !item.title || !item.href || seen.has(item.href)) return;
      seen.add(item.href);
      let imageCell = "";
      if (item.image) {
        const img = document.createElement("img");
        img.src = resolveImageSrc(item.image);
        img.alt = item.alt || item.title;
        imageCell = withHint2(document, "image", img);
      }
      const textNodes = [];
      if (item.type) textNodes.push(para(document, item.type.replace(/-/g, " ").toUpperCase()));
      const h3 = document.createElement("h3");
      h3.textContent = item.title;
      textNodes.push(h3);
      if (item.excerpt) textNodes.push(para(document, item.excerpt));
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.href = item.href;
      a.textContent = "Read More";
      p.append(a);
      textNodes.push(p);
      cells.push([imageCell, withHint2(document, "text", textNodes)]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-insights-listing", cells });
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
  function parse3(element, { document }) {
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
    if (folder === "images" && m[1] === "svg" && u.hostname === "cdn.sanity.io") {
      u.search = "?fm=png&w=760";
      return { from: u.href, to: `${DAM_ROOT}/${folder}/${name.replace(/\.svg$/, ".png")}` };
    }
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

  // tools/importer/transformers/gspann-insights-data.js
  var ATTR = "data-excat-insights";
  function flightText(document) {
    let text = "";
    document.querySelectorAll("script").forEach((script) => {
      const m = (script.textContent || "").match(/^\s*self\.__next_f\.push\((\[[\s\S]*\])\)\s*;?\s*$/);
      if (!m) return;
      try {
        const chunk = JSON.parse(m[1]);
        if (typeof chunk[1] === "string") text += chunk[1];
      } catch (e) {
      }
    });
    return text;
  }
  var plain = (text) => (text || "").replace(/^\$\$/, "$").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  var isInsight = (o) => o && typeof o === "object" && typeof o.slug === "string" && typeof o.title === "string" && typeof o.type === "string" && "resourceType" in o;
  function findInsights(text) {
    let best = [];
    const walk = (value) => {
      if (Array.isArray(value)) {
        if (value.length > best.length && value.every(isInsight)) best = value;
        value.forEach(walk);
      } else if (value && typeof value === "object") {
        Object.values(value).forEach(walk);
      }
    };
    text.split("\n").forEach((line) => {
      if (line.indexOf("resourceType") === -1) return;
      const m = line.match(/^[0-9a-z]+:([\[{][\s\S]*)$/);
      if (!m) return;
      try {
        walk(JSON.parse(m[1]));
      } catch (e) {
      }
    });
    return best;
  }
  function transform5(hookName, element, payload) {
    if (hookName !== "beforeTransform") return;
    const document = element && element.ownerDocument || payload.document;
    const grid = document.querySelector("section.all-resources-section div.resources-grid");
    if (!grid || grid.hasAttribute(ATTR)) return;
    const insights = findInsights(flightText(document));
    if (!insights.length) return;
    const list = insights.map((o) => ({
      href: `/insights/${o.type}/${o.slug}`,
      title: plain(o.title),
      excerpt: plain(o.excerpt),
      image: o.image || "",
      alt: plain(o.imageAlt || o.title),
      type: o.type
    }));
    grid.setAttribute(ATTR, JSON.stringify(list));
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
    "description": "Insights hub listing: page title, filter row and a grid of insight cards with newsletter signup",
    "blocks": [
      {
        "name": "insights-filter",
        "instances": [
          "#main-content > section.all-resources-section div.insights-filters-row"
        ],
        "pageInstances": {
          "https://www.gspann.com/insights": [
            "#main-content > section.all-resources-section > div > div.insights-filters-row"
          ]
        }
      },
      {
        "name": "cards-insights-listing",
        "instances": [
          "#main-content > section.all-resources-section div.resources-grid"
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
          "#main-content > section.cta-banner div.cta-banner-form-wrapper"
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
        "name": "Insights hero",
        "selector": [
          "#main-content > section.insights-hero"
        ],
        "style": "hub-hero",
        "blocks": [],
        "defaultContent": [
          "#main-content > section.insights-hero div.insights-hero-content > span",
          "#main-content > section.insights-hero div.insights-hero-content > h1",
          "#main-content > section.insights-hero div.insights-hero-content > p"
        ]
      },
      {
        "id": "all-resources",
        "name": "All resources",
        "selector": [
          "#main-content > section.all-resources-section"
        ],
        "style": "light-grey",
        "blocks": [
          "insights-filter",
          "cards-insights-listing"
        ],
        "defaultContent": []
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
      "https://www.gspann.com/insights": [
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
    "insights-filter": parse,
    "cards-insights-listing": parse2,
    "newsletter-signup": parse3
  };
  var sectionTransformers = [transform4];
  var fragmentTransformers = [];
  var lateTransformers = [...sectionTransformers, ...fragmentTransformers];
  var correctionTransformers = [];
  var transformers = [transform5, transform, transform3, ...lateTransformers, ...correctionTransformers];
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
  var import_insights_listing_default = {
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
  return __toCommonJS(import_insights_listing_exports);
})();
