#!/usr/bin/env node
/* eslint-disable no-console */
/**
 * Downloads the assets the import localized (report field `damAssets`) into the
 * local DAM folder: content/content/dam/eds-training-2/sai-alakunta-training/
 * {images,videos,documents}/. Existing files are kept.
 *
 * Usage: node tools/importer/download-dam-assets.js [reportsDir]
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const REPORTS = path.resolve(process.argv[2] || path.join(ROOT, 'tools/importer/reports'));
const DAM_ROOT = '/content/dam/eds-training-2/sai-alakunta-training/';
const MAX_BYTES = 50 * 1024 * 1024;

function reports(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return reports(p);
    return e.name.endsWith('.report.json') ? [p] : [];
  });
}

async function main() {
  const assets = new Map();
  reports(REPORTS).forEach((f) => {
    let r;
    try { r = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return; }
    let list = r.damAssets || (r.report && r.report.damAssets);
    if (typeof list === 'string') { try { list = JSON.parse(list); } catch (e) { list = []; } }
    (list || []).forEach((a) => {
      if (a && typeof a.to === 'string' && a.to.startsWith(DAM_ROOT) && !a.to.includes('..')
        && /^https?:\/\//.test(a.from)) assets.set(a.to, a.from);
    });
  });
  let ok = 0; let kept = 0; let failed = 0;

  // Downloads one asset into the local DAM folder; files already there are kept.
  const download = async (to, from) => {
    const file = path.join(ROOT, 'content', to);
    if (!file.startsWith(path.join(ROOT, 'content', DAM_ROOT))) {
      failed += 1;
      return;
    }
    if (fs.existsSync(file) && fs.statSync(file).size > 0) {
      kept += 1;
      return;
    }
    try {
      const res = await fetch(from, { headers: { 'User-Agent': 'Mozilla/5.0 (asset migration)' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length > MAX_BYTES) throw new Error('too large');
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, buf);
      ok += 1;
    } catch (e) {
      failed += 1;
      console.error(`✗ ${from} -> ${to}: ${e.message}`);
    }
  };

  // one download at a time, in order
  await [...assets].reduce(
    (previous, [to, from]) => previous.then(() => download(to, from)),
    Promise.resolve(),
  );

  console.log(JSON.stringify({
    assets: assets.size, downloaded: ok, kept, failed,
  }));
  if (failed) process.exitCode = 1;
}

main();
