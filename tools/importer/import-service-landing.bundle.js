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

  // tools/importer/import-service-landing.js
  var import_service_landing_exports = {};
  __export(import_service_landing_exports, {
    default: () => import_service_landing_default
  });

  // tools/importer/parsers/hero-service.js
  function parse(element, { document }) {
    const picture = element.querySelector(".service-hero-background picture, picture");
    const fallbackImg = element.querySelector(".service-hero-background img, img");
    let imgEl = null;
    if (fallbackImg) {
      const desktopSource = picture ? [...picture.querySelectorAll("source[media]")].find((s) => /min-width:\s*1200px/.test(s.getAttribute("media") || "")) : null;
      const desktopSrc = desktopSource ? desktopSource.getAttribute("src") || (desktopSource.getAttribute("srcset") || "").split(",")[0].trim().split(/\s+/)[0] : "";
      imgEl = document.createElement("img");
      imgEl.setAttribute("src", desktopSrc || fallbackImg.getAttribute("src"));
      imgEl.setAttribute("alt", fallbackImg.getAttribute("alt") || "");
    }
    const heading = element.querySelector(".service-hero-title, h1");
    const description = element.querySelector(".service-hero-description");
    const ctas = [...element.querySelectorAll(".service-hero-ctas a[href]")];
    const cells = [];
    const imageFrag = document.createDocumentFragment();
    if (imgEl) {
      imageFrag.appendChild(document.createComment(" field:image "));
      imageFrag.appendChild(imgEl);
    }
    cells.push([imageFrag]);
    const textFrag = document.createDocumentFragment();
    textFrag.appendChild(document.createComment(" field:text "));
    if (heading) {
      const h1 = document.createElement("h1");
      h1.textContent = heading.textContent.trim();
      textFrag.appendChild(h1);
    }
    if (description) {
      const p = document.createElement("p");
      p.textContent = description.textContent.trim();
      textFrag.appendChild(p);
    }
    ctas.forEach((cta) => {
      const p = document.createElement("p");
      const a = document.createElement("a");
      a.setAttribute("href", cta.getAttribute("href"));
      a.textContent = cta.textContent.trim();
      p.appendChild(a);
      textFrag.appendChild(p);
    });
    cells.push([textFrag]);
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-service", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-services.js
  function parse2(element, { document }) {
    const items = [...element.querySelectorAll(":scope > .capability-flat-item")];
    const section = element.closest("section[id]");
    const href = section ? `#${section.id}` : "#services";
    const cells = [];
    items.forEach((item) => {
      const title = item.querySelector(".capability-flat-title, h3");
      const desc = item.querySelector(".capability-flat-desc, p");
      const cta = item.querySelector(".capability-flat-link, a, button");
      const frag = document.createDocumentFragment();
      frag.appendChild(document.createComment(" field:text "));
      if (title) {
        const h3 = document.createElement("h3");
        h3.textContent = title.textContent.trim();
        frag.appendChild(h3);
      }
      if (desc) {
        const p = document.createElement("p");
        p.textContent = desc.textContent.trim();
        frag.appendChild(p);
      }
      if (cta && cta.textContent.trim()) {
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.setAttribute("href", cta.getAttribute("href") || href);
        a.textContent = cta.textContent.trim();
        p.appendChild(a);
        frag.appendChild(p);
      }
      cells.push([frag]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-services", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/carousel-services.js
  function readStashedOfferings(element, firstTitle) {
    const raw = element && element.getAttribute && element.getAttribute("data-excat-offerings");
    if (!raw) return null;
    try {
      const lists = JSON.parse(raw);
      if (!Array.isArray(lists)) return null;
      return lists.find((arr) => Array.isArray(arr) && arr.length && arr[0] && arr[0].title && (!firstTitle || arr.some((o) => (o.title || "").trim() === firstTitle))) || null;
    } catch (e) {
      return null;
    }
  }
  function readFlightOfferings(document, firstTitle) {
    const docs = [document];
    try {
      if (typeof window !== "undefined" && window.document && window.document !== document) docs.push(window.document);
    } catch (e) {
    }
    const scripts = docs.flatMap((d) => [...d.querySelectorAll("script")]);
    let payload = "";
    const re = /self\.__next_f\.push\(\[1,\s*"((?:[^"\\]|\\.)*)"\]\)/g;
    scripts.forEach((script) => {
      const text = script.textContent || "";
      if (text.indexOf("__next_f") === -1) return;
      let m;
      re.lastIndex = 0;
      while (m = re.exec(text)) {
        try {
          payload += JSON.parse(`"${m[1]}"`);
        } catch (e) {
        }
      }
    });
    if (!payload) {
      try {
        const flight = typeof window !== "undefined" && window.__next_f || document.defaultView && document.defaultView.__next_f;
        if (Array.isArray(flight)) {
          flight.forEach((chunk) => {
            if (Array.isArray(chunk) && chunk[0] === 1 && typeof chunk[1] === "string") payload += chunk[1];
          });
        }
      } catch (e) {
      }
    }
    if (!payload) return null;
    const marker = '"offerings":[';
    let from = 0;
    let idx;
    while ((idx = payload.indexOf(marker, from)) !== -1) {
      const start = idx + marker.length - 1;
      let depth = 0;
      let inStr = false;
      let end = -1;
      for (let i = start; i < payload.length; i += 1) {
        const ch = payload[i];
        if (inStr) {
          if (ch === "\\") i += 1;
          else if (ch === '"') inStr = false;
        } else if (ch === '"') inStr = true;
        else if (ch === "[") depth += 1;
        else if (ch === "]") {
          depth -= 1;
          if (depth === 0) {
            end = i;
            break;
          }
        }
      }
      if (end === -1) break;
      try {
        const arr = JSON.parse(payload.slice(start, end + 1));
        if (Array.isArray(arr) && arr.length && arr[0] && arr[0].title && (!firstTitle || arr.some((o) => (o.title || "").trim() === firstTitle))) {
          return arr;
        }
      } catch (e) {
      }
      from = end + 1;
    }
    return null;
  }
  function absolutize(href, origin) {
    if (!href) return "";
    if (/^https?:\/\//i.test(href) || !origin) return href;
    return `${origin}${href.startsWith("/") ? "" : "/"}${href}`;
  }
  function buildRow(document, slide) {
    const imageFrag = document.createDocumentFragment();
    if (slide.image) {
      const img = document.createElement("img");
      img.setAttribute("src", slide.image);
      img.setAttribute("alt", slide.imageAlt || slide.title || "");
      imageFrag.appendChild(document.createComment(" field:image "));
      imageFrag.appendChild(img);
    }
    const textFrag = document.createDocumentFragment();
    textFrag.appendChild(document.createComment(" field:text "));
    if (slide.title) {
      const h3 = document.createElement("h3");
      h3.textContent = slide.title;
      textFrag.appendChild(h3);
    }
    if (slide.description) {
      const p = document.createElement("p");
      p.textContent = slide.description;
      textFrag.appendChild(p);
    }
    if (slide.capabilities.length) {
      const h4 = document.createElement("h4");
      h4.textContent = slide.featuresHeading || "Key Capabilities";
      textFrag.appendChild(h4);
      const ul = document.createElement("ul");
      slide.capabilities.forEach((c) => {
        const li = document.createElement("li");
        li.textContent = c;
        ul.appendChild(li);
      });
      textFrag.appendChild(ul);
    }
    const statsFrag = document.createDocumentFragment();
    if (slide.metrics.length) {
      statsFrag.appendChild(document.createComment(" field:stats "));
      const ul = document.createElement("ul");
      slide.metrics.forEach((m) => {
        const li = document.createElement("li");
        const strong = document.createElement("strong");
        strong.textContent = m.value;
        li.appendChild(strong);
        li.appendChild(document.createTextNode(" "));
        if (m.link) {
          const a = document.createElement("a");
          a.setAttribute("href", m.link);
          a.textContent = m.label;
          li.appendChild(a);
        } else {
          li.appendChild(document.createTextNode(m.label));
        }
        ul.appendChild(li);
      });
      statsFrag.appendChild(ul);
    }
    return [imageFrag, textFrag, statsFrag];
  }
  function parse3(element, { document }) {
    var _a, _b, _c;
    const card = element.querySelector(".capability-carousel-card");
    const domSlide = card ? {
      title: ((_a = (card.querySelector(".capability-carousel-content h3") || {}).textContent) == null ? void 0 : _a.trim()) || "",
      description: ((_b = (card.querySelector(".capability-carousel-content > p") || {}).textContent) == null ? void 0 : _b.trim()) || "",
      featuresHeading: ((_c = (card.querySelector(".capability-carousel-features h4") || {}).textContent) == null ? void 0 : _c.trim()) || "Key Capabilities",
      capabilities: [...card.querySelectorAll(".capability-carousel-features li")].map((li) => li.textContent.trim()),
      metrics: [...card.querySelectorAll(".carousel-metric")].map((m) => {
        var _a2, _b2;
        const a = m.querySelector("a[href]");
        return {
          value: ((_a2 = (m.querySelector(".carousel-metric-value") || {}).textContent) == null ? void 0 : _a2.trim()) || "",
          label: ((_b2 = (m.querySelector(".carousel-metric-label") || {}).textContent) == null ? void 0 : _b2.trim()) || "",
          link: a ? a.getAttribute("href") : ""
        };
      }),
      image: (card.querySelector(".capability-carousel-image img") || { getAttribute: () => "" }).getAttribute("src") || "",
      imageAlt: (card.querySelector(".capability-carousel-image img") || { getAttribute: () => "" }).getAttribute("alt") || ""
    } : null;
    let origin = "";
    const absLink = element.querySelector('a[href^="http"]');
    if (absLink) {
      try {
        origin = new URL(absLink.getAttribute("href")).origin;
      } catch (e) {
      }
    }
    if (!origin) {
      try {
        const loc = document.defaultView && document.defaultView.location;
        if (loc && /^https?:/.test(loc.protocol)) origin = loc.origin;
      } catch (e) {
      }
    }
    const offerings = readStashedOfferings(element, domSlide && domSlide.title) || readFlightOfferings(document, domSlide && domSlide.title);
    let slides = [];
    if (offerings) {
      const unflight = (v) => {
        const str = String(v || "").trim();
        return str.startsWith("$$") ? str.slice(1) : str;
      };
      slides = offerings.map((o) => {
        const title = unflight(o.title);
        if (domSlide && title === domSlide.title) return domSlide;
        return {
          title,
          description: unflight(o.description),
          featuresHeading: domSlide && domSlide.featuresHeading || "Key Capabilities",
          capabilities: (o.capabilities || []).map(unflight).filter(Boolean),
          metrics: (o.metrics || []).map((m) => ({
            value: unflight(m.value),
            label: unflight(m.label),
            link: absolutize(m.link, origin)
          })),
          image: o.image || "",
          imageAlt: title
        };
      });
    } else if (domSlide) {
      slides = [domSlide];
    }
    const cells = slides.map((s) => buildRow(document, s));
    const block = WebImporter.Blocks.createBlock(document, { name: "carousel-services", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-partners.js
  function parse4(element, { document }) {
    const categories = [...element.querySelectorAll(":scope > .platform-category-card")];
    const cells = [];
    categories.forEach((category) => {
      const title = category.querySelector(".platform-category-title");
      const desc = category.querySelector(".platform-category-desc");
      const textFrag = document.createDocumentFragment();
      textFrag.appendChild(document.createComment(" field:text "));
      if (title) {
        const h4 = document.createElement("h4");
        h4.textContent = title.textContent.trim();
        textFrag.appendChild(h4);
      }
      if (desc) {
        const p = document.createElement("p");
        p.textContent = desc.textContent.trim();
        textFrag.appendChild(p);
      }
      cells.push([textFrag, ""]);
      category.querySelectorAll(".platform-card").forEach((card) => {
        const srcImg = card.querySelector("img");
        if (!srcImg) return;
        const img = document.createElement("img");
        img.setAttribute("src", srcImg.getAttribute("src"));
        img.setAttribute("alt", srcImg.getAttribute("alt") || "");
        const imageFrag = document.createDocumentFragment();
        imageFrag.appendChild(document.createComment(" field:image "));
        imageFrag.appendChild(img);
        const srcLink = card.closest("a[href]") || card.querySelector("a[href]");
        let linkCell = "";
        if (srcLink) {
          const linkFrag = document.createDocumentFragment();
          linkFrag.appendChild(document.createComment(" field:link "));
          const a = document.createElement("a");
          a.setAttribute("href", srcLink.getAttribute("href"));
          a.textContent = srcLink.getAttribute("href");
          linkFrag.appendChild(a);
          linkCell = linkFrag;
        }
        cells.push([imageFrag, linkCell]);
      });
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-partners", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/email-signup.js
  function parse5(element, { document }) {
    const input = element.querySelector('input[type="email"], input');
    const button = element.querySelector('button[type="submit"], button, input[type="submit"]');
    const form = element.querySelector("form");
    const placeholder = input && input.getAttribute("placeholder") || "";
    const label = button ? button.textContent.trim() || button.getAttribute("value") || "" : "";
    const action = form && form.getAttribute("action");
    const connect = document.querySelector("section#connect, #connect");
    const target = action || (connect ? "#connect" : "");
    const cells = [];
    const placeholderFrag = document.createDocumentFragment();
    if (placeholder) {
      placeholderFrag.appendChild(document.createComment(" field:placeholder "));
      placeholderFrag.appendChild(document.createTextNode(placeholder));
    }
    cells.push([placeholderFrag]);
    const labelFrag = document.createDocumentFragment();
    if (label) {
      labelFrag.appendChild(document.createComment(" field:label "));
      labelFrag.appendChild(document.createTextNode(label));
    }
    cells.push([labelFrag]);
    const linkFrag = document.createDocumentFragment();
    if (target) {
      linkFrag.appendChild(document.createComment(" field:link "));
      const a = document.createElement("a");
      a.setAttribute("href", target);
      a.textContent = label || target;
      linkFrag.appendChild(a);
    }
    cells.push([linkFrag]);
    const block = WebImporter.Blocks.createBlock(document, { name: "email-signup", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-stats.js
  function parse6(element, { document }) {
    const items = [...element.querySelectorAll(":scope > .impact-metric-item")];
    const cells = [];
    const textCell = (field, value) => {
      const frag = document.createDocumentFragment();
      if (value) {
        frag.appendChild(document.createComment(` field:${field} `));
        frag.appendChild(document.createTextNode(value));
      }
      return frag;
    };
    items.forEach((item) => {
      var _a, _b, _c;
      const value = ((_a = (item.querySelector(".impact-number") || {}).textContent) == null ? void 0 : _a.trim()) || "";
      const suffix = ((_b = (item.querySelector(".impact-suffix") || {}).textContent) == null ? void 0 : _b.trim()) || "";
      const label = ((_c = (item.querySelector(".impact-label") || {}).textContent) == null ? void 0 : _c.trim()) || "";
      cells.push([textCell("value", value), textCell("suffix", suffix), textCell("label", label)]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-stats", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-insights.js
  function parse7(element, { document }) {
    const slides = [...element.querySelectorAll(":scope > .rc-slide")];
    const cells = [];
    slides.forEach((slide) => {
      const card = slide.querySelector(".resource-card") || slide;
      const link = card.querySelector("a.resource-card-link[href], a[href]");
      const href = link ? link.getAttribute("href") : "";
      const srcImg = card.querySelector(".resource-card-image img, img");
      const tag = card.querySelector(".resource-type-badge");
      const title = card.querySelector(".resource-card-title, h3");
      const excerpt = card.querySelector(".resource-card-excerpt");
      const readMore = card.querySelector(".resource-card-readmore");
      const imageFrag = document.createDocumentFragment();
      if (srcImg) {
        const img = document.createElement("img");
        img.setAttribute("src", srcImg.getAttribute("src"));
        img.setAttribute("alt", srcImg.getAttribute("alt") || "");
        imageFrag.appendChild(document.createComment(" field:image "));
        imageFrag.appendChild(img);
      }
      const tagFrag = document.createDocumentFragment();
      if (tag && tag.textContent.trim()) {
        tagFrag.appendChild(document.createComment(" field:tag "));
        tagFrag.appendChild(document.createTextNode(tag.textContent.trim()));
      }
      const textFrag = document.createDocumentFragment();
      textFrag.appendChild(document.createComment(" field:text "));
      if (title) {
        const h3 = document.createElement("h3");
        h3.textContent = title.textContent.trim();
        textFrag.appendChild(h3);
      }
      if (excerpt) {
        const p = document.createElement("p");
        p.textContent = excerpt.textContent.trim();
        textFrag.appendChild(p);
      }
      if (href) {
        const p = document.createElement("p");
        const a = document.createElement("a");
        a.setAttribute("href", href);
        const ctaText = readMore ? readMore.textContent.replace(/[→\s]+$/, "").trim() : "";
        a.textContent = ctaText || "Read More";
        p.appendChild(a);
        textFrag.appendChild(p);
      }
      cells.push([imageFrag, tagFrag, textFrag]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-insights", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-profile.js
  function parse8(element, { document }) {
    const cards = [...element.querySelectorAll(":scope > .leader-card")];
    const section = element.closest("section[id]");
    const fallbackHref = section ? `#${section.id}` : "#connect";
    const cells = [];
    cards.forEach((card) => {
      const srcImg = card.querySelector(".leader-image-wrapper img, img");
      const name = card.querySelector(".leader-name, h3");
      const title = card.querySelector(".leader-title");
      const cta = card.querySelector(".leader-contact-link, a[href], button");
      const imageFrag = document.createDocumentFragment();
      if (srcImg) {
        const img = document.createElement("img");
        img.setAttribute("src", srcImg.getAttribute("src"));
        img.setAttribute("alt", srcImg.getAttribute("alt") || "");
        imageFrag.appendChild(document.createComment(" field:image "));
        imageFrag.appendChild(img);
      }
      const textFrag = document.createDocumentFragment();
      textFrag.appendChild(document.createComment(" field:text "));
      if (name) {
        const h3 = document.createElement("h3");
        h3.textContent = name.textContent.trim();
        textFrag.appendChild(h3);
      }
      if (title) {
        const p = document.createElement("p");
        p.textContent = title.textContent.trim();
        textFrag.appendChild(p);
      }
      if (cta) {
        const ctaText = cta.textContent.replace(/[→\s]+$/, "").trim();
        if (ctaText) {
          const p = document.createElement("p");
          const a = document.createElement("a");
          a.setAttribute("href", cta.getAttribute("href") || fallbackHref);
          a.textContent = ctaText;
          p.appendChild(a);
          textFrag.appendChild(p);
        }
      }
      cells.push([imageFrag, textFrag]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-profile", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/gspann-cleanup.js
  var CATALOG_RULES = ['[role="dialog"]'];
  var CATALOG_LISTED_PAGES = ["https://www.gspann.com/services/digital-commerce"];
  function normalizeUrl(url) {
    if (!url) return "";
    try {
      const u = new URL(url);
      const path = u.pathname.replace(/\.html?$/, "").replace(/\/+$/, "") || "/";
      return `${u.hostname.replace(/^www\./, "")}${path}`.toLowerCase();
    } catch (e) {
      return String(url).split(/[?#]/)[0].replace(/\/+$/, "").toLowerCase();
    }
  }
  function candidateUrls(document, payload) {
    const urls = [];
    const params = payload && payload.params || {};
    if (params.originalURL) urls.push(params.originalURL);
    if (payload && payload.url) urls.push(payload.url);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical && canonical.getAttribute("href")) urls.push(canonical.getAttribute("href"));
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl && ogUrl.getAttribute("content")) urls.push(ogUrl.getAttribute("content"));
    try {
      if (typeof window !== "undefined" && window.location) urls.push(window.location.href);
    } catch (e) {
    }
    return urls.map(normalizeUrl).filter(Boolean);
  }
  function findPageKey(keys, document, payload) {
    const candidates = candidateUrls(document, payload);
    return keys.find((k) => candidates.includes(normalizeUrl(k)));
  }
  function safeQueryAll(root, selector) {
    try {
      return [...root.querySelectorAll(selector)];
    } catch (e) {
      return [];
    }
  }
  function transform(hookName, element, payload) {
    const document = payload && payload.document || element.ownerDocument || element;
    const template = payload && payload.template || {};
    if (hookName === "beforeTransform") {
      const pageCleanup = template.pageCleanup || {};
      const pageKey = findPageKey(Object.keys(pageCleanup), document, payload);
      if (pageKey) {
        (pageCleanup[pageKey] || []).forEach((selector) => {
          const matches = safeQueryAll(document, selector);
          if (matches.length === 1) matches[0].remove();
        });
      }
      const listedKey = findPageKey(CATALOG_LISTED_PAGES, document, payload);
      if (!listedKey) {
        CATALOG_RULES.forEach((rule) => {
          safeQueryAll(document, rule).forEach((el) => {
            if (el.isConnected && !el.closest("main")) el.remove();
          });
        });
      }
      safeQueryAll(document, "div.ch2").forEach((el) => {
        if (el.isConnected && !el.closest("main")) el.remove();
      });
      const carousel = document.querySelector("div.capability-carousel");
      if (carousel && !carousel.hasAttribute("data-excat-offerings")) {
        const re = /self\.__next_f\.push\(\[1,\s*"((?:[^"\\]|\\.)*)"\]\)/g;
        let flight = "";
        safeQueryAll(document, "script").forEach((script) => {
          const text = script.textContent || "";
          if (text.indexOf("__next_f") === -1) return;
          re.lastIndex = 0;
          let m = re.exec(text);
          while (m) {
            try {
              flight += JSON.parse(`"${m[1]}"`);
            } catch (e) {
            }
            m = re.exec(text);
          }
        });
        const found = [];
        const marker = '"offerings":[';
        let from = 0;
        let idx = flight.indexOf(marker, from);
        while (idx !== -1) {
          const start = idx + marker.length - 1;
          let depth = 0;
          let inStr = false;
          let end = -1;
          for (let i = start; i < flight.length; i += 1) {
            const ch = flight[i];
            if (inStr) {
              if (ch === "\\") i += 1;
              else if (ch === '"') inStr = false;
            } else if (ch === '"') inStr = true;
            else if (ch === "[") depth += 1;
            else if (ch === "]") {
              depth -= 1;
              if (depth === 0) {
                end = i;
                break;
              }
            }
          }
          if (end === -1) break;
          try {
            const arr = JSON.parse(flight.slice(start, end + 1));
            if (Array.isArray(arr) && arr.length && arr[0] && arr[0].title) found.push(arr);
          } catch (e) {
          }
          from = end + 1;
          idx = flight.indexOf(marker, from);
        }
        if (found.length) carousel.setAttribute("data-excat-offerings", JSON.stringify(found));
      }
    }
    if (hookName === "afterTransform") {
      WebImporter.DOMUtils.remove(element, [
        "nav.navbar",
        "footer.footer",
        "header",
        "div.mobile-menu-overlay",
        "div.mobile-menu-backdrop",
        "button.mobile-menu-toggle",
        "div.mobile-nav-actions",
        "a.skip-to-main",
        "div.ch2",
        // decorative divider inside #services; would otherwise open a spurious section
        "hr.capabilities-divider",
        // visually hidden SEO summaries (screen-reader only), not page content
        "section.ai-summary-section.sr-only",
        "section.key-takeaways-section.sr-only",
        "script",
        "noscript",
        "iframe",
        "style",
        "link"
      ]);
      element.querySelectorAll("[data-sanity-edit-target], [data-nscript], [data-nosnippet], [onclick]").forEach((el) => {
        el.removeAttribute("data-sanity-edit-target");
        el.removeAttribute("data-nscript");
        el.removeAttribute("data-nosnippet");
        el.removeAttribute("onclick");
      });
    }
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
  function transform2(hookName, element, payload) {
    const document = payload && payload.document || element.ownerDocument;
    const sections = payload && payload.template && payload.template.sections || [];
    if (sections.length < 2) return;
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
          if (el && el.parentNode) el.parentNode.insertBefore(meta, el.nextSibling);
        }
      }
      element.querySelectorAll(`hr[${MARKER}]`).forEach((hr) => hr.removeAttribute(MARKER));
    }
  }

  // tools/importer/import-service-landing.js
  var PAGE_TEMPLATE = {
    "name": "service-landing",
    "urls": [
      "https://www.gspann.com/services/digital-commerce"
    ],
    "description": "Service landing page with sub-navigation, hero banner, capability card grid with carousel detail, partner logo cards, email signup band, stat tiles, insights card slider and contact profile",
    "blocks": [
      {
        "name": "hero-service",
        "instances": [
          "section.service-hero"
        ],
        "pageInstances": {
          "https://www.gspann.com/services/digital-commerce": [
            "#main-content > section.service-hero.no-gradient"
          ]
        }
      },
      {
        "name": "cards-services",
        "instances": [
          "div.capabilities-flat-grid"
        ],
        "pageInstances": {
          "https://www.gspann.com/services/digital-commerce": [
            "#services > div > div.capabilities-flat-grid"
          ]
        }
      },
      {
        "name": "carousel-services",
        "instances": [
          "div.capability-carousel"
        ],
        "pageInstances": {
          "https://www.gspann.com/services/digital-commerce": [
            "#services > div > div.capability-carousel"
          ]
        }
      },
      {
        "name": "cards-partners",
        "instances": [
          "div.platforms-categories-wrapper"
        ],
        "pageInstances": {
          "https://www.gspann.com/services/digital-commerce": [
            "#platforms > div > div.platforms-categories-wrapper"
          ]
        }
      },
      {
        "name": "email-signup",
        "instances": [
          "section.cta-banner div.cta-banner-form-wrapper"
        ],
        "pageInstances": {
          "https://www.gspann.com/services/digital-commerce": [
            "#approach > div > div > div"
          ]
        }
      },
      {
        "name": "cards-stats",
        "instances": [
          "div.impact-metrics-grid"
        ],
        "pageInstances": {
          "https://www.gspann.com/services/digital-commerce": [
            "#results > div > div.impact-metrics-grid"
          ]
        }
      },
      {
        "name": "cards-insights",
        "instances": [
          "div.rc-track"
        ],
        "pageInstances": {
          "https://www.gspann.com/services/digital-commerce": [
            "#insights > div > div.rc-track"
          ]
        }
      },
      {
        "name": "cards-profile",
        "instances": [
          "div.leadership-grid"
        ],
        "pageInstances": {
          "https://www.gspann.com/services/digital-commerce": [
            "#connect > div > div.leadership-grid"
          ]
        }
      }
    ],
    "sections": [
      {
        "id": "sub-nav",
        "name": "sub-navigation",
        "selector": [
          "nav.secondary-nav"
        ],
        "style": "brand-gradient",
        "blocks": [],
        "defaultContent": [
          "nav.secondary-nav h2.secondary-nav-title",
          "nav.secondary-nav ul.anchor-menu"
        ]
      },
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
          "#services"
        ],
        "style": null,
        "blocks": [
          "cards-services",
          "carousel-services"
        ],
        "defaultContent": [
          "#services div.section-header > span",
          "#services div.section-header > h2",
          "#services div.section-header > p"
        ]
      },
      {
        "id": "platforms",
        "name": "technology-ecosystem",
        "selector": [
          "#platforms"
        ],
        "style": "light",
        "blocks": [
          "cards-partners"
        ],
        "defaultContent": [
          "#platforms div.section-header > span",
          "#platforms div.section-header > h2",
          "#platforms div.section-header > p"
        ]
      },
      {
        "id": "cta",
        "name": "cta-banner",
        "selector": [
          "section.cta-banner"
        ],
        "style": "dark-gradient",
        "blocks": [
          "email-signup"
        ],
        "defaultContent": [
          "section.cta-banner h2.cta-banner-title",
          "section.cta-banner p.cta-banner-subtitle"
        ]
      },
      {
        "id": "impact",
        "name": "impact",
        "selector": [
          "#results"
        ],
        "style": "light",
        "blocks": [
          "cards-stats"
        ],
        "defaultContent": [
          "#results div.section-header > span",
          "#results div.section-header > h2",
          "#results div.section-header > p"
        ]
      },
      {
        "id": "insights",
        "name": "insights",
        "selector": [
          "#insights"
        ],
        "style": "light",
        "blocks": [
          "cards-insights"
        ],
        "defaultContent": [
          "#insights div.rc-header"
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
          "cards-profile"
        ],
        "defaultContent": [
          "#connect div.section-header > span",
          "#connect div.section-header > h2"
        ]
      }
    ],
    "pageCleanup": {
      "https://www.gspann.com/services/digital-commerce": [
        "#ch2-dialog",
        "div.mobile-menu-overlay",
        "div.mobile-menu-backdrop",
        "div.ch2-settings.ch2-settings-scan"
      ]
    }
  };
  var parsers = {
    "hero-service": parse,
    "cards-services": parse2,
    "carousel-services": parse3,
    "cards-partners": parse4,
    "email-signup": parse5,
    "cards-stats": parse6,
    "cards-insights": parse7,
    "cards-profile": parse8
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
  var import_service_landing_default = {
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
  return __toCommonJS(import_service_landing_exports);
})();
