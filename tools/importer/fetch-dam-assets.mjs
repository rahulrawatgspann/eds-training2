#!/usr/bin/env node
/*
 * Fetch the assets the import scripts moved to the DAM.
 *
 *   node tools/importer/fetch-dam-assets.mjs [--force]
 *
 * Each import report (tools/importer/reports/**\/*.report.json) lists `assets`:
 * { "<DAM path>": "<source URL>" }. Every asset is downloaded to
 * content/<DAM path> (e.g. content/content/dam/eds-traning/images/x.png), which is
 * the local copy of AEM DAM /content/dam/eds-traning/{images,videos,documents}.
 * Existing files are kept unless --force is passed.
 */
import {
  existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const root = process.cwd();
const force = process.argv.includes('--force');
const reportsDir = join(root, 'tools/importer/reports');
const DAM_PREFIX = '/content/dam/eds-traning/';

function walk(dir, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (name.endsWith('.report.json')) out.push(p);
  }
  return out;
}

function assetsOf(report) {
  const list = [];
  const visit = (v) => {
    if (!v || typeof v !== 'object') return;
    if (typeof v.assets === 'string') {
      try { list.push(JSON.parse(v.assets)); } catch { /* ignore */ }
    } else if (v.assets && typeof v.assets === 'object') list.push(v.assets);
    Object.values(v).forEach((x) => { if (x && typeof x === 'object') visit(x); });
  };
  visit(report);
  return list;
}

const wanted = new Map();
const conflicts = [];
for (const file of walk(reportsDir)) {
  const report = JSON.parse(readFileSync(file, 'utf8'));
  for (const map of assetsOf(report)) {
    for (const [dam, src] of Object.entries(map)) {
      if (!dam.startsWith(DAM_PREFIX)) continue;
      if (wanted.has(dam) && wanted.get(dam) !== src) conflicts.push({ dam, a: wanted.get(dam), b: src });
      else wanted.set(dam, src);
    }
  }
}

let fetched = 0; let kept = 0; const failed = [];
for (const [dam, src] of wanted) {
  const target = resolve(root, 'content', `.${dam}`);
  if (!target.startsWith(resolve(root, 'content'))) { failed.push({ dam, error: 'bad path' }); continue; }
  if (existsSync(target) && !force) { kept += 1; continue; }
  try {
    // eslint-disable-next-line no-await-in-loop
    const res = await fetch(src, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; site-migration)' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    // eslint-disable-next-line no-await-in-loop
    const buf = Buffer.from(await res.arrayBuffer());
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, buf);
    fetched += 1;
  } catch (e) {
    failed.push({ dam, src, error: e.message });
  }
}

console.log(JSON.stringify({
  assets: wanted.size, fetched, kept, failed, conflicts,
}, null, 2));
process.exitCode = failed.length || conflicts.length ? 1 : 0;
