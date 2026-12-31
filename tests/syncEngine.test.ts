import { describe, expect, it } from 'vitest';
import { createDefaultState, MAX_NOTES_LENGTH } from '../src/lib/storage';
import { buildSyncConflict, mergeStates, statesDiffer } from '../src/lib/syncEngine';

describe('FFXII-RW syncEngine', () => {
  it('treats identical states as non-differing', () => {
    const a = createDefaultState();
    a.checked = { m53: true };
    const b = createDefaultState();
    b.checked = { m53: true };
    expect(statesDiffer(a, b)).toBe(false);
  });

  it('builds accurate disjoint diffs on conflict', () => {
    const local = createDefaultState();
    local.checked = { m53: true, m55: true };
    const cloud = createDefaultState();
    cloud.checked = { m55: true, m59: true };
    expect(statesDiffer(local, cloud)).toBe(true);
    const conflict = buildSyncConflict(local, cloud);
    expect(conflict.onlyLocalIds).toEqual(['m53']);
    expect(conflict.onlyCloudIds).toEqual(['m59']);
  });

  it('merges multi-byte notes cleanly within UTF-8 bounds with no broken surrogates', () => {
    const local = createDefaultState();
    local.checked = { m53: true };
    local.notes = '⛵'.repeat(6000);
    const cloud = createDefaultState();
    cloud.checked = { m59: true };
    cloud.notes = '✦'.repeat(6000);
    const merged = mergeStates(local, cloud);
    expect(merged.checked.m53).toBe(true);
    expect(merged.checked.m59).toBe(true);
    expect(new TextEncoder().encode(merged.notes).length).toBeLessThanOrEqual(MAX_NOTES_LENGTH);
    const last = merged.notes.charCodeAt(merged.notes.length - 1);
    expect(last < 0xd800 || last > 0xdbff).toBe(true);
  });
});
