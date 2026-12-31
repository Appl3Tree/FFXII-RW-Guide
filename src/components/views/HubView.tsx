import { CHAPTER_META, EDITION_META } from '../../data/guideMeta';
import { WALKTHROUGH_STOPS } from '../../data/walkthroughData';
import type { ProgressSnapshot, SecretGateStatus } from '../../lib/progressAndGate';
import { resolveSpoilerString } from '../../lib/spoilerText';
import type { ChapterId, EditionMode, GuideMode, NavTabId } from '../../types/guide';
import { LemuresCampaignRoadmapSchematic } from '../svg/LemuresCampaignRoadmapSchematic';

interface HubViewProps {
  progress: ProgressSnapshot;
  gates: SecretGateStatus[];
  editionMode: EditionMode;
  guideMode: GuideMode;
  spoilerSafe: boolean;
  lastVisitedStopId?: string;
  onSetEdition: (mode: EditionMode) => void;
  onSetGuideMode: (mode: GuideMode) => void;
  onNavigate: (tab: NavTabId, targetId?: string) => void;
  onJumpToChapter: (ch: ChapterId) => void;
}

export function HubView({
  progress,
  gates,
  editionMode,
  guideMode,
  spoilerSafe,
  lastVisitedStopId,
  onSetEdition,
  onSetGuideMode,
  onNavigate,
  onJumpToChapter,
}: HubViewProps) {
  const activeEdition = EDITION_META[editionMode];
  const resumeStop = WALKTHROUGH_STOPS.find(
    (s) =>
      s.id === lastVisitedStopId &&
      (!s.editionOnly || s.editionOnly === editionMode) &&
      (guideMode !== 'story' || s.storyModeEssential),
  );
  const gatesDone = gates.filter((g) => g.satisfied).length;
  const visibleChapters = CHAPTER_META.filter(
    (ch) => !ch.editionOnly || ch.editionOnly === editionMode,
  );

  return (
    <div className="space-y-6">
      <section className="rw-hero rounded-3xl p-6 shadow-xl md:p-8">
        <div className="grid gap-6 lg:grid-cols-3 lg:items-center">
          <div className="space-y-3 lg:col-span-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rw-badge-auracite rounded-full px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider">
                Galbana Sky-Chart 100% Companion
              </span>
              <span className="rw-badge-brass rounded-full px-3 py-1 font-mono text-[11px] font-semibold">
                {activeEdition.shortLabel} · 81 Missions · 51 Espers
              </span>
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--ink-primary)] md:text-4xl">
              Final Fantasy XII: Revenant Wings
            </h1>
            <p className="text-sm leading-relaxed text-[var(--ink-secondary)] md:text-base">
              A complete Nintendo DS guide from the prologue to the final battle. Find all{' '}
              <strong>81 numbered missions</strong>, <strong>51 Espers</strong>,{' '}
              <strong>15 Recipe Books</strong>, and <strong>74 RetroAchievements</strong>, plus the
              Chapter 10 bonus dungeon in the North American and European releases.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  resumeStop
                    ? onNavigate('walkthrough', resumeStop.id)
                    : onNavigate('walkthrough')
                }
                className="btn-primary rounded-xl px-4 py-2.5 text-xs font-semibold sm:text-sm"
              >
                {resumeStop ? `Resume: ${resumeStop.chapterLabel}` : 'Start Prologue: Glabados'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('missions')}
                className="btn-secondary rounded-xl px-4 py-2.5 text-xs font-semibold sm:text-sm"
              >
                Missions &amp; Missables
              </button>
              <button
                type="button"
                onClick={() => onNavigate('espers')}
                className="btn-secondary rounded-xl px-4 py-2.5 text-xs font-semibold sm:text-sm"
              >
                Ring of Pacts (51 Espers)
              </button>
            </div>
          </div>

          <div className="rw-card rounded-2xl p-5">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--ink-muted)]">
                Overall 100% Progress
              </span>
              <span className="font-mono text-2xl font-bold text-[var(--accent-auracite)]">
                {progress.percent}%
              </span>
            </div>
            <progress
              value={progress.completed}
              max={Math.max(1, progress.total)}
              aria-label={`Overall 100% completion: ${progress.percent}%`}
              className="rw-progress mt-2.5 h-2.5 w-full"
            />
            <p className="mt-2 font-mono text-xs text-[var(--ink-secondary)]">
              {progress.completed} / {progress.total} checklist items
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
              <div>
                <p className="text-[var(--ink-muted)]">Missable Missions</p>
                <p className="font-mono font-bold text-[var(--accent-danger)]">
                  {progress.missablesCompleted}/{progress.missablesTotal}
                </p>
              </div>
              <div>
                <p className="text-[var(--ink-muted)]">Secret Ending Checklist</p>
                <p className="font-mono font-bold text-[var(--accent-emerald)]">
                  {gatesDone}/{gates.length}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rw-card min-w-0 rounded-2xl p-5 lg:col-span-2">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-auracite)]">
            Choose Your Version
          </p>
          <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
            NA / EU Definitive vs. JP Original (Apr 2007)
          </h2>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {(['na-eu', 'jp-2007'] as EditionMode[]).map((mode) => {
              const info = EDITION_META[mode];
              const active = editionMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onSetEdition(mode)}
                  className={`rounded-xl border p-3.5 text-left transition ${
                    active
                      ? 'rw-callout-auracite border-[var(--accent-auracite)]'
                      : 'border-[var(--border-subtle)] bg-[var(--surface-elevated)] hover:border-[var(--accent-brass)]'
                  }`}
                >
                  <p className="text-xs font-bold text-[var(--ink-primary)]">{info.label}</p>
                  <p className="mt-1 text-[11px] text-[var(--ink-secondary)]">{info.platforms}</p>
                  <p className="mt-1.5 font-mono text-[10.5px] text-[var(--accent-auracite)]">
                    {resolveSpoilerString(info.extraContent, spoilerSafe)}
                  </p>
                </button>
              );
            })}
          </div>
          <div className="mt-3 grid gap-2 rounded-xl bg-[var(--surface-elevated)] p-3 text-xs text-[var(--ink-secondary)] sm:grid-cols-2">
            <p>
              <strong className="text-[var(--ink-primary)]">Balance:</strong>{' '}
              {activeEdition.balanceSummary}
            </p>
            <p>
              <strong className="text-[var(--ink-primary)]">Secret Ending:</strong>{' '}
              {activeEdition.secretEndingRule}
            </p>
          </div>
        </div>

        <div className="rw-card flex min-w-0 flex-col justify-between rounded-2xl p-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-brass)]">
              How Do You Want to Play?
            </p>
            <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
              Guide Focus
            </h2>
            <div className="mt-3 flex gap-2">
              {(['completionist', 'story'] as GuideMode[]).map((gm) => (
                <button
                  key={gm}
                  type="button"
                  aria-pressed={guideMode === gm}
                  onClick={() => onSetGuideMode(gm)}
                  className={`flex-1 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    guideMode === gm
                      ? 'rw-callout-brass border-[var(--accent-brass)] text-[var(--ink-primary)]'
                      : 'border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {gm === 'completionist' ? '100% Guide' : 'Story & Missables'}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 space-y-1.5 border-t border-[var(--border-subtle)] pt-3">
            <p className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
              Secret Ending Checklist
            </p>
            <p className="text-xs text-[var(--ink-secondary)]">
              Finish Missions 53, 55, and 59 before starting Mission 6-4 (M28). It leads straight
              into 6-5 (M29), the permanent cutoff, without a chance to return to the Galbana.
            </p>
            {gates.map((g) => (
              <div key={g.id} className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate text-[var(--ink-secondary)]">{g.label}</span>
                <span
                  className={`shrink-0 font-mono text-[10px] font-bold ${
                    g.satisfied ? 'text-[var(--accent-emerald)]' : 'text-[var(--accent-brass)]'
                  }`}
                >
                  {g.satisfied ? '✓ Done' : 'Not done'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rw-card rounded-2xl p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-auracite)]">
              Chapter-by-Chapter Progress (81 Numbered Missions + Final Battle)
            </p>
            <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
              Prologue through Chapter 10{editionMode === 'na-eu' ? ' & Midlight’s Deep' : ''}
            </h2>
          </div>
          <span className="font-mono text-xs text-[var(--ink-muted)]">
            Pick a chapter for step-by-step help and boss tips
          </span>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {visibleChapters.map((ch) => {
            const stat = progress.byChapter[ch.id];
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onJumpToChapter(ch.id)}
                className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-3 text-left transition hover:border-[var(--accent-auracite)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold text-[var(--accent-auracite)]">
                    {ch.shortLabel} · {ch.storyMissions}
                  </span>
                  <span className="font-mono text-xs font-bold text-[var(--ink-primary)]">
                    {stat.percent}%
                  </span>
                </div>
                <p className="mt-0.5 truncate font-display text-xs font-bold text-[var(--ink-primary)] group-hover:text-[var(--accent-auracite)]">
                  {ch.location}
                </p>
                {ch.highlight && (
                  <p className="mt-0.5 truncate font-mono text-[9.5px] font-bold text-[var(--accent-brass)]">
                    {resolveSpoilerString(ch.highlight, spoilerSafe)}
                  </p>
                )}
                <progress
                  value={stat.completed}
                  max={Math.max(1, stat.total)}
                  aria-label={`${ch.label} progress: ${stat.percent}%`}
                  className="rw-progress mt-2 h-1.5 w-full"
                />
                <p className="mt-1 font-mono text-[10px] text-[var(--ink-muted)]">
                  {stat.completed}/{stat.total} milestones
                </p>
              </button>
            );
          })}
        </div>
      </section>

      <LemuresCampaignRoadmapSchematic
        editionMode={editionMode}
        spoilerSafe={spoilerSafe}
        onSelectStop={(stopId) => onNavigate('walkthrough', stopId)}
      />
    </div>
  );
}
