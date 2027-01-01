import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as esbuild from 'esbuild';

const root = process.cwd();
const checkDist = process.argv.includes('--dist');

function fail(msg) {
  console.error(`[audit:data] FAIL — ${msg}`);
  process.exit(1);
}

const srcDir = path.join(root, 'src');
function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
  }
  return out;
}

for (const file of walk(srcDir)) {
  const content = fs.readFileSync(file, 'utf8');
  if (content.includes('dangerouslySetInnerHTML')) fail(`dangerouslySetInnerHTML in ${file}`);
  if (/style=\{\{/.test(content)) fail(`inline style={{}} in ${file}`);
  if (/var\(--[^)]+\)\]\/\d+/.test(content)) fail(`dropped Tailwind var(--...)/opacity in ${file}`);
}

for (const coreFile of ['src/data/trackables.ts', 'src/data/searchIndex.ts']) {
  const content = fs.readFileSync(path.join(root, coreFile), 'utf8');
  const staticImportRe =
    /^import\s+(?!type\b).*from\s+['"]\.\/(espersData|synthesisData|achievementsData|encyclopediaData)['"]/m;
  if (staticImportRe.test(content)) fail(`Static import of lazy data in ${coreFile}`);
}

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ff12rw-audit-data-'));
const outfile = path.join(tempDir, 'bundle.mjs');

try {
  await esbuild.build({
    stdin: {
      contents: `
        export * from './src/data/walkthroughData.ts';
        export * from './src/data/missionsData.ts';
        export * from './src/data/leadersData.ts';
        export * from './src/data/espersData.ts';
        export * from './src/data/synthesisData.ts';
        export * from './src/data/achievementsData.ts';
        export * from './src/data/encyclopediaData.ts';
        export * from './src/data/trackables.ts';
      `,
      resolveDir: root,
      loader: 'ts',
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile,
    logLevel: 'silent',
  });

  const mod = await import(pathToFileURL(outfile).href);
  const errors = [];
  const idSet = new Set();
  const safeIdRe = /^[a-z0-9][a-z0-9_-]{0,63}$/;

  for (const item of mod.TRACKABLE_ITEMS) {
    if (!item.id || !item.label) errors.push('Empty trackable');
    if (!safeIdRe.test(item.id)) errors.push(`ID violates Firestore regex: ${item.id}`);
    if (idSet.has(item.id)) errors.push(`Duplicate ID: ${item.id}`);
    idSet.add(item.id);
  }

  if (mod.SIDE_MISSIONS.length !== 36) errors.push(`Expected 36 Noticeboard missions, got ${mod.SIDE_MISSIONS.length}`);
  if (mod.STORY_MISSIONS_REF.length !== 46) errors.push(`Expected 46 Story missions (M01-M45 + Final), got ${mod.STORY_MISSIONS_REF.length}`);
  if (mod.MIDLIGHT_FLOORS.length !== 10) errors.push(`Expected 10 Midlight's Deep floors, got ${mod.MIDLIGHT_FLOORS.length}`);
  if (mod.BESTIARY_ENTRIES.length < 120) errors.push(`Expected >=120 Bestiary entries, got ${mod.BESTIARY_ENTRIES.length}`);
  const bestiaryIds = new Set();
  const bestiaryNormNames = new Set();
  for (const b of mod.BESTIARY_ENTRIES) {
    if (bestiaryIds.has(b.id)) errors.push(`Duplicate Bestiary ID: ${b.id}`);
    bestiaryIds.add(b.id);
    const norm = b.name.trim().toLowerCase();
    if (bestiaryNormNames.has(norm)) errors.push(`Duplicate Bestiary name: ${b.name}`);
    bestiaryNormNames.add(norm);
  }
  for (const dataFile of walk(path.join(srcDir, 'data'))) {
    const raw = fs.readFileSync(dataFile, 'utf8');
    if (/\bAdamant Ore\b/i.test(raw)) errors.push(`Deprecated material spelling "Adamant Ore" (use "Adamantite") in ${dataFile}`);
  }
  if (mod.PLAYABLE_LEADERS.length !== 9) errors.push(`Expected 9 permanent leaders, got ${mod.PLAYABLE_LEADERS.length}`);
  if (mod.RANK3_ESPERS.length !== 19) errors.push(`Expected 19 Rank III Espers, got ${mod.RANK3_ESPERS.length}`);
  if (mod.RANK3_ESPERS.length + mod.RANK1_AND_2_ESPERS.length !== 51) {
    errors.push(`Expected 51 total Espers, got ${mod.RANK3_ESPERS.length + mod.RANK1_AND_2_ESPERS.length}`);
  }
  if (mod.RECIPE_BOOKS.length !== 15) errors.push(`Expected 15 Recipe Books, got ${mod.RECIPE_BOOKS.length}`);
  if (mod.SKY_SALOON_MEMENTOS.length !== 14) errors.push(`Expected 14 Mementos, got ${mod.SKY_SALOON_MEMENTOS.length}`);

  const bestiaryNames = new Set(mod.BESTIARY_ENTRIES.map((b) => b.name));
  const renderedIds = new Set();
  for (const stop of mod.WALKTHROUGH_STOPS) {
    renderedIds.add(stop.id);
    if (!idSet.has(stop.id)) errors.push(`Stop missing from TRACKABLE_ITEMS: ${stop.id}`);
    for (const p of stop.pickups) {
      renderedIds.add(p.id);
      if (!idSet.has(p.id)) errors.push(`Pickup missing from TRACKABLE_ITEMS: ${p.id}`);
    }
    for (const enemy of stop.inlineEnemies) {
      if (!bestiaryNames.has(enemy)) errors.push(`Inline enemy not in BESTIARY_ENTRIES: ${enemy} (${stop.id})`);
    }
  }
  for (const arr of [
    mod.SIDE_MISSIONS,
    mod.MIDLIGHT_FLOORS,
    mod.FREE_BATTLE_SUMMARY,
    mod.RANK3_ESPERS,
    mod.RECIPE_BOOKS,
    mod.SKY_SALOON_MEMENTOS,
  ]) {
    for (const row of arr) {
      renderedIds.add(row.id);
      if (!idSet.has(row.id)) errors.push(`Dataset ID missing from TRACKABLE_ITEMS: ${row.id}`);
    }
  }
  for (const item of mod.TRACKABLE_ITEMS) {
    if (!renderedIds.has(item.id)) errors.push(`Orphaned trackable ID: ${item.id}`);
  }

  if (errors.length > 0) fail(errors.join('\n'));

  if (checkDist) {
    const distAssets = path.join(root, 'dist', 'assets');
    if (!fs.existsSync(distAssets)) fail('dist/assets missing');
    const files = fs.readdirSync(distAssets);
    const indexHtml = fs.readFileSync(path.join(root, 'dist', 'index.html'), 'utf8');
    for (const chunkPrefix of [
      'espers-data',
      'synthesis-data',
      'achievements-data',
      'encyclopedia-reference',
      'firebase',
    ]) {
      if (!files.some((f) => f.startsWith(chunkPrefix) && f.endsWith('.js'))) {
        fail(`Expected lazy chunk "${chunkPrefix}-*.js" missing`);
      }
      if (indexHtml.includes(`assets/${chunkPrefix}-`)) {
        fail(`Lazy chunk "${chunkPrefix}" leaked into dist/index.html!`);
      }
    }
    if (
      indexHtml.includes('__CSP__') ||
      indexHtml.includes("'unsafe-inline'") ||
      indexHtml.includes('*.firebaseapp.com') ||
      !indexHtml.includes("style-src 'self'") ||
      !indexHtml.includes("font-src 'self'")
    ) {
      fail('dist/index.html failed strict production CSP audit');
    }
  }

  console.log(
    `[audit:data] PASS — ${mod.ALL_TRACKABLE_IDS.length} canonical UI-verified trackables, ${mod.WALKTHROUGH_STOPS.length} stops, 36 Noticeboard Missions, 10 Midlight's Deep floors, 9 Leaders, 51 Espers (19 R3), 15 Recipe Books, 14 Mementos, ${mod.BESTIARY_ENTRIES.length} Bestiary, 0 inline styles, 0 dropped Tailwind tints.`,
  );
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}
