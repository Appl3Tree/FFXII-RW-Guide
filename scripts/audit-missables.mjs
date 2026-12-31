import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as esbuild from 'esbuild';

const root = process.cwd();
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ff12rw-audit-miss-'));
const outfile = path.join(tempDir, 'bundle.mjs');

try {
  await esbuild.build({
    stdin: {
      contents: `
        export * from './src/data/walkthroughData.ts';
        export * from './src/data/missionsData.ts';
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

  const { WALKTHROUGH_STOPS, SIDE_MISSIONS } = await import(pathToFileURL(outfile).href);
  const errors = [];
  let maxOrder = -1;
  for (const stop of WALKTHROUGH_STOPS) {
    if (stop.order <= maxOrder) errors.push(`Non-ascending stop order at ${stop.id}`);
    maxOrder = stop.order;
  }

  const missableIds = SIDE_MISSIONS.filter((m) => m.missable).map((m) => m.id).sort();
  if (JSON.stringify(missableIds) !== JSON.stringify(['m53', 'm55', 'm59'])) {
    errors.push(`Expected exact 3 missable missions [m53, m55, m59], got ${JSON.stringify(missableIds)}`);
  }

  const ch6p1 = WALKTHROUGH_STOPS.find((s) => s.id === 'wt-06-ch6-part1');
  if (!ch6p1 || !ch6p1.cutoffWarning) {
    errors.push('Missing hard cutoff warning on wt-06-ch6-part1 before 6-5!');
  }

  if (errors.length > 0) {
    console.error('[audit:missables] FAIL —\n' + errors.join('\n'));
    process.exit(1);
  }
  console.log('[audit:missables] PASS — All stops monotonic and Ch. 6-5 hard cutoff for M53/M55/M59 verified.');
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}
