import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as esbuild from 'esbuild';

const root = process.cwd();
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ff12rw-audit-search-'));
const outfile = path.join(tempDir, 'bundle.mjs');

try {
  await esbuild.build({
    entryPoints: [path.join(root, 'src/data/searchIndex.ts')],
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile,
    logLevel: 'silent',
  });

  const { CORE_SEARCH_DOCS, loadExtendedSearchDocs, mergeSearchDocs, searchDocs } = await import(
    pathToFileURL(outfile).href
  );
  const ext = await loadExtendedSearchDocs();
  const all = mergeSearchDocs(CORE_SEARCH_DOCS, ext);

  const queries = [
    'Anastasia',
    'The Trodden Past',
    'Rally to the Cause',
    'That Left Behind',
    'Bahamut',
    'Zodiark',
    'Gilgamesh',
    'Leviathan',
    'Ultima Weapon',
    'Embroidered Tippet',
    'Goblin Pouch',
    'Empyreal Crest',
    'Forbidden Grimoire',
    'Midlight',
  ];

  const failures = [];
  for (const q of queries) {
    if (searchDocs(all, q, 5, false).length === 0) failures.push(`Zero hits for: ${q}`);
  }

  for (const secret of ['Mydia', 'Velis', 'Feolthanos', 'Feolthanos Exultant', 'Feolthanos (True Form)', 'Yiazmat']) {
    const safeHits = searchDocs(all, secret, 5, true);
    if (safeHits.length > 0) {
      failures.push(`Spoiler leaked under spoilerSafe=true for "${secret}": ${safeHits[0].id}`);
    }
  }

  if (failures.length > 0) {
    console.error('[audit:search] FAIL —\n' + failures.join('\n'));
    process.exit(1);
  }
  console.log(`[audit:search] PASS — ${all.length} deduplicated search docs. All ${queries.length} veteran queries verified with 0 spoiler leaks.`);
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}
