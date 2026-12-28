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

  // tools/importer/import-service-detail.js
  var import_service_detail_exports = {};
  __export(import_service_detail_exports, {
    default: () => import_service_detail_default
  });

  // tools/importer/parsers/anchor-nav.js
  function parse(element, { document }) {
    const field = (name, value) => {
      const frag = document.createDocumentFragment();
      frag.appendChild(document.createComment(` field:${name} `));
      frag.appendChild(document.createTextNode(value));
      return frag;
    };
    const titleEl = element.querySelector(".secondary-nav-title, h1, h2, h3");
    const title = titleEl ? titleEl.textContent.trim() : "";
    const cells = [[title ? field("title", title) : ""]];
    Array.from(element.querySelectorAll('a[href*="#"]')).forEach((a) => {
      const label = a.textContent.trim();
      const target = (a.getAttribute("href") || "").replace(/^.*#/, "").trim();
      if (!label || !target) return;
      cells.push([field("label", label), field("target", target)]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "anchor-nav", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/hero-service.js
  function parse2(element, { document }) {
    const cells = [];
    const picture = element.querySelector(".service-hero-background picture, picture");
    const fallbackImg = picture ? picture.querySelector("img") : element.querySelector("img");
    let image = null;
    if (fallbackImg) {
      let src = fallbackImg.getAttribute("src");
      if (picture) {
        const sources = Array.from(picture.querySelectorAll("source"));
        let best = null;
        let bestMin = -1;
        sources.forEach((s) => {
          const srcset = s.getAttribute("srcset") || "";
          const url = srcset.split(",")[0].trim().split(/\s+/)[0];
          if (!url) return;
          const m = (s.getAttribute("media") || "").match(/min-width:\s*(\d+)/);
          const min = m ? parseInt(m[1], 10) : 0;
          if (min > bestMin) {
            bestMin = min;
            best = url;
          }
        });
        if (best) src = best;
      }
      image = document.createElement("img");
      image.setAttribute("src", src);
      image.setAttribute("alt", fallbackImg.getAttribute("alt") || "");
    }
    const imageFrag = document.createDocumentFragment();
    if (image) {
      imageFrag.appendChild(document.createComment(" field:image "));
      imageFrag.appendChild(image);
    }
    cells.push([imageFrag]);
    const textFrag = document.createDocumentFragment();
    const title = element.querySelector(".service-hero-title, h1, h2");
    const description = element.querySelector(".service-hero-description");
    const ctas = Array.from(element.querySelectorAll(".service-hero-ctas a"));
    if (title || description || ctas.length) {
      textFrag.appendChild(document.createComment(" field:text "));
      if (title) {
        const h = document.createElement("h1");
        h.innerHTML = title.innerHTML;
        textFrag.appendChild(h);
      }
      if (description) {
        const p = document.createElement("p");
        p.innerHTML = description.innerHTML;
        textFrag.appendChild(p);
      }
      ctas.forEach((a) => {
        const p = document.createElement("p");
        const link = document.createElement("a");
        link.setAttribute("href", a.getAttribute("href") || "#");
        link.textContent = a.textContent.trim();
        p.appendChild(link);
        textFrag.appendChild(p);
      });
    }
    cells.push([textFrag]);
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-service", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-services.js
  function parse3(element, { document }) {
    const items = Array.from(element.querySelectorAll(":scope > .capability-flat-item"));
    const cells = [];
    items.forEach((item) => {
      const title = item.querySelector(".capability-flat-title, h2, h3, h4");
      const desc = item.querySelector(".capability-flat-desc");
      const action = item.querySelector(".capability-flat-link");
      const frag = document.createDocumentFragment();
      frag.appendChild(document.createComment(" field:text "));
      if (title) {
        const h = document.createElement("h3");
        h.textContent = title.textContent.trim();
        frag.appendChild(h);
      }
      if (desc) {
        const p = document.createElement("p");
        p.innerHTML = desc.innerHTML;
        frag.appendChild(p);
      }
      if (action && action.textContent.trim()) {
        const p = document.createElement("p");
        const href = action.getAttribute("href") || action.getAttribute("data-href");
        if (href) {
          const a = document.createElement("a");
          a.setAttribute("href", href);
          a.textContent = action.textContent.trim();
          p.appendChild(a);
        } else {
          p.textContent = action.textContent.trim();
        }
        frag.appendChild(p);
      }
      cells.push([frag]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-services", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-service.js
  function originalImageUrl(src) {
    if (!src) return src;
    try {
      const u = new URL(src, "https://www.gspann.com");
      if (u.pathname.startsWith("/_next/image")) {
        const orig = u.searchParams.get("url");
        if (orig) return new URL(orig, "https://www.gspann.com").href;
      }
    } catch (e) {
    }
    return src;
  }
  function parse4(element, { document }) {
    const root = element.closest(".capability-carousel") || element;
    const cards = root.matches(".capability-carousel-card") ? [root] : Array.from(root.querySelectorAll(".capability-carousel-card"));
    const cells = [];
    let slides = [];
    try {
      slides = JSON.parse(root.getAttribute("data-excat-slides") || "[]");
    } catch (e) {
      slides = [];
    }
    if (slides.length > cards.length) {
      slides.forEach((s) => {
        const textFrag = document.createDocumentFragment();
        textFrag.appendChild(document.createComment(" field:content_text "));
        const h = document.createElement("h3");
        h.textContent = s.title;
        textFrag.appendChild(h);
        if (s.description) {
          const p = document.createElement("p");
          p.textContent = s.description;
          textFrag.appendChild(p);
        }
        if (s.capabilities && s.capabilities.length) {
          const h4 = document.createElement("h4");
          h4.textContent = "Key Capabilities";
          textFrag.appendChild(h4);
          const ul = document.createElement("ul");
          s.capabilities.forEach((c) => {
            const li = document.createElement("li");
            li.textContent = c;
            ul.appendChild(li);
          });
          textFrag.appendChild(ul);
        }
        (s.metrics || []).forEach((mt) => {
          [mt.value, mt.label].forEach((t) => {
            if (!t) return;
            const p = document.createElement("p");
            p.textContent = t;
            textFrag.appendChild(p);
          });
        });
        const imageFrag = document.createDocumentFragment();
        if (s.image) {
          const img = document.createElement("img");
          img.setAttribute("src", originalImageUrl(s.image));
          img.setAttribute("alt", s.title);
          imageFrag.appendChild(document.createComment(" field:media_image "));
          imageFrag.appendChild(img);
        }
        cells.push([textFrag, imageFrag]);
      });
      const block2 = WebImporter.Blocks.createBlock(document, { name: "carousel-service", cells });
      root.replaceWith(block2);
      return;
    }
    cards.forEach((card) => {
      const content = card.querySelector(".capability-carousel-content") || card;
      const textFrag = document.createDocumentFragment();
      textFrag.appendChild(document.createComment(" field:content_text "));
      const heading = content.querySelector(":scope > h2, :scope > h3");
      if (heading) {
        const h = document.createElement("h3");
        h.textContent = heading.textContent.trim();
        textFrag.appendChild(h);
      }
      Array.from(content.querySelectorAll(":scope > p")).forEach((p) => {
        const np = document.createElement("p");
        np.innerHTML = p.innerHTML;
        textFrag.appendChild(np);
      });
      const features = content.querySelector(".capability-carousel-features");
      if (features) {
        const fh = features.querySelector("h4, h3");
        if (fh) {
          const h = document.createElement("h4");
          h.textContent = fh.textContent.trim();
          textFrag.appendChild(h);
        }
        const list = features.querySelector("ul, ol");
        if (list) {
          const ul = document.createElement(list.tagName.toLowerCase());
          Array.from(list.querySelectorAll(":scope > li")).forEach((li) => {
            const nli = document.createElement("li");
            nli.textContent = li.textContent.trim();
            ul.appendChild(nli);
          });
          textFrag.appendChild(ul);
        }
      }
      Array.from(content.querySelectorAll(".capability-carousel-metrics .carousel-metric")).forEach((metric) => {
        const value = metric.querySelector(".carousel-metric-value");
        const label = metric.querySelector(".carousel-metric-label");
        if (value && value.textContent.trim()) {
          const p = document.createElement("p");
          p.textContent = value.textContent.trim();
          textFrag.appendChild(p);
        }
        if (label && label.textContent.trim()) {
          const p = document.createElement("p");
          p.textContent = label.textContent.trim();
          textFrag.appendChild(p);
        }
      });
      const imageFrag = document.createDocumentFragment();
      const srcImg = card.querySelector(".capability-carousel-image img, img");
      if (srcImg && srcImg.getAttribute("src")) {
        const img = document.createElement("img");
        img.setAttribute("src", originalImageUrl(srcImg.getAttribute("src")));
        img.setAttribute("alt", srcImg.getAttribute("alt") || "");
        imageFrag.appendChild(document.createComment(" field:media_image "));
        imageFrag.appendChild(img);
      }
      cells.push([textFrag, imageFrag]);
    });
    if (!cells.length) return;
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-service", cells });
    root.replaceWith(block);
  }

  // tools/importer/parsers/cards-technology.js
  function originalImageUrl2(src) {
    if (!src) return src;
    try {
      const u = new URL(src, "https://www.gspann.com");
      if (u.pathname.startsWith("/_next/image")) {
        const orig = u.searchParams.get("url");
        if (orig) return new URL(orig, "https://www.gspann.com").href;
      }
    } catch (e) {
    }
    return src;
  }
  function keepSvgAsImage(src) {
    if (src && /\.svg$/i.test(src)) return `${src}?auto=format`;
    return src;
  }
  function parse5(element, { document }) {
    const cards = Array.from(element.querySelectorAll(":scope > .platform-category-card"));
    const cells = [];
    cards.forEach((card) => {
      const textFrag = document.createDocumentFragment();
      const title = card.querySelector(".platform-category-title, h3, h4");
      const desc = card.querySelector(".platform-category-desc");
      if (title || desc) {
        textFrag.appendChild(document.createComment(" field:text "));
        if (title) {
          const h = document.createElement("h3");
          h.textContent = title.textContent.trim();
          textFrag.appendChild(h);
        }
        if (desc) {
          const p = document.createElement("p");
          p.innerHTML = desc.innerHTML;
          textFrag.appendChild(p);
        }
      }
      const logosFrag = document.createDocumentFragment();
      const imgs = Array.from(card.querySelectorAll(".platform-card img"));
      if (imgs.length) {
        logosFrag.appendChild(document.createComment(" field:logos "));
        imgs.forEach((src) => {
          const img = document.createElement("img");
          img.setAttribute("src", keepSvgAsImage(originalImageUrl2(src.getAttribute("src"))));
          img.setAttribute("alt", src.getAttribute("alt") || "");
          logosFrag.appendChild(img);
        });
      }
      cells.push([textFrag, logosFrag]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-technology", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/email-signup.js
  function parse6(element, { document }) {
    const form = element.matches("form") ? element : element.querySelector("form");
    const input = element.querySelector('input[type="email"], input[type="text"], input:not([type="hidden"])');
    const button = element.querySelector('button[type="submit"], button, input[type="submit"]');
    const field = (name, node) => {
      const frag = document.createDocumentFragment();
      frag.appendChild(document.createComment(` field:${name} `));
      frag.appendChild(node);
      return frag;
    };
    const cells = [];
    const placeholder = input ? (input.getAttribute("placeholder") || "").trim() : "";
    cells.push([placeholder ? field("placeholder", document.createTextNode(placeholder)) : ""]);
    const label = button ? (button.textContent || button.getAttribute("value") || "").trim() : "";
    cells.push([label ? field("buttonLabel", document.createTextNode(label)) : ""]);
    const actionUrl = form ? (form.getAttribute("action") || "").trim() : "";
    if (actionUrl) {
      const a = document.createElement("a");
      a.setAttribute("href", actionUrl);
      a.textContent = actionUrl;
      cells.push([field("action", a)]);
    } else {
      cells.push([""]);
    }
    cells.push([""]);
    const block = WebImporter.Blocks.createBlock(document, { name: "email-signup", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-stats.js
  function parse7(element, { document }) {
    const items = Array.from(element.querySelectorAll(":scope > .impact-metric-item"));
    const cells = [];
    items.forEach((item) => {
      const valueEl = item.querySelector(".impact-metric-value");
      const labelEl = item.querySelector(".impact-label");
      const value = valueEl ? Array.from(valueEl.querySelectorAll(".impact-number, .impact-suffix")).map((s) => s.textContent.trim()).filter(Boolean).join(" ") || valueEl.textContent.trim() : "";
      const frag = document.createDocumentFragment();
      frag.appendChild(document.createComment(" field:text "));
      if (value) {
        const p = document.createElement("p");
        p.textContent = value;
        frag.appendChild(p);
      }
      if (labelEl && labelEl.textContent.trim()) {
        const p = document.createElement("p");
        p.textContent = labelEl.textContent.trim();
        frag.appendChild(p);
      }
      const linkEl = item.querySelector("a[href]");
      if (linkEl) {
        const ctaEl = item.querySelector(".impact-cta");
        const a = document.createElement("a");
        a.href = linkEl.getAttribute("href");
        a.textContent = ctaEl && ctaEl.textContent.trim() || "Read Case Study \u2192";
        const p = document.createElement("p");
        p.appendChild(a);
        frag.appendChild(p);
      }
      cells.push([frag]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-stats", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-resources.js
  function originalImageUrl3(src) {
    if (!src) return src;
    try {
      const u = new URL(src, "https://www.gspann.com");
      if (u.pathname.startsWith("/_next/image")) {
        const orig = u.searchParams.get("url");
        if (orig) return new URL(orig, "https://www.gspann.com").href;
      }
    } catch (e) {
    }
    return src;
  }
  function bestImageUrl(img) {
    const src = img.getAttribute("src");
    if (src && !src.startsWith("data:")) return originalImageUrl3(src);
    const srcset = img.getAttribute("srcset") || "";
    const last = srcset.split(",").map((c) => c.trim().split(/\s+/)[0]).filter(Boolean).pop();
    return originalImageUrl3(last || src);
  }
  function parse8(element, { document }) {
    const slides = Array.from(element.querySelectorAll(":scope > .rc-slide"));
    const cells = [];
    slides.forEach((slide) => {
      const card = slide.querySelector(".resource-card") || slide;
      const link = card.querySelector("a.resource-card-link, a[href]");
      const href = link ? link.getAttribute("href") : null;
      const imageFrag = document.createDocumentFragment();
      const srcImg = card.querySelector(".resource-card-image img, img");
      if (srcImg) {
        const img = document.createElement("img");
        img.setAttribute("src", bestImageUrl(srcImg));
        img.setAttribute("alt", srcImg.getAttribute("alt") || "");
        imageFrag.appendChild(document.createComment(" field:image "));
        imageFrag.appendChild(img);
      }
      const textFrag = document.createDocumentFragment();
      textFrag.appendChild(document.createComment(" field:text "));
      const badge = card.querySelector(".resource-type-badge");
      if (badge && badge.textContent.trim()) {
        const p = document.createElement("p");
        p.textContent = badge.textContent.trim();
        textFrag.appendChild(p);
      }
      const title = card.querySelector(".resource-card-title, h3, h2, h4");
      if (title) {
        const h = document.createElement("h3");
        h.textContent = title.textContent.trim();
        textFrag.appendChild(h);
      }
      const excerpt = card.querySelector(".resource-card-excerpt");
      if (excerpt && excerpt.textContent.trim()) {
        const p = document.createElement("p");
        p.textContent = excerpt.textContent.trim();
        textFrag.appendChild(p);
      }
      const readMore = card.querySelector(".resource-card-readmore");
      if (href) {
        let label = "Read More";
        if (readMore) {
          const clone = readMore.cloneNode(true);
          clone.querySelectorAll(".arrow").forEach((a2) => a2.remove());
          label = clone.textContent.trim() || label;
        }
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.setAttribute("href", href);
        a.textContent = label;
        p.appendChild(a);
        textFrag.appendChild(p);
      }
      cells.push([imageFrag, textFrag]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-resources", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/gspann-cleanup.js
  var CATALOG_RULES = ['[role="dialog"]'];
  function normalizeUrl(u) {
    if (!u) return "";
    try {
      const url = new URL(u);
      return `${url.origin}${url.pathname}`.replace(/\/+$/, "").replace(/\.html$/, "");
    } catch (e) {
      return String(u).split(/[?#]/)[0].replace(/\/+$/, "").replace(/\.html$/, "");
    }
  }
  function pathOf(u) {
    try {
      return new URL(u).pathname.replace(/\/+$/, "").replace(/\.html$/, "");
    } catch (e) {
      return String(u).split(/[?#]/)[0].replace(/^https?:\/\/[^/]+/, "").replace(/\/+$/, "").replace(/\.html$/, "");
    }
  }
  function findPageCleanup(pageCleanup, pageUrl) {
    if (!pageCleanup || typeof pageCleanup !== "object") return null;
    const keys = Object.keys(pageCleanup);
    if (!pageUrl) return keys.length === 1 ? pageCleanup[keys[0]] : null;
    const norm = normalizeUrl(pageUrl);
    let key = keys.find((k) => normalizeUrl(k) === norm);
    if (!key) {
      const p = pathOf(pageUrl);
      key = keys.find((k) => pathOf(k) === p);
    }
    return key ? pageCleanup[key] : null;
  }
  function getPageUrl(payload) {
    const doc = payload && payload.document;
    return payload && (payload.url || payload.originalURL || payload.params && payload.params.originalURL) || (doc && doc.defaultView && doc.defaultView.location && doc.defaultView.location.href !== "about:blank" ? doc.defaultView.location.href : "") || "";
  }
  function annotateCapabilitySlides(element) {
    const doc = element.ownerDocument || element;
    const carousel = doc.querySelector(".capability-carousel");
    if (!carousel || carousel.hasAttribute("data-excat-slides")) return;
    let data = "";
    doc.querySelectorAll("script").forEach((s) => {
      const re = /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g;
      const text = s.textContent || "";
      let m2 = re.exec(text);
      while (m2) {
        try {
          data += JSON.parse(m2[1]);
        } catch (e) {
        }
        m2 = re.exec(text);
      }
    });
    if (!data) return;
    const items = [];
    const seen = /* @__PURE__ */ new Set();
    const start = /\{"_key":"[^"]*","capabilities":\[/g;
    let m = start.exec(data);
    while (m) {
      let depth = 0;
      let inStr = false;
      let i = m.index;
      for (; i < data.length; i += 1) {
        const c = data[i];
        if (inStr) {
          if (c === "\\") i += 1;
          else if (c === '"') inStr = false;
        } else if (c === '"') inStr = true;
        else if (c === "{") depth += 1;
        else if (c === "}") {
          depth -= 1;
          if (depth === 0) break;
        }
      }
      try {
        const o = JSON.parse(data.slice(m.index, i + 1));
        if (o.title && !seen.has(o._key)) {
          seen.add(o._key);
          items.push({
            title: o.title,
            description: o.description || "",
            capabilities: Array.isArray(o.capabilities) ? o.capabilities : [],
            metrics: (o.metrics || []).map((x) => ({ value: x.value, label: x.label })),
            image: o.image || ""
          });
        }
      } catch (e) {
      }
      m = start.exec(data);
    }
    if (items.length > 1) carousel.setAttribute("data-excat-slides", JSON.stringify(items));
  }
  function transform(hookName, element, payload) {
    const template = payload && payload.template || {};
    if (hookName === "beforeTransform") {
      annotateCapabilitySlides(element);
      const pageUrl = getPageUrl(payload);
      const selectors = findPageCleanup(template.pageCleanup, pageUrl);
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
      } else {
        CATALOG_RULES.forEach((sel) => {
          let matches;
          try {
            matches = [...element.querySelectorAll(sel)];
          } catch (e) {
            return;
          }
          matches.forEach((el) => {
            if (!el.closest("main")) el.remove();
          });
        });
      }
    }
    if (hookName === "afterTransform") {
      WebImporter.DOMUtils.remove(element, [
        "header",
        "nav.navbar",
        "footer",
        "div.ch2",
        ".skip-to-main",
        "section.key-takeaways-section.sr-only",
        // hidden search-engine summaries (e.g. section.ai-summary-section) never shown on the page
        'section.sr-only[aria-hidden="true"]',
        "div.mobile-menu-overlay",
        "div.mobile-menu-backdrop",
        "script",
        "style",
        "noscript",
        "iframe",
        "link"
      ]);
      element.querySelectorAll(
        "button.capability-carousel-btn, button.rc-nav-btn, button.platforms-carousel-dot"
      ).forEach((btn) => btn.remove());
      element.querySelectorAll("button").forEach((btn) => {
        if (!btn.textContent.trim() && btn.querySelector("svg") && !btn.querySelector("img")) btn.remove();
      });
      element.querySelectorAll("[data-sanity-edit-target], [data-sanity-edit-field], [data-nosnippet], [data-region]").forEach((el) => {
        el.removeAttribute("data-sanity-edit-target");
        el.removeAttribute("data-sanity-edit-field");
        el.removeAttribute("data-nosnippet");
        el.removeAttribute("data-region");
      });
      element.querySelectorAll("img").forEach((img) => {
        const src = img.getAttribute("src");
        if (!src || !src.includes("/_next/image")) return;
        try {
          const orig = new URL(src, "https://www.gspann.com").searchParams.get("url");
          if (orig) {
            img.setAttribute("src", new URL(orig, "https://www.gspann.com").href);
            img.removeAttribute("srcset");
          }
        } catch (e) {
        }
      });
    }
  }

  // tools/importer/transformers/gspann-sections.js
  var MARKER = "data-excat-section-id";
  var ANCHOR = "data-excat-section-anchor";
  function sectionAnchor(el) {
    const id = el && el.getAttribute("id");
    return id && /^[a-z][\w-]*$/i.test(id) ? id : "";
  }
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
    const template = payload && payload.template || {};
    const sections = template.sections || [];
    if (sections.length < 2) return;
    const document = payload && payload.document || element.ownerDocument;
    if (hookName === "beforeTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        const el = findSection(element, section);
        if (!el) continue;
        const anchor = sectionAnchor(el);
        if (i === 0 && !section.style && !anchor) continue;
        const hr = document.createElement("hr");
        if (section.style || anchor) hr.setAttribute(MARKER, section.id);
        if (anchor) hr.setAttribute(ANCHOR, anchor);
        if (i === 0) hr.setAttribute("data-excat-first-section", "true");
        el.parentNode.insertBefore(hr, el);
      }
    }
    if (hookName === "afterTransform") {
      for (let i = sections.length - 1; i >= 0; i -= 1) {
        const section = sections[i];
        const marker = element.querySelector(`hr[${MARKER}="${section.id}"]`);
        const anchor = marker ? marker.getAttribute(ANCHOR) || "" : "";
        if (!section.style && !anchor) continue;
        const cells = {};
        if (section.style) cells.style = section.style;
        if (anchor) cells.anchor = anchor;
        const meta = WebImporter.Blocks.createBlock(document, {
          name: "Section Metadata",
          cells
        });
        if (marker) marker.removeAttribute(ANCHOR);
        if (marker) {
          let end = marker.nextElementSibling;
          let last = marker;
          while (end && end.tagName !== "HR") {
            last = end;
            end = end.nextElementSibling;
          }
          last.after(meta);
          marker.removeAttribute(MARKER);
          if (marker.hasAttribute("data-excat-first-section")) marker.remove();
        } else {
          const el = findSection(element, section);
          if (el) el.after(meta);
        }
      }
      element.querySelectorAll("hr[data-excat-first-section]").forEach((hr) => hr.remove());
    }
  }

  // tools/importer/import-service-detail.js
  var PAGE_TEMPLATE = {
    "name": "service-detail",
    "urls": [
      "https://www.gspann.com/services/application-services-and-modernization"
    ],
    "description": "Service landing page with hero banner, stats cards, service cards, carousel, technology logos, resource cards and email signup",
    "blocks": [
      {
        "name": "anchor-nav",
        "instances": [
          "nav.secondary-nav"
        ]
      },
      {
        "name": "hero-service",
        "instances": [
          "section.service-hero"
        ],
        "pageInstances": {
          "https://www.gspann.com/services/application-services-and-modernization": [
            "#main-content > section.service-hero.no-gradient"
          ]
        }
      },
      {
        "name": "cards-services",
        "instances": [
          "section.services .capabilities-flat-grid"
        ],
        "pageInstances": {
          "https://www.gspann.com/services/application-services-and-modernization": [
            "#services > div > div.capabilities-flat-grid"
          ]
        }
      },
      {
        "name": "carousel-service",
        "instances": [
          "section.services .capability-carousel"
        ],
        "pageInstances": {
          "https://www.gspann.com/services/application-services-and-modernization": [
            "#services > div > div.capability-carousel > div.capability-carousel-nav",
            "#services > div > div.capability-carousel > div.capability-carousel-card"
          ]
        }
      },
      {
        "name": "cards-technology",
        "instances": [
          ".platforms-categories-wrapper"
        ],
        "pageInstances": {
          "https://www.gspann.com/services/application-services-and-modernization": [
            "#platforms > div > div.platforms-categories-wrapper"
          ]
        }
      },
      {
        "name": "email-signup",
        "instances": [
          "section.cta-banner .cta-banner-form-wrapper"
        ],
        "pageInstances": {
          "https://www.gspann.com/services/application-services-and-modernization": [
            "#approach > div > div > div"
          ]
        }
      },
      {
        "name": "cards-stats",
        "instances": [
          "section.service-impact .impact-metrics-grid"
        ],
        "pageInstances": {
          "https://www.gspann.com/services/application-services-and-modernization": [
            "#results > div > div.impact-metrics-grid"
          ]
        }
      },
      {
        "name": "cards-resources",
        "instances": [
          "section.resource-carousel-section .rc-track"
        ],
        "pageInstances": {
          "https://www.gspann.com/services/application-services-and-modernization": [
            "#insights > div > div.rc-track"
          ]
        }
      }
    ],
    "sections": [
      {
        "id": "hero",
        "name": "hero",
        "selector": [
          "section.service-hero"
        ],
        "style": null,
        "blocks": [
          "hero-service"
        ],
        "defaultContent": []
      },
      {
        "id": "capabilities",
        "name": "capabilities",
        "selector": [
          "section.services"
        ],
        "style": null,
        "blocks": [
          "cards-services",
          "carousel-service"
        ],
        "defaultContent": [
          "section.services .section-header > span",
          "section.services .section-header > h2",
          "section.services .section-header > p"
        ]
      },
      {
        "id": "platforms",
        "name": "platforms",
        "selector": [
          "#platforms"
        ],
        "style": "light-blue",
        "blocks": [
          "cards-technology"
        ],
        "defaultContent": [
          "#platforms .section-header > span",
          "#platforms .section-header > h2",
          "#platforms .section-header > p"
        ]
      },
      {
        "id": "cta-banner",
        "name": "cta-banner",
        "selector": [
          "section.cta-banner"
        ],
        "style": "dark",
        "blocks": [
          "email-signup"
        ],
        "defaultContent": [
          "section.cta-banner .cta-banner-title",
          "section.cta-banner .cta-banner-subtitle"
        ]
      },
      {
        "id": "impact",
        "name": "impact",
        "selector": [
          "section.service-impact"
        ],
        "style": "light-grey",
        "blocks": [
          "cards-stats"
        ],
        "defaultContent": [
          "section.service-impact .section-header > span",
          "section.service-impact .section-header > h2",
          "section.service-impact .section-header > p"
        ]
      },
      {
        "id": "insights",
        "name": "insights",
        "selector": [
          "section.resource-carousel-section"
        ],
        "style": "light-grey",
        "blocks": [
          "cards-resources"
        ],
        "defaultContent": [
          "section.resource-carousel-section .rc-header-text"
        ]
      },
      {
        "id": "leadership",
        "name": "leadership",
        "selector": [
          "section.service-connect"
        ],
        "style": null,
        "blocks": [],
        "defaultContent": [
          "section.service-connect .section-header > span",
          "section.service-connect .section-header > h2",
          "section.service-connect .leader-image-wrapper",
          "section.service-connect .leader-info > h3",
          "section.service-connect .leader-info > p",
          "section.service-connect .leader-info > button"
        ]
      }
    ],
    "pageCleanup": {
      "https://www.gspann.com/services/application-services-and-modernization": [
        "#ch2-dialog",
        "div.mobile-menu-overlay",
        "div.mobile-menu-backdrop",
        "div.ch2-settings.ch2-settings-scan"
      ]
    }
  };
  var parsers = {
    "anchor-nav": parse,
    "hero-service": parse2,
    "cards-services": parse3,
    "carousel-service": parse4,
    "cards-technology": parse5,
    "email-signup": parse6,
    "cards-stats": parse7,
    "cards-resources": parse8
  };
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
  var import_service_detail_default = {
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
      params.fragments.forEach(({ element }) => {
        executeTransformers("afterTransform", element, payload, earlyTransformers);
        WebImporter.rules.transformBackgroundImages(element, document);
        WebImporter.rules.adjustImageUrls(element, url, params.originalURL);
      });
      const rawPath = new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html?$/, "");
      const path = WebImporter.FileUtils.sanitizePath(rawPath === "" ? "/index" : rawPath);
      return [{
        element: main,
        path,
        report: { title: document.title, template: PAGE_TEMPLATE.name, blocks: pageBlocks.map((b) => b.name) }
      }, ...params.fragments];
    }
  };
  return __toCommonJS(import_service_detail_exports);
})();
