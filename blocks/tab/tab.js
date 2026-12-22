import { loadSection } from '../../scripts/aem.js';

/**
 * Convert tab labels into valid HTML IDs.
 */
function normalizeId(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Detect AEM Universal Editor authoring mode.
 */
function isAuthoringMode() {
  return Boolean(document.querySelector('[data-aue-resource]'));
}

/**
 * Generate unique tab IDs.
 */
function getUniqueId(label, usedIds) {
  const baseId = normalizeId(label) || `tab-${usedIds.size + 1}`;
  const count = usedIds.get(baseId) || 0;

  usedIds.set(baseId, count + 1);

  return count ? `${baseId}-${count + 1}` : baseId;
}

/**
 * Read Tab Block authoring configuration.
 *
 * Supported fields:
 * - classes
 * - tab-options_Layout
 * - tab-options_ScrollBehavior
 */
function getTabConfig(block) {
  const configRow = block.firstElementChild;
  const configCell = configRow?.firstElementChild;

  const paragraphs = configCell
    ? [...configCell.querySelectorAll('p')]
      .map((p) => p.textContent.trim().toLowerCase())
    : [];

  const layout = paragraphs.includes('vertical')
    ? 'vertical'
    : 'horizontal';

  const scrollBehavior = paragraphs.includes('scroll')
    ? 'scroll'
    : 'showhide';

  const styleClasses = ['content-tabs', 'white-hover']
    .filter((style) => (
      block.classList.contains(style)
      || paragraphs.includes(style)
    ));

  const hasConfig = paragraphs.some((value) => (
    ['horizontal', 'vertical', 'showhide', 'scroll'].includes(value)
  ));

  if (hasConfig && configRow) {
    configRow.remove();
  }

  return {
    layout,
    scrollBehavior,
    styleClasses,
  };
}

/**
 * Get the tab name from the following Section.
 *
 * Supports:
 * - data-tabname
 * - data-aue-label
 */
function getTabName(section) {
  return (
    section.dataset.tabname
    || section.getAttribute('data-aue-label')
    || ''
  ).trim();
}

/**
 * Detect external tab links.
 */
function getExternalTarget(section) {
  const first = section.firstElementChild;

  if (!first || first.tagName !== 'P') return '';

  const anchor = first.firstElementChild;

  if (!anchor || anchor.tagName !== 'A') return '';

  const target = anchor.textContent
    .replace(/\u00a0/g, '')
    .trim();

  return target.startsWith('/')
    || /^https?:\/\//i.test(target)
    ? target
    : '';
}

/**
 * Create a tab button or external link.
 */
function createTabElement(tab) {
  const element = tab.type === 'external'
    ? document.createElement('a')
    : document.createElement('button');

  element.className = 'tab-item';
  element.id = `${tab.id}-tab`;
  element.setAttribute('role', 'tab');
  element.setAttribute('aria-selected', 'false');
  element.tabIndex = -1;
  element.textContent = tab.label;

  if (tab.type === 'external') {
    element.href = tab.target;

    if (/^https?:\/\//i.test(tab.target)) {
      element.target = '_blank';
      element.rel = 'noopener noreferrer';
    }
  } else {
    element.type = 'button';
    element.setAttribute(
      'aria-controls',
      `${tab.id}-tabcontent`,
    );
  }

  return element;
}

/**
 * Report errors while loading tab content.
 */
function reportLoadError(error) {
  // eslint-disable-next-line no-console
  console.error('Failed to load tab content:', error);
}

/**
 * Decorate the Tab Block.
 *
 * Content comes from consecutive Sections after
 * the Section containing the Tab Block.
 */
export default function decorate(block) {
  if (!block) return;

  const authoring = isAuthoringMode();

  const {
    layout,
    scrollBehavior,
    styleClasses,
  } = getTabConfig(block);

  const tabs = [];
  const usedIds = new Map();

  const parentSection = block.closest('.section');

  let section = parentSection
    ? parentSection.nextElementSibling
    : block.nextElementSibling;

  /**
   * Collect following Sections as tabs.
   */
  while (section && section.classList.contains('section')) {
    const nextSection = section.nextElementSibling;

    const label = getTabName(section);

    if (!label) break;

    const target = getExternalTarget(section);

    tabs.push({
      id: getUniqueId(label, usedIds),
      label,
      panel: target ? null : section,
      target,
      type: target ? 'external' : 'internal',
    });

    if (!authoring && target) {
      section.remove();
    }

    section = nextSection;
  }

  /**
   * Create main wrapper.
   */
  const root = document.createElement('div');

  root.className = 'tab-navigation-wrapper';

  styleClasses.forEach((style) => {
    root.classList.add(style);
  });

  if (layout === 'vertical') {
    root.classList.add('tab-layout-vertical');
  }

  if (scrollBehavior === 'scroll') {
    root.classList.add('tab-scroll');
  }

  /**
   * Create tab navigation.
   */
  const tabList = document.createElement('div');

  tabList.className = 'tab-list';

  tabList.setAttribute('role', 'tablist');
  tabList.setAttribute(
    'aria-label',
    'Content tabs navigation',
  );
  tabList.setAttribute('aria-orientation', layout);

  /**
   * Create content wrapper.
   */
  const content = document.createElement('div');

  content.className = 'tab-content-wrapper';

  // Keep content Sections in their original position
  // in Universal Editor so authors can edit them.
  if (authoring) {
    content.hidden = true;
  }

  /**
   * Activate selected tab.
   */
  const setActiveTab = (
    activeTab,
    scrollToPanel = false,
  ) => {
    tabs.forEach((tab) => {
      const { element } = tab;

      const isActive = tab === activeTab;

      element.setAttribute(
        'aria-selected',
        String(isActive),
      );

      element.tabIndex = isActive ? 0 : -1;

      element.classList.toggle(
        'active-tab',
        isActive,
      );

      if (!tab.panel) return;

      /**
       * Scroll behavior:
       * All panels remain visible.
       */
      if (scrollBehavior === 'scroll') {
        tab.panel.hidden = false;

        tab.panel.setAttribute(
          'aria-hidden',
          'false',
        );

        if (isActive && scrollToPanel) {
          tab.panel.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
          });
        }

        return;
      }

      /**
       * Show/Hide behavior:
       * Only selected tab content is visible.
       */
      tab.panel.hidden = !isActive;

      tab.panel.setAttribute(
        'aria-hidden',
        String(!isActive),
      );
    });
  };

  /**
   * Create tabs and panels.
   */
  tabs.forEach((tab) => {
    tab.element = createTabElement(tab);

    tabList.append(tab.element);

    /**
     * In preview/published mode, move the
     * content Sections into the Tab Block.
     *
     * In authoring mode, leave them in place.
     */
    if (tab.panel && !authoring) {
      tab.panel.classList.add('tab-panel');

      tab.panel.id = `${tab.id}-tabcontent`;

      tab.panel.setAttribute(
        'role',
        'tabpanel',
      );

      tab.panel.setAttribute(
        'aria-labelledby',
        `${tab.id}-tab`,
      );

      tab.panel.tabIndex = 0;

      content.append(tab.panel);
    }

    /**
     * Tab click handling.
     */
    tab.element.addEventListener('click', (event) => {
      if (tab.type === 'external') return;

      event.preventDefault();

      setActiveTab(
        tab,
        scrollBehavior === 'scroll',
      );
    });
  });

  /**
   * Keyboard accessibility.
   */
  tabList.addEventListener('keydown', (event) => {
    const tabElements = [
      ...tabList.querySelectorAll('[role="tab"]'),
    ];

    const currentIndex = tabElements.indexOf(
      event.target.closest('[role="tab"]'),
    );

    if (currentIndex < 0) return;

    let nextIndex = currentIndex;

    const forwardKey = layout === 'vertical'
      ? 'ArrowDown'
      : 'ArrowRight';

    const backwardKey = layout === 'vertical'
      ? 'ArrowUp'
      : 'ArrowLeft';

    if (event.key === forwardKey) {
      nextIndex = (currentIndex + 1) % tabElements.length;
    } else if (event.key === backwardKey) {
      nextIndex = (
        currentIndex - 1 + tabElements.length
      ) % tabElements.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = tabElements.length - 1;
    } else {
      return;
    }

    event.preventDefault();

    tabElements[nextIndex].focus();

    const nextTab = tabs.find(
      (tab) => tab.element === tabElements[nextIndex],
    );

    if (nextTab) {
      setActiveTab(
        nextTab,
        scrollBehavior === 'scroll',
      );
    }
  });

  /**
   * Render navigation and content.
   */
  root.append(tabList, content);

  block.replaceChildren(root);

  /**
   * Activate first tab by default.
   */
  if (tabs.length) {
    setActiveTab(tabs[0]);
  }

  /**
   * Load nested EDS blocks in preview/published mode.
   */
  if (!authoring && content.childElementCount) {
    window.setTimeout(() => {
      Promise.resolve(loadSection(root))
        .catch(reportLoadError);
    }, 0);
  }
}
