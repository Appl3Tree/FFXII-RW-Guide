import { describe, expect, it } from 'vitest';
import { computeProgressSnapshot, evaluateSecretGates } from '../src/lib/progressAndGate';
import type { TrackableItem } from '../src/data/trackables';

const SAMPLE: TrackableItem[] = [
  { id: 'wt-00-prologue', label: 'Prologue', category: 'walkthrough', chapterId: 'prologue' },
  { id: 'm53', label: 'M53', category: 'side-mission', chapterId: 'ch4', missable: true },
  { id: 'md-f10', label: 'Midlight F10', category: 'midlight', chapterId: 'midlight', editionOnly: 'na-eu' },
];

describe('FFXII-RW progressAndGate', () => {
  it('filters NA/EU-only Midlight items when editionMode is jp-2007', () => {
    const na = computeProgressSnapshot(SAMPLE, { m53: true }, 'na-eu');
    expect(na.total).toBe(3);
    expect(na.missablesCompleted).toBe(1);
    expect(na.missablesRemaining).toBe(0);

    const jp = computeProgressSnapshot(SAMPLE, { m53: true }, 'jp-2007');
    expect(jp.total).toBe(2);
    expect(jp.percent).toBe(50);
  });

  it('evaluates Ch. 6-5 missable gates accurately', () => {
    const res = evaluateSecretGates({ m53: true }, [
      { id: 'g53', label: 'M53', requiredIds: ['m53'] },
      { id: 'g55', label: 'M55', requiredIds: ['m55'] },
    ]);
    expect(res[0].satisfied).toBe(true);
    expect(res[1].satisfied).toBe(false);
  });
});
