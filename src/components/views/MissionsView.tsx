import { useEffect, useMemo, useState } from 'react';
import {
  FREE_BATTLE_SUMMARY,
  MIDLIGHT_FLOORS,
  SIDE_MISSIONS,
  STORY_MISSIONS_REF,
} from '../../data/missionsData';
import { resolveSpoilerString } from '../../lib/spoilerText';
import type { EditionMode } from '../../types/guide';
import { SpoilerText } from '../ui/SpoilerText';

interface MissionsViewProps {
  checked: Record<string, boolean>;
  onToggle: (id: string) => void;
  editionMode: EditionMode;
  spoilerSafe: boolean;
  focusRequest?: { id: string; seq: number } | null;
  onClearFocus?: () => void;
}

type MissionSubTab = 'noticeboard' | 'story' | 'midlight' | 'melees';

export function MissionsView({
  checked,
  onToggle,
  editionMode,
  spoilerSafe,
  focusRequest,
  onClearFocus,
}: MissionsViewProps) {
  const [subTab, setSubTab] = useState<MissionSubTab>('noticeboard');
  const [query, setQuery] = useState('');
  const [onlyMissable, setOnlyMissable] = useState(false);
  const [storyQuery, setStoryQuery] = useState('');
  const [onlyStoryChests, setOnlyStoryChests] = useState(false);

  useEffect(() => {
    if (!focusRequest) return;
    const id = focusRequest.id;
    if (MIDLIGHT_FLOORS.some((f) => f.id === id)) setSubTab('midlight');
    else if (FREE_BATTLE_SUMMARY.some((fb) => fb.id === id)) setSubTab('melees');
    else if (STORY_MISSIONS_REF.some((sm) => sm.id === id)) {
      setSubTab('story');
      setOnlyStoryChests(false);
      setStoryQuery('');
    } else if (SIDE_MISSIONS.some((m) => m.id === id)) {
      setSubTab('noticeboard');
      setOnlyMissable(false);
      setQuery('');
    }
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      onClearFocus?.();
    }, 100);
    return () => window.clearTimeout(timer);
  }, [focusRequest, onClearFocus]);

  const normalizeSearch = (value: string) =>
    value.toLowerCase().replace(/[\u2018\u2019]/g, "'");

  const filteredMissions = useMemo(() => {
    const terms = normalizeSearch(query).trim().split(/\s+/).filter(Boolean);
    return SIDE_MISSIONS.filter((m) => {
      if (onlyMissable && !m.missable) return false;
      if (terms.length === 0) return true;
      const haystack = normalizeSearch(
        [
          `${m.number}`,
          `m${m.number}`,
          `mission ${m.number}`,
          m.unlockChapter,
          resolveSpoilerString(m.name, spoilerSafe),
          resolveSpoilerString(m.location, spoilerSafe),
          resolveSpoilerString(m.prerequisite, spoilerSafe),
          resolveSpoilerString(m.rewards, spoilerSafe),
          resolveSpoilerString(m.fieldLoot ?? '', spoilerSafe),
          resolveSpoilerString(m.goblinPouch ?? '', spoilerSafe),
          resolveSpoilerString(m.tip, spoilerSafe),
        ].join(' '),
      );
      return terms.every((term) => haystack.includes(term));
    });
  }, [query, onlyMissable, spoilerSafe]);

  const filteredStoryMissions = useMemo(() => {
    const terms = normalizeSearch(storyQuery).trim().split(/\s+/).filter(Boolean);
    return STORY_MISSIONS_REF.filter((sm) => {
      if (onlyStoryChests && !sm.hasMissableChests) return false;
      if (terms.length === 0) return true;
      const padded = sm.number === 'Final' ? '' : String(sm.number).padStart(2, '0');
      const numText =
        sm.number === 'Final'
          ? 'final battle 10-3'
          : `m${sm.number} m${padded} mission ${sm.number} mission ${padded} ${sm.number}`;
      const haystack = normalizeSearch(
        [
          numText,
          sm.code,
          sm.chapterLabel,
          resolveSpoilerString(sm.name, spoilerSafe),
          resolveSpoilerString(sm.location, spoilerSafe),
          resolveSpoilerString(sm.fieldChests, spoilerSafe),
          resolveSpoilerString(sm.materialNodes ?? '', spoilerSafe),
          resolveSpoilerString(sm.clearRewards, spoilerSafe),
          resolveSpoilerString(sm.goblinPouch ?? '', spoilerSafe),
          resolveSpoilerString(sm.keyEnemies, spoilerSafe),
        ].join(' '),
      );
      return terms.every((term) => haystack.includes(term));
    });
  }, [storyQuery, onlyStoryChests, spoilerSafe]);

  const clearedNoticeboard = SIDE_MISSIONS.filter((m) => checked[m.id]).length;
  const clearedMidlight = MIDLIGHT_FLOORS.filter((f) => checked[f.id]).length;

  return (
    <div className="space-y-5">
      <div className="rw-card rounded-2xl p-5">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-auracite)]">
          81 Numbered Missions (45 Story and 36 Noticeboard), Plus the Final Battle
        </p>
        <h1 className="font-display text-xl font-bold text-[var(--ink-primary)]">
          Tomaj Noticeboard ({clearedNoticeboard}/36), Midlight’s Deep &amp; Free Battles
        </h1>

        <div className="rw-callout-danger mt-3 rounded-xl px-4 py-3 text-xs text-[var(--ink-primary)]">
          <strong className="font-mono uppercase text-[var(--accent-danger)]">
            Three Permanently Missable Missions:{' '}
          </strong>
          Complete <strong>Mission 53 (The Trodden Past)</strong>,{' '}
          <strong>Mission 55 (Rally to the Cause)</strong>, and{' '}
          <strong>Mission 59 (That Left Behind)</strong> <em>before</em> starting{' '}
          <strong>Mission 6-4 (M28)</strong>. It goes straight into{' '}
          <strong>Mission 6-5 (M29: Balthier&apos;s Betrayal)</strong>, the permanent cutoff. Check
          the Ship’s Log and keep a save from before 6-4. Without all three clears, you can’t reach{' '}
          <strong>81/81 missions</strong>, claim the <strong>Empyreal Crest</strong>, or see the{' '}
          <strong>secret ending</strong> on that save.
        </div>

        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Mission sections">
          {(
            [
              ['noticeboard', `36 Noticeboard Missions (${clearedNoticeboard}/36)`],
              ['story', '45 Story Missions + Final (Chests & Nodes)'],
              ['midlight', `Midlight’s Deep 10 Floors (${clearedMidlight}/10)`],
              ['melees', '32 Free Battle Melees'],
            ] as [MissionSubTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={subTab === id}
              onClick={() => setSubTab(id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                subTab === id
                  ? 'tab-pill-active'
                  : 'border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink-secondary)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'noticeboard' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Mission 53, Bahamut, Zodiark, Gilgamesh, Ultima Weapon, Recipe Book…"
              aria-label="Filter Noticeboard missions"
              className="rw-input flex-1 rounded-xl px-3 py-2 text-xs"
            />
            <button
              type="button"
              aria-pressed={onlyMissable}
              onClick={() => setOnlyMissable((v) => !v)}
              className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                onlyMissable
                  ? 'rw-badge-danger'
                  : 'border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink-secondary)]'
              }`}
            >
              Show Only Missables
            </button>
          </div>

          {filteredMissions.length === 0 ? (
            <p role="status" className="rw-card rounded-2xl p-8 text-center text-sm text-[var(--ink-muted)]">
              {query.trim()
                ? `No Noticeboard missions match "${query.trim()}".`
                : 'No Noticeboard missions match the current filter.'}
            </p>
          ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {filteredMissions.map((m) => (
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
                  aria-label={`Mark Mission ${m.number}: ${resolveSpoilerString(m.name, spoilerSafe)} complete`}
                  className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[var(--accent-auracite)]"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-[var(--ink-primary)]">
                      M{m.number}: <SpoilerText text={m.name} spoilerSafe={spoilerSafe} />
                    </span>
                    <div className="flex items-center gap-1.5">
                      {m.missable && (
                        <span className="rw-badge-danger rounded px-2 py-0.5 font-mono text-[9.5px] font-bold">
                          CLEAR BEFORE 6-4
                        </span>
                      )}
                      <span className="rw-badge-brass rounded px-2 py-0.5 font-mono text-[9.5px] font-bold">
                        {m.unlockChapter}
                      </span>
                    </div>
                  </div>
                  <p className="font-mono text-[10.5px] text-[var(--accent-auracite)]">
                    <SpoilerText text={m.location} spoilerSafe={spoilerSafe} /> · How to unlock: {m.prerequisite}
                  </p>
                  {m.cutoffNote && (
                    <p className="font-semibold text-[var(--accent-danger)]">{m.cutoffNote}</p>
                  )}
                  <p className="text-[var(--ink-primary)]">
                    <strong>Rewards:</strong>{' '}
                    <SpoilerText text={m.rewards} spoilerSafe={spoilerSafe} />
                  </p>
                  {m.fieldLoot && (
                    <p className="text-[11px] text-[var(--ink-primary)]">
                      <strong>Chests &amp; Nodes:</strong>{' '}
                      <SpoilerText text={m.fieldLoot} spoilerSafe={spoilerSafe} />
                    </p>
                  )}
                  {m.goblinPouch && (
                    <p className="font-mono text-[10.5px] text-[var(--accent-brass)]">
                      Goblin Pouch: <SpoilerText text={m.goblinPouch} spoilerSafe={spoilerSafe} />
                    </p>
                  )}
                  <p className="text-[11px] text-[var(--ink-secondary)]">
                    <SpoilerText text={m.tip} spoilerSafe={spoilerSafe} />
                  </p>
                </div>
              </div>
            ))}
          </div>
          )}
        </div>
      )}

      {subTab === 'story' && (
        <div className="space-y-4">
          <div className="rw-callout-brass rounded-xl p-4 text-xs text-[var(--ink-primary)]">
            <strong>One-Time Story Maps (M01–M45 + Final Battle):</strong> Story missions cannot be
            replayed once cleared. Open every listed treasure chest before finishing the battle
            objective — especially <strong>Connoisseur’s Guide</strong> (M31 south chest),{' '}
            <strong>Blood Sword</strong> (M30 southwest), and <strong>Save the Queen</strong> (M39
            northwest). Track story progress on the Walkthrough tab; this directory is a quick
            chest, material-node, and Goblin Pouch reference for all 46 story battles.
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="search"
              value={storyQuery}
              onChange={(e) => setStoryQuery(e.target.value)}
              placeholder="Search M30 Blood Sword, M31 Connoisseur’s Guide, Adamantite, Mimic, Belias…"
              aria-label="Filter Story missions"
              className="rw-input min-w-[220px] flex-1 rounded-xl px-3 py-2 text-xs"
            />
            <button
              type="button"
              aria-pressed={onlyStoryChests}
              onClick={() => setOnlyStoryChests((v) => !v)}
              className={`rounded-xl px-3 py-2 text-xs font-semibold ${
                onlyStoryChests
                  ? 'rw-badge-danger'
                  : 'border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink-secondary)]'
              }`}
            >
              Only Maps with Field Chests
            </button>
          </div>

          <p role="status" className="font-mono text-xs text-[var(--ink-muted)]">
            Showing {filteredStoryMissions.length} of {STORY_MISSIONS_REF.length} story battles
          </p>

          {filteredStoryMissions.length === 0 ? (
            <p role="status" className="rw-card rounded-2xl p-8 text-center text-sm text-[var(--ink-muted)]">
              {storyQuery.trim()
                ? `No story missions match "${storyQuery.trim()}".`
                : 'No story missions match the current filter.'}
            </p>
          ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {filteredStoryMissions.map((sm) => (
              <article
                key={sm.id}
                id={sm.id}
                className={`rw-card rounded-2xl p-4 text-xs ${
                  sm.hasMissableChests ? 'border-[var(--accent-brass)]' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-sm font-bold text-[var(--ink-primary)]">
                    {sm.number === 'Final'
                      ? 'Final Battle'
                      : `M${String(sm.number).padStart(2, '0')}`}{' '}
                    ({sm.code}): <SpoilerText text={sm.name} spoilerSafe={spoilerSafe} />
                  </h2>
                  <div className="flex items-center gap-1.5">
                    {sm.hasMissableChests && (
                      <span className="rw-badge-danger rounded px-2 py-0.5 font-mono text-[9.5px] font-bold">
                        ONE-TIME CHESTS
                      </span>
                    )}
                    <span className="rw-badge-brass rounded px-2 py-0.5 font-mono text-[9.5px] font-bold">
                      {sm.chapterLabel}
                    </span>
                  </div>
                </div>
                <p className="mt-1 font-mono text-[10.5px] text-[var(--accent-auracite)]">
                  <SpoilerText text={sm.location} spoilerSafe={spoilerSafe} />
                </p>
                <p className="mt-1.5 text-[var(--ink-primary)]">
                  <strong>Field Chests:</strong>{' '}
                  <SpoilerText text={sm.fieldChests} spoilerSafe={spoilerSafe} />
                </p>
                {sm.materialNodes && (
                  <p className="mt-1 text-[var(--ink-secondary)]">
                    <strong className="text-[var(--ink-primary)]">Material Nodes:</strong>{' '}
                    <SpoilerText text={sm.materialNodes} spoilerSafe={spoilerSafe} />
                  </p>
                )}
                <p className="mt-1 text-[var(--ink-primary)]">
                  <strong>Clear Rewards:</strong>{' '}
                  <SpoilerText text={sm.clearRewards} spoilerSafe={spoilerSafe} />
                </p>
                {sm.goblinPouch && (
                  <p className="mt-1 font-mono text-[10.5px] text-[var(--accent-brass)]">
                    Goblin Pouch: <SpoilerText text={sm.goblinPouch} spoilerSafe={spoilerSafe} />
                  </p>
                )}
                <p className="mt-1 text-[11px] text-[var(--ink-secondary)]">
                  <strong className="text-[var(--ink-primary)]">Key Enemies:</strong>{' '}
                  <SpoilerText text={sm.keyEnemies} spoilerSafe={spoilerSafe} />
                </p>
              </article>
            ))}
          </div>
          )}
        </div>
      )}

      {subTab === 'midlight' && (
        <div className="space-y-4">
          {editionMode === 'jp-2007' && (
            <div className="rw-callout-brass rounded-xl p-4 text-xs text-[var(--ink-primary)]">
              <strong>JP Original (Apr 2007) Note:</strong> Midlight&apos;s Deep was added
              exclusively for the NA/EU release and does not exist in the Japanese original.
            </div>
          )}

          <div className="rw-callout-emerald rounded-xl p-4 text-xs text-[var(--ink-primary)]">
            <strong>Chapter 10 Bonus Dungeon (NA/EU):</strong> Visit the Well of Whispered Oaths
            after Chapter 9. Each floor awards <strong>50,000 EXP</strong> to active leaders and{' '}
            <strong>10,000 EXP</strong> to reserves (<strong>59,997 and 11,997</strong>, respectively,
            with Ashe’s <em>Embroidered Tippet</em>). Each Floor 10 clear adds <strong>+10</strong> to
            Anastasia’s weapon ATK, weapon M.ATK, Strength, Magick, Stamina, Mind, and Speed bonuses
            until they reach 999. Leaving sends you back to Floor 1.
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {MIDLIGHT_FLOORS.map((f) => (
              <div key={f.id} id={f.id} className="rw-card flex items-start gap-3 rounded-2xl p-4 text-xs">
                <input
                  id={`chk-${f.id}`}
                  type="checkbox"
                  checked={checked[f.id] === true}
                  onChange={() => onToggle(f.id)}
                  aria-label={`Mark Midlight's Deep Floor ${f.floor}: ${resolveSpoilerString(f.objective, spoilerSafe)} complete`}
                  className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[var(--accent-auracite)]"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold text-[var(--ink-primary)]">
                      Floor {f.floor}: <SpoilerText text={f.objective} spoilerSafe={spoilerSafe} />
                    </span>
                    <span className="rw-badge-auracite rounded px-2 py-0.5 font-mono text-[10px]">
                      {f.gates}
                    </span>
                  </div>
                  <p className="font-mono text-[10.5px] text-[var(--accent-brass)]">
                    <SpoilerText text={f.enemySummary} spoilerSafe={spoilerSafe} />
                  </p>
                  <p className="text-[var(--ink-primary)]">
                    <SpoilerText text={f.strategy} spoilerSafe={spoilerSafe} />
                  </p>
                  <p className="text-[11px] text-[var(--accent-emerald)]">
                    Rewards: <SpoilerText text={f.rewards} spoilerSafe={spoilerSafe} />
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'melees' && (
        <div className="grid gap-4 md:grid-cols-3">
          {FREE_BATTLE_SUMMARY.map((fb) => (
            <div key={fb.id} id={fb.id} className="rw-card flex items-start gap-3 rounded-2xl p-5 text-xs">
              <input
                id={`chk-${fb.id}`}
                type="checkbox"
                checked={checked[fb.id] === true}
                onChange={() => onToggle(fb.id)}
                className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[var(--accent-auracite)]"
              />
              <div className="space-y-1">
                <label
                  htmlFor={`chk-${fb.id}`}
                  className="cursor-pointer font-display text-base font-bold text-[var(--ink-primary)]"
                >
                  {fb.category} ({fb.count})
                </label>
                <p className="text-[var(--ink-secondary)]">{fb.highlights}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
