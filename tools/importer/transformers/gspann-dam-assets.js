/* eslint-disable */
/* global WebImporter */

/**
 * Localizes page assets into the training DAM folder, sorted by type:
 *   /content/dam/eds-training-2/sai-alakunta-training/images/<file>
 *   /content/dam/eds-training-2/sai-alakunta-training/videos/<file>
 *   /content/dam/eds-training-2/sai-alakunta-training/documents/<file>
 *
 * Runs at the very end of the import (hook "afterRules", after the importer's
 * image-URL rules have made every src absolute), rewrites img/video/source
 * src and document links, and records each { from, to } on
 * payload.params.damAssets so the import report lists what to download.
 */
const DAM_ROOT = '/content/dam/eds-training-2/sai-alakunta-training';
const IMAGE_EXT = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'avif'];
const VIDEO_EXT = ['mp4', 'webm', 'mov', 'm4v'];
const DOC_EXT = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'csv', 'txt', 'zip'];

function folderFor(ext, fallback) {
  if (IMAGE_EXT.includes(ext)) return 'images';
  if (VIDEO_EXT.includes(ext)) return 'videos';
  if (DOC_EXT.includes(ext)) return 'documents';
  return fallback;
}

function target(src, fallbackFolder) {
  let u;
  try {
    u = new URL(src, 'https://www.gspann.com/');
  } catch (e) {
    return null;
  }
  if (!/^https?:$/.test(u.protocol)) return null;
  if (u.pathname.startsWith(DAM_ROOT)) return null;
  // Next.js image proxy: use the wrapped asset
  if (/\/_next\/image$/.test(u.pathname) && u.searchParams.get('url')) {
    try { u = new URL(u.searchParams.get('url'), 'https://www.gspann.com/'); } catch (e) { return null; }
  }
  const raw = decodeURIComponent(u.pathname.split('/').pop() || '');
  const name = raw.toLowerCase().replace(/[^a-z0-9._-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
  const m = name.match(/\.([a-z0-9]+)$/);
  if (!m) return null;
  const folder = folderFor(m[1], fallbackFolder);
  if (!folder) return null;
  u.hash = '';
  // The CMS's SVG logos are raster images wrapped in SVG (often 50-400 KB), and
  // Edge Delivery refuses to publish SVGs over 40 KB. Take a 2x PNG from the
  // image CDN instead.
  if (folder === 'images' && m[1] === 'svg' && u.hostname === 'cdn.sanity.io') {
    u.search = '?fm=png&w=760';
    return { from: u.href, to: `${DAM_ROOT}/${folder}/${name.replace(/\.svg$/, '.png')}` };
  }
  return { from: u.href, to: `${DAM_ROOT}/${folder}/${name}` };
}

export default function transform(hookName, element, payload) {
  // beforeTransform / afterTransform: nothing to do; the importer's image-URL rules run after
  // afterTransform and would re-absolutize DAM paths, so the import script calls 'afterRules'.
  if (hookName === 'beforeTransform' || hookName === 'afterTransform') return;
  if (hookName !== 'afterRules') return;
  const params = (payload && payload.params) || {};
  params.damAssets = params.damAssets || [];
  const record = (t) => {
    if (!params.damAssets.some((a) => a.to === t.to)) params.damAssets.push(t);
  };

  element.querySelectorAll('img[src]').forEach((img) => {
    const t = target(img.getAttribute('src'), 'images');
    if (!t) return;
    img.setAttribute('src', t.to);
    img.removeAttribute('srcset');
    record(t);
  });
  element.querySelectorAll('picture source[srcset]').forEach((s) => s.remove());
  element.querySelectorAll('video[src], video source[src]').forEach((v) => {
    const t = target(v.getAttribute('src'), 'videos');
    if (!t) return;
    v.setAttribute('src', t.to);
    record(t);
  });
  element.querySelectorAll('a[href]').forEach((a) => {
    const t = target(a.getAttribute('href'), null);
    // only link targets that are files (documents, videos, images), never pages
    if (!t) return;
    a.setAttribute('href', t.to);
    record(t);
  });
}
