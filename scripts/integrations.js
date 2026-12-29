/*
 * Third-party integrations (tag manager / consent), migrated from www.gspann.com.
 *
 * Loaders only run on the live hosts below. Localhost, *.aem.page and *.aem.live never count,
 * except local preview with ?integrations=check (used to verify the wiring without sending data).
 */
import { loadScript } from './aem.js';

// The live hostnames where tags may load. Edit this list when the production domain changes.
export const LIVE_HOSTS = ['www.gspann.com'];

const GTM_CONTAINER_ID = 'GTM-P6CT9RTJ';

const LOCAL_HOSTS = ['localhost', '127.0.0.1'];

function isCheckMode() {
  return LOCAL_HOSTS.includes(window.location.hostname)
    && new URLSearchParams(window.location.search).get('integrations') === 'check';
}

export function integrationsActive() {
  return LIVE_HOSTS.includes(window.location.hostname) || isCheckMode();
}

/* consent bus: the consent manager adapter reports granted / withdrawn categories */
const granted = new Set();
const listeners = {};

function gtag() {
  window.dataLayer = window.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

const ADS = ['ad_storage', 'ad_user_data', 'ad_personalization'];
const fields = (names, value) => Object.fromEntries(names.map((name) => [name, value]));

function consentModeUpdate(category, value) {
  if (category === 'analytics') gtag('consent', 'update', { analytics_storage: value });
  if (category === 'marketing') gtag('consent', 'update', fields(ADS, value));
}

export function grant(category) {
  if (granted.has(category)) return;
  granted.add(category);
  consentModeUpdate(category, 'granted');
  (listeners[category] || []).splice(0).forEach((fn) => fn());
}

export function withdraw(category) {
  if (!granted.has(category)) return;
  granted.delete(category);
  consentModeUpdate(category, 'denied');
  // a loaded tag can't be unloaded: start again in the denied state
  window.location.reload();
}

export function onConsent(category, fn) {
  if (granted.has(category)) fn();
  else (listeners[category] = listeners[category] || []).push(fn);
}

/*
 * The source uses a consent manager (CookieHub) that is not wired yet, so nothing grants consent
 * on the live site: Google Consent Mode stays at its denied defaults until it is connected
 * (call grant('analytics') / grant('marketing') and withdraw(...) from its callbacks).
 */
function loadGtm() {
  window.dataLayer = window.dataLayer || [];
  gtag('consent', 'default', { analytics_storage: 'denied', ...fields(ADS, 'denied') });
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  loadScript(`https://www.googletagmanager.com/gtm.js?id=${GTM_CONTAINER_ID}`, { async: '' });
}

export function loadIntegrations() {
  if (!integrationsActive()) return;
  if (isCheckMode()) {
    window.excatIntegrations = {
      grantConsent: () => ['necessary', 'analytics', 'marketing', 'preferences'].forEach(grant),
    };
  }
  // the source loads GTM before consent (Consent Mode holds its tags back)
  loadGtm();
}
