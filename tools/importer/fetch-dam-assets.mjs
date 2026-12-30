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
const contentDir = resolve(root, 'content');
const DAM_PREFIX = '/content/dam/eds-traning/';

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return walk(p);
    return name.endsWith('.report.json') ? [p] : [];
  });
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
walk(reportsDir).forEach((file) => {
  const report = JSON.parse(readFileSync(file, 'utf8'));
  assetsOf(report).forEach((map) => {
    Object.entries(map)
      .filter(([dam]) => dam.startsWith(DAM_PREFIX))
      .forEach(([dam, src]) => {
        if (wanted.has(dam) && wanted.get(dam) !== src) {
          conflicts.push({ dam, a: wanted.get(dam), b: src });
        } else {
          wanted.set(dam, src);
        }
      });
  });
});

async function download(dam, src) {
  const target = resolve(root, 'content', `.${dam}`);
  if (!target.startsWith(contentDir)) return { status: 'failed', dam, error: 'bad path' };
  if (existsSync(target) && !force) return { status: 'kept' };
  try {
    const res = await fetch(src, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; site-migration)' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, buf);
    return { status: 'fetched' };
  } catch (e) {
    return {
      status: 'failed', dam, src, error: e.message,
    };
  }
}

// Download one asset at a time (sequential promise chain) to stay gentle on the source CDN.
const results = await [...wanted].reduce(
  (chain, [dam, src]) => chain.then(async (acc) => [...acc, await download(dam, src)]),
  Promise.resolve([]),
);

const fetched = results.filter((r) => r.status === 'fetched').length;
const kept = results.filter((r) => r.status === 'kept').length;
const failed = results
  .filter((r) => r.status === 'failed')
  .map(({ status, ...rest }) => rest);

// eslint-disable-next-line no-console -- CLI output
console.log(JSON.stringify({
  assets: wanted.size, fetched, kept, failed, conflicts,
}, null, 2));
process.exitCode = failed.length || conflicts.length ? 1 : 0;
