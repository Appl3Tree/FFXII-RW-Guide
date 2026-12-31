import type { ChapterId, EditionMode } from '../types/guide';
import type { TrackableCategory, TrackableItem } from '../data/trackables';

export interface ProgressSnapshot {
  completed: number;
  total: number;
  percent: number;
  missablesCompleted: number;
  missablesTotal: number;
  missablesRemaining: number;
  byCategory: Record<TrackableCategory, { completed: number; total: number; percent: number }>;
  byChapter: Record<ChapterId, { completed: number; total: number; percent: number }>;
}

const CATEGORIES: TrackableCategory[] = [
  'walkthrough',
  'side-mission',
  'midlight',
  'esper',
  'recipe-book',
  'memento',
];

const CHAPTERS: ChapterId[] = [
  'prologue',
  'ch1',
  'ch2',
  'ch3',
  'ch4',
  'ch5',
  'ch6',
  'ch7',
  'ch8',
  'ch9',
  'ch10',
  'midlight',
];

export function itemAppliesToEdition(item: TrackableItem, edition: EditionMode): boolean {
  if (!item.editionOnly) return true;
  return edition === item.editionOnly;
}

export function computeProgressSnapshot(
  items: TrackableItem[],
  checked: Record<string, boolean>,
  edition: EditionMode,
): ProgressSnapshot {
  const active = items.filter((item) => itemAppliesToEdition(item, edition));
  const byCategory = {} as ProgressSnapshot['byCategory'];
  for (const c of CATEGORIES) byCategory[c] = { completed: 0, total: 0, percent: 0 };

  const byChapter = {} as ProgressSnapshot['byChapter'];
  for (const ch of CHAPTERS) byChapter[ch] = { completed: 0, total: 0, percent: 0 };

  let completed = 0;
  let missablesCompleted = 0;
  let missablesTotal = 0;

  for (const item of active) {
    const done = checked[item.id] === true;
    if (done) completed += 1;
    byCategory[item.category].total += 1;
    if (done) byCategory[item.category].completed += 1;

    if (item.chapterId) {
      byChapter[item.chapterId].total += 1;
      if (done) byChapter[item.chapterId].completed += 1;
    }
    if (item.missable) {
      missablesTotal += 1;
      if (done) missablesCompleted += 1;
    }
  }

  for (const c of CATEGORIES) {
    const b = byCategory[c];
    b.percent = b.total > 0 ? Math.round((b.completed / b.total) * 100) : 0;
  }
  for (const ch of CHAPTERS) {
    const b = byChapter[ch];
    b.percent = b.total > 0 ? Math.round((b.completed / b.total) * 100) : 0;
  }

  return {
    completed,
    total: active.length,
    percent: active.length > 0 ? Math.round((completed / active.length) * 100) : 0,
    missablesCompleted,
    missablesTotal,
    missablesRemaining: Math.max(0, missablesTotal - missablesCompleted),
    byCategory,
    byChapter,
  };
}

export interface SecretGateStatus {
  id: string;
  label: string;
  satisfied: boolean;
}

export function evaluateSecretGates(
  checked: Record<string, boolean>,
  gates: { id: string; label: string; requiredIds: string[] }[],
): SecretGateStatus[] {
  return gates.map((g) => ({
    id: g.id,
    label: g.label,
    satisfied: g.requiredIds.every((id) => checked[id] === true),
  }));
}
