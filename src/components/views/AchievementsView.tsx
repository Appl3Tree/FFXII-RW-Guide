import { useEffect, useMemo, useState } from 'react';
import {
  RETROACHIEVEMENTS_SUMMARY,
  SKY_SALOON_MEMENTOS,
} from '../../data/achievementsData';
import type { MementoEntry } from '../../types/guide';
import { SpoilerText } from '../ui/SpoilerText';

interface AchievementsViewProps {
  checked: Record<string, boolean>;
  onToggle: (id: string) => void;
  spoilerSafe: boolean;
  focusRequest?: { id: string; seq: number } | null;
  onClearFocus?: () => void;
}

const CATS: ('All' | MementoEntry['category'])[] = [
  'All',
  'Flowers',
  'Fountains',
  'Statues',
  'Crests',
];

export function AchievementsView({
  checked,
  onToggle,
  spoilerSafe,
  focusRequest,
  onClearFocus,
}: AchievementsViewProps) {
  const [cat, setCat] = useState<'All' | MementoEntry['category']>('All');

  useEffect(() => {
    if (!focusRequest) return;
    const id = focusRequest.id;
    setCat('All');
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      onClearFocus?.();
    }, 100);
    return () => window.clearTimeout(timer);
  }, [focusRequest, onClearFocus]);

  const filtered = useMemo(
    () => SKY_SALOON_MEMENTOS.filter((m) => cat === 'All' || m.category === cat),
    [cat],
  );
  const doneCount = SKY_SALOON_MEMENTOS.filter((m) => checked[m.id]).length;

  return (
    <div className="space-y-5">
      <div className="rw-card rounded-2xl p-5">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-auracite)]">
          Filo’s Sky Saloon Mementos &amp; Nintendo DS RetroAchievements Set
        </p>
        <h1 className="font-display text-xl font-bold text-[var(--ink-primary)]">
          All 14 Sky Saloon Mementos ({doneCount}/14) &amp; RetroAchievements
        </h1>

        <div id="ra-summary" className="rw-callout-auracite mt-3 rounded-xl p-3.5 text-xs text-[var(--ink-primary)]">
          <p className="font-bold">
            Nintendo DS RetroAchievements Set #{RETROACHIEVEMENTS_SUMMARY.gameId}:{' '}
            {RETROACHIEVEMENTS_SUMMARY.totalAchievements} Achievements /{' '}
            {RETROACHIEVEMENTS_SUMMARY.totalPoints} pts ({RETROACHIEVEMENTS_SUMMARY.missableCount}{' '}
            Missable)
          </p>
          <p className="mt-1 text-[var(--ink-secondary)]">
            {RETROACHIEVEMENTS_SUMMARY.editionNote}
          </p>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {CATS.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                cat === c
                  ? 'tab-pill-active'
                  : 'border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink-secondary)]'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {filtered.map((m) => (
          <div
            key={m.id}
            id={m.id}
            className={`rw-card flex items-start gap-3 rounded-2xl p-4 text-xs ${
              m.missable ? 'border-[var(--accent-danger)]' : ''
            }`}
          >
            <input
              id={`chk-${m.id}`}
              type="checkbox"
              checked={checked[m.id] === true}
              onChange={() => onToggle(m.id)}
              className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[var(--accent-auracite)]"
            />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor={`chk-${m.id}`}
                  className="cursor-pointer font-display text-sm font-bold text-[var(--ink-primary)]"
                >
                  {m.title} — {m.mementoName}
                </label>
                <div className="flex items-center gap-1.5">
                  {m.missable && (
                    <span className="rw-badge-danger rounded px-2 py-0.5 font-mono text-[9.5px] font-bold">
                      MISSABLE (M53/55/59)
                    </span>
                  )}
                  <span className="rw-badge-brass rounded px-2 py-0.5 font-mono text-[10px]">
                    {m.category}
                  </span>
                </div>
              </div>
              <p className="text-[var(--ink-primary)]">
                <SpoilerText text={m.requirement} spoilerSafe={spoilerSafe} />
              </p>
              <p className="text-[11px] text-[var(--ink-secondary)]">
                <SpoilerText text={m.tip} spoilerSafe={spoilerSafe} />
              </p>
            </div>
          </div>
        ))}
      </div>

      <section className="rw-card rounded-2xl p-5 text-xs">
        <h2 className="font-display text-base font-bold text-[var(--ink-primary)]">
          Key RetroAchievements Mastery Highlights (Set #{RETROACHIEVEMENTS_SUMMARY.gameId})
        </h2>
        <div className="mt-3 grid gap-2.5 md:grid-cols-2">
          {RETROACHIEVEMENTS_SUMMARY.highlights.map((h) => (
            <div
              key={h.name}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[var(--ink-primary)]">{h.name}</span>
                <span className="font-mono text-[11px] font-bold text-[var(--accent-brass)]">
                  {h.points} pts
                </span>
              </div>
              <p className="mt-1 text-[var(--ink-secondary)]">
                <SpoilerText text={h.requirement} spoilerSafe={spoilerSafe} />
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
