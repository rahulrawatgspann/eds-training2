import { loadSection } from '../../scripts/aem.js';

function normalizeId(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function isAuthoringMode() {
  return Boolean(document.querySelector('[data-aue-resource]'));
}

function getUniqueId(label, usedIds) {
  const baseId = normalizeId(label) || `tab-${usedIds.size + 1}`;
  const count = usedIds.get(baseId) || 0;
  usedIds.set(baseId, count + 1);
  return count ? `${baseId}-${count + 1}` : baseId;
}

function getExternalTarget(section) {
  const first = section.firstElementChild;
  if (!first || first.tagName !== 'P') return '';

  const anchor = first.firstElementChild;
  if (!anchor || anchor.tagName !== 'A') return '';

  const target = anchor.textContent.replace(/\u00a0/g, '').trim();
  return target.startsWith('/') || /^https?:\/\//i.test(target) ? target : '';
}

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
      element.rel = 'noopener';
    }
  } else {
    element.type = 'button';
    element.setAttribute('aria-controls', `${tab.id}-tabcontent`);
  }

  return element;
}

function reportLoadError(error) {
  // eslint-disable-next-line no-console
  console.error('Failed to load tab content', error);
}

/**
 * Decorates the tab block and its following sections marked with data-tabname.
 * @param {Element} block The tab block element
 */
export default function decorate(block) {
  const authoring = isAuthoringMode();
  const configRow = block.firstElementChild;
  const configCell = configRow?.firstElementChild;
  const configParagraphs = configCell
    ? [...configCell.querySelectorAll('p')].map((paragraph) => paragraph.textContent.trim().toLowerCase())
    : [];
  const layout = configParagraphs.includes('vertical') ? 'vertical' : 'horizontal';
  const scrollBehavior = configParagraphs.includes('scroll') ? 'scroll' : 'showhide';

  const hasConfig = configParagraphs.some(
    (value) => ['horizontal', 'vertical', 'showhide', 'scroll'].includes(value),
  );
  if (hasConfig) {
    configRow.remove();
  }

  const tabs = [];
  const usedIds = new Map();
  const parentSection = block.closest('.section');
  let section = parentSection ? parentSection.nextElementSibling : block.nextElementSibling;

  while (section) {
    const nextSection = section.nextElementSibling;
    // Read Tab Name from EDS or AEM Universal Editor
    const label = (
    section.dataset.tabname ||
    section.getAttribute('data-tabname') ||
    section.getAttribute('data-aue-label') ||
    ''
  ).trim();
    if (!label) break;

    const target = getExternalTarget(section);
    tabs.push({
      id: getUniqueId(label, usedIds),
      label,
      panel: target ? null : section,
      target,
      type: target ? 'external' : 'internal',
    });

    if (!authoring && target) section.remove();
    section = nextSection;
  }

  const root = document.createElement('div');
  root.className = 'tab-navigation-wrapper';
  if (layout === 'vertical') root.classList.add('tab-layout-vertical');

  const tabList = document.createElement('div');
  tabList.className = 'tab-list';
  tabList.setAttribute('role', 'tablist');
  tabList.setAttribute('aria-label', 'Content tabs navigation');
  tabList.setAttribute('aria-orientation', layout);

  const content = document.createElement('div');
  content.className = 'tab-content-wrapper';
  if (authoring) content.hidden = true;

  const initialTab = tabs[0];
  const setActiveTab = (activeTab, scrollToPanel = false) => {
    tabs.forEach((tab) => {
      const { element } = tab;
      const isActive = tab === activeTab;
      element.setAttribute('aria-selected', String(isActive));
      element.tabIndex = isActive ? 0 : -1;
      element.classList.toggle('active-tab', isActive);

      if (!tab.panel || authoring) return;
      if (scrollBehavior === 'scroll') {
        tab.panel.hidden = false;
        tab.panel.setAttribute('aria-hidden', 'false');
        if (isActive && scrollToPanel) {
          tab.panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      } else {
        tab.panel.hidden = !isActive;
        tab.panel.setAttribute('aria-hidden', String(!isActive));
      }
    });
  };

  tabs.forEach((tab) => {
    tab.element = createTabElement(tab);
    tabList.append(tab.element);

    if (tab.panel && !authoring) {
      tab.panel.classList.add('tab-panel');
      tab.panel.dataset.tabname = tab.id;
      tab.panel.id = `${tab.id}-tabcontent`;
      tab.panel.setAttribute('role', 'tabpanel');
      tab.panel.setAttribute('aria-labelledby', `${tab.id}-tab`);
      tab.panel.tabIndex = 0;
      content.append(tab.panel);
    }

    tab.element.addEventListener('click', (event) => {
      if (tab.type === 'external') return;
      event.preventDefault();
      setActiveTab(tab, scrollBehavior === 'scroll');
    });
  });

  tabList.addEventListener('keydown', (event) => {
    const tabElements = [...tabList.querySelectorAll('[role="tab"]')];
    const currentIndex = tabElements.indexOf(event.target.closest('[role="tab"]'));
    if (currentIndex < 0) return;

    let nextIndex = currentIndex;
    const forwardKey = layout === 'vertical' ? 'ArrowDown' : 'ArrowRight';
    const backwardKey = layout === 'vertical' ? 'ArrowUp' : 'ArrowLeft';
    if (event.key === forwardKey) nextIndex = (currentIndex + 1) % tabElements.length;
    else if (event.key === backwardKey) {
      nextIndex = (currentIndex - 1 + tabElements.length) % tabElements.length;
    } else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = tabElements.length - 1;
    else return;

    event.preventDefault();
    tabElements[nextIndex].focus();
    const nextTab = tabs.find((tab) => tab.element === tabElements[nextIndex]);
    setActiveTab(nextTab, scrollBehavior === 'scroll');
  });

  root.append(tabList, content);
  block.replaceChildren(root);
  if (initialTab) setActiveTab(initialTab);

  if (!authoring && content.childElementCount) {
    window.setTimeout(() => loadSection(root).catch(reportLoadError), 0);
  }
}
