import { useEffect, useMemo, useState } from 'react';
import { CHAPTER_META } from '../../data/guideMeta';
import { WALKTHROUGH_STOPS } from '../../data/walkthroughData';
import { resolveSpoilerString } from '../../lib/spoilerText';
import type { BestiaryEntry, ChapterId, EditionMode, GuideMode } from '../../types/guide';
import { SpoilerText } from '../ui/SpoilerText';

interface WalkthroughViewProps {
  checked: Record<string, boolean>;
  onToggle: (id: string) => void;
  editionMode: EditionMode;
  guideMode: GuideMode;
  spoilerSafe: boolean;
  activeChapterFilter: ChapterId | 'all';
  showOnlyMissables: boolean;
  onSetChapterFilter: (ch: ChapterId | 'all') => void;
  onSetShowOnlyMissables: (v: boolean) => void;
  onVisitStop: (stopId: string) => void;
  focusRequest?: { id: string; seq: number } | null;
  onClearFocus?: () => void;
}

const ENEMY_SPOILER_ALIASES: Record<string, string> = {
  Mydia: 'The Judge of Wings',
  'Judge of Wings / Mydia': 'The Judge of Wings',
  Velis: 'Ch. 5 Guest / Yarhi',
  Feolthanos: 'The Mastermind',
  'Feolthanos Exultant': 'Ch. 10 Final Boss',
  'Feolthanos (True Form)': 'Ch. 10 Final Duel',
  Yiazmat: 'Midlight’s Deep Final Boss',
};

export function WalkthroughView({
  checked,
  onToggle,
  editionMode,
  guideMode,
  spoilerSafe,
  activeChapterFilter,
  showOnlyMissables,
  onSetChapterFilter,
  onSetShowOnlyMissables,
  onVisitStop,
  focusRequest,
  onClearFocus,
}: WalkthroughViewProps) {
  const [expandedEnemies, setExpandedEnemies] = useState<Record<string, boolean>>({});
  const [expandedShops, setExpandedShops] = useState<Record<string, boolean>>({});
  const [bestiaryMap, setBestiaryMap] = useState<Record<string, BestiaryEntry> | null>(null);
  const [loadingBestiary, setLoadingBestiary] = useState(false);

  const ensureBestiaryLoaded = async () => {
    if (bestiaryMap || loadingBestiary) return;
    setLoadingBestiary(true);
    try {
      const mod = await import('../../data/encyclopediaData');
      const map: Record<string, BestiaryEntry> = {};
      for (const entry of mod.BESTIARY_ENTRIES) {
        map[entry.name] = entry;
      }
      setBestiaryMap(map);
    } finally {
      setLoadingBestiary(false);
    }
  };

  useEffect(() => {
    if (!focusRequest) return;
    const targetId = focusRequest.id;
    const matchingStop = WALKTHROUGH_STOPS.find(
      (s) => s.id === targetId || s.pickups.some((p) => p.id === targetId),
    );
    if (matchingStop) {
      if (activeChapterFilter !== 'all' && activeChapterFilter !== matchingStop.chapterId) {
        onSetChapterFilter('all');
      }
      if (showOnlyMissables) onSetShowOnlyMissables(false);
    }
    const timer = window.setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      onClearFocus?.();
    }, 100);
    return () => window.clearTimeout(timer);
  }, [focusRequest, activeChapterFilter, showOnlyMissables, onSetChapterFilter, onSetShowOnlyMissables, onClearFocus]);

  const focusedStopId = useMemo(() => {
    if (!focusRequest) return null;
    const match = WALKTHROUGH_STOPS.find(
      (s) => s.id === focusRequest.id || s.pickups.some((p) => p.id === focusRequest.id),
    );
    return match?.id ?? null;
  }, [focusRequest]);

  const visibleStops = useMemo(() => {
    return WALKTHROUGH_STOPS.filter((stop) => {
      if (stop.editionOnly && stop.editionOnly !== editionMode) return false;
      if (focusedStopId && stop.id === focusedStopId) return true;
      if (activeChapterFilter !== 'all' && stop.chapterId !== activeChapterFilter) return false;
      if (guideMode === 'story' && !stop.storyModeEssential) return false;
      if (showOnlyMissables && !stop.cutoffWarning && !stop.pickups.some((p) => p.missable)) {
        return false;
      }
      return true;
    });
  }, [editionMode, activeChapterFilter, guideMode, showOnlyMissables, focusedStopId]);

  const visibleChapters = CHAPTER_META.filter(
    (ch) => !ch.editionOnly || ch.editionOnly === editionMode,
  );

  return (
    <div className="space-y-5">
      <div className="rw-card rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-auracite)]">
              Main Story &amp; Missable Missions
            </p>
            <h1 className="font-display text-xl font-bold text-[var(--ink-primary)]">
              Walkthrough: Prologue to Chapter 10
            </h1>
          </div>
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)]">
            <input
              type="checkbox"
              checked={showOnlyMissables}
              onChange={(e) => onSetShowOnlyMissables(e.target.checked)}
              className="h-3.5 w-3.5 accent-[var(--accent-auracite)]"
            />
            Show Only Missables
          </label>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            aria-pressed={activeChapterFilter === 'all'}
            onClick={() => onSetChapterFilter('all')}
            className={`rounded-lg px-2.5 py-1 font-mono text-xs font-semibold transition ${
              activeChapterFilter === 'all'
                ? 'tab-pill-active'
                : 'border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
            }`}
          >
            All
          </button>
          {visibleChapters.map((ch) => (
            <button
              key={ch.id}
              type="button"
              aria-pressed={activeChapterFilter === ch.id}
              onClick={() => onSetChapterFilter(ch.id)}
              className={`rounded-lg px-2.5 py-1 font-mono text-xs font-semibold transition ${
                activeChapterFilter === ch.id
                  ? 'tab-pill-active'
                  : 'border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {ch.id === 'midlight' ? 'Bonus Dungeon' : ch.shortLabel}
            </button>
          ))}
        </div>
      </div>

      {visibleStops.length === 0 && (
        <div className="rw-card rounded-2xl p-8 text-center text-sm text-[var(--ink-muted)]">
          No walkthrough stops match the active filter. Clear the filter or switch to All Chapters.
        </div>
      )}

      <div className="space-y-4">
        {visibleStops.map((stop) => {
          const isDone = checked[stop.id] === true;
          const displayTitle =
            spoilerSafe && stop.spoilerTitle ? stop.spoilerTitle : stop.title;
          const edNote =
            editionMode === 'na-eu'
              ? stop.editionDelta?.naEu
              : stop.editionDelta?.jp2007;

          return (
            <article
              key={stop.id}
              id={stop.id}
              className={`rw-card rounded-2xl p-5 transition ${
                isDone ? 'border-[var(--accent-emerald)]' : ''
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  id={`chk-${stop.id}`}
                  checked={isDone}
                  onChange={() => {
                    onVisitStop(stop.id);
                    onToggle(stop.id);
                  }}
                  aria-label={`Mark ${displayTitle} complete`}
                  className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[var(--accent-auracite)]"
                />
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[var(--accent-auracite)]">
                      STOP {stop.order} · {stop.chapterLabel}
                    </span>
                    <span className="rounded-md bg-[var(--surface-elevated)] px-2 py-0.5 text-[11px] text-[var(--ink-secondary)]">
                      {stop.area}
                    </span>
                    <span className="rw-badge-brass rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold">
                      {stop.missionRange}
                    </span>
                  </div>
                  <h2 className="mt-1 font-display text-lg font-bold text-[var(--ink-primary)]">
                    <SpoilerText text={displayTitle} spoilerSafe={spoilerSafe} />
                  </h2>
                </div>
              </div>

              {stop.cutoffWarning && (
                <div className="rw-callout-danger mt-3 rounded-xl px-3.5 py-2.5 text-xs text-[var(--ink-primary)]">
                  <strong className="font-mono uppercase tracking-wider text-[var(--accent-danger)]">
                    {stop.chapterId === 'ch10' ? 'Before the Final Battle: ' : 'Missable Missions: '}
                  </strong>
                  <SpoilerText text={stop.cutoffWarning} spoilerSafe={spoilerSafe} />
                </div>
              )}

              {edNote && (
                <div
                  className={
                    stop.cutoffWarning
                      ? 'mt-2.5 border-l-2 border-[var(--accent-auracite)] pl-3 py-0.5 text-xs text-[var(--ink-secondary)]'
                      : 'rw-callout-auracite mt-3 rounded-xl px-3.5 py-2 text-xs text-[var(--ink-secondary)]'
                  }
                >
                  <strong className="font-mono uppercase text-[var(--accent-auracite)]">
                    {editionMode === 'na-eu' ? 'NA / EU Note: ' : 'JP 2007 Note: '}
                  </strong>
                  <SpoilerText text={edNote} spoilerSafe={spoilerSafe} />
                </div>
              )}

              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
                <SpoilerText text={stop.summary} spoilerSafe={spoilerSafe} />
              </p>

              <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-[var(--ink-primary)]">
                {stop.steps.map((step, i) => (
                  <li key={i} className="leading-relaxed">
                    <SpoilerText text={step} spoilerSafe={spoilerSafe} />
                  </li>
                ))}
              </ol>

              {stop.pickups.length > 0 && (
                <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-3.5">
                  <p className="mb-2 font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--accent-brass)]">
                    Check Off Here ({stop.pickups.filter((p) => checked[p.id]).length}/
                    {stop.pickups.length})
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {stop.pickups
                      .filter((p) => !p.editionOnly || p.editionOnly === editionMode)
                      .map((pickup) => (
                        <div
                          key={pickup.id}
                          id={`wt-pk-${pickup.id}`}
                          className="flex items-start gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] p-2.5 text-xs transition hover:border-[var(--accent-auracite)]"
                        >
                          <input
                            id={`chk-${stop.id}-${pickup.id}`}
                            type="checkbox"
                            checked={checked[pickup.id] === true}
                            onChange={() => {
                              onVisitStop(stop.id);
                              onToggle(pickup.id);
                            }}
                            aria-label={`Mark ${resolveSpoilerString(pickup.name, spoilerSafe)} complete`}
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 cursor-pointer accent-[var(--accent-auracite)]"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-semibold text-[var(--ink-primary)]">
                                <SpoilerText text={pickup.name} spoilerSafe={spoilerSafe} />
                              </span>
                              {pickup.missable && (
                                <span className="rw-badge-danger rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase">
                                  MISSABLE
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">
                              <SpoilerText text={pickup.location} spoilerSafe={spoilerSafe} />
                            </p>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {stop.boss && (
                <div className="rw-callout-brass mt-4 rounded-xl p-4">
                  <h3 className="font-display text-sm font-bold text-[var(--ink-primary)]">
                    ⚔ Boss Guide:{' '}
                    {spoilerSafe && stop.boss.spoilerAlias ? (
                      <SpoilerText
                        text={`[[SPOILER:${stop.boss.spoilerAlias}|${stop.boss.name}]]`}
                        spoilerSafe={spoilerSafe}
                      />
                    ) : (
                      stop.boss.name
                    )}{' '}
                    <span className="font-mono text-[11px] font-normal text-[var(--accent-brass)]">
                      ({stop.boss.unitType})
                    </span>
                  </h3>
                  <div className="mt-2 grid gap-2 text-xs text-[var(--ink-secondary)] sm:grid-cols-2">
                    <p>
                      <strong className="text-[var(--ink-primary)]">Key Attacks:</strong>{' '}
                      <SpoilerText text={stop.boss.keyAttacks} spoilerSafe={spoilerSafe} />
                    </p>
                    <p>
                      <strong className="text-[var(--ink-primary)]">Recommended Party:</strong>{' '}
                      <SpoilerText text={stop.boss.recommendedParty} spoilerSafe={spoilerSafe} />
                    </p>
                  </div>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[var(--ink-primary)]">
                    {stop.boss.strategy.map((line, i) => (
                      <li key={i}>
                        <SpoilerText text={line} spoilerSafe={spoilerSafe} />
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 font-mono text-[11px] text-[var(--accent-emerald)]">
                    Reward: <SpoilerText text={stop.boss.rewards} spoilerSafe={spoilerSafe} />
                  </p>
                </div>
              )}

              {stop.inlineEnemies.length > 0 && (
                <div className="mt-4">
                  <p className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                    Enemies: Choose One for Weaknesses and Tips
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {stop.inlineEnemies.map((enemyName) => {
                      const key = `${stop.id}::${enemyName}`;
                      const isOpen = Boolean(expandedEnemies[key]);
                      const btnLabel =
                        spoilerSafe && ENEMY_SPOILER_ALIASES[enemyName]
                          ? ENEMY_SPOILER_ALIASES[enemyName]
                          : enemyName;
                      return (
                        <button
                          key={key}
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => {
                            void ensureBestiaryLoaded();
                            setExpandedEnemies((prev) => ({ ...prev, [key]: !prev[key] }));
                          }}
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                            isOpen
                              ? 'rw-badge-auracite'
                              : 'border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                          }`}
                        >
                          {btnLabel} {isOpen ? '▲' : '▼'}
                        </button>
                      );
                    })}
                  </div>

                  {stop.inlineEnemies
                    .filter((enemyName) => expandedEnemies[`${stop.id}::${enemyName}`])
                    .map((enemyName) => {
                      const entry = bestiaryMap?.[enemyName];
                      const fallbackAlias =
                        spoilerSafe && ENEMY_SPOILER_ALIASES[enemyName]
                          ? ENEMY_SPOILER_ALIASES[enemyName]
                          : enemyName;
                      const safeName =
                        entry && spoilerSafe && entry.spoilerAlias
                          ? `[[SPOILER:${entry.spoilerAlias}|${entry.name}]]`
                          : entry?.name ?? fallbackAlias;
                      return (
                        <div
                          key={`card-${stop.id}-${enemyName}`}
                          className="mt-2 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] p-3 text-xs"
                        >
                          {!entry ? (
                            <p className="text-[var(--ink-muted)]">
                              {loadingBestiary ? 'Loading enemy details…' : `No entry for ${fallbackAlias}.`}
                            </p>
                          ) : (
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-bold text-[var(--ink-primary)]">
                                  <SpoilerText text={safeName} spoilerSafe={spoilerSafe} />
                                </span>
                                <span className="font-mono text-[10px] text-[var(--accent-brass)]">
                                  <SpoilerText text={entry.unitAndElement} spoilerSafe={spoilerSafe} /> · Weak:{' '}
                                  <SpoilerText text={entry.weakness} spoilerSafe={spoilerSafe} />
                                </span>
                              </div>
                              <p className="text-[var(--ink-secondary)]">
                                <strong className="text-[var(--ink-primary)]">Key Attacks:</strong>{' '}
                                <SpoilerText text={entry.keyAttacks} spoilerSafe={spoilerSafe} />
                              </p>
                              <p className="text-[var(--ink-primary)]">
                                <SpoilerText text={entry.tactics} spoilerSafe={spoilerSafe} />
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}

              {stop.inlineShop && (
                <div className="mt-4">
                  <button
                    type="button"
                    aria-expanded={Boolean(expandedShops[stop.id])}
                    onClick={() =>
                      setExpandedShops((prev) => ({ ...prev, [stop.id]: !prev[stop.id] }))
                    }
                    className="btn-secondary rounded-xl px-3 py-1.5 text-xs font-semibold"
                  >
                    🛒 {stop.inlineShop.shopName} {expandedShops[stop.id] ? '▲' : '▼'}
                  </button>
                  {expandedShops[stop.id] && (
                    <div className="mt-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-3.5 text-xs">
                      <p className="mb-2 text-[var(--ink-secondary)]">{stop.inlineShop.note}</p>
                      <div className="grid gap-1.5 sm:grid-cols-2">
                        {stop.inlineShop.items.map((item) => (
                          <div
                            key={item.name}
                            className="flex items-center justify-between gap-2 rounded-lg bg-[var(--surface-card)] px-2.5 py-1.5"
                          >
                            <span className="text-[var(--ink-primary)]">
                              <strong>{item.name}</strong> — {item.effect}
                            </span>
                            <span className="shrink-0 font-mono text-[11px] text-[var(--accent-brass)]">
                              {item.price}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
