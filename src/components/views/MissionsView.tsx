import { useEffect, useMemo, useState } from 'react';
import {
  FREE_BATTLE_SUMMARY,
  MIDLIGHT_FLOORS,
  SIDE_MISSIONS,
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

type MissionSubTab = 'noticeboard' | 'midlight' | 'melees';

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

  useEffect(() => {
    if (!focusRequest) return;
    const id = focusRequest.id;
    if (MIDLIGHT_FLOORS.some((f) => f.id === id)) setSubTab('midlight');
    else if (FREE_BATTLE_SUMMARY.some((fb) => fb.id === id)) setSubTab('melees');
    else if (SIDE_MISSIONS.some((m) => m.id === id)) {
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

  const filteredMissions = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SIDE_MISSIONS.filter((m) => {
      if (onlyMissable && !m.missable) return false;
      if (!q) return true;
      const safeName = resolveSpoilerString(m.name, spoilerSafe).toLowerCase();
      const safeLocation = resolveSpoilerString(m.location, spoilerSafe).toLowerCase();
      const safeRewards = resolveSpoilerString(m.rewards, spoilerSafe).toLowerCase();
      const safeTip = resolveSpoilerString(m.tip, spoilerSafe).toLowerCase();
      return (
        String(m.number).includes(q) ||
        safeName.includes(q) ||
        safeLocation.includes(q) ||
        safeRewards.includes(q) ||
        safeTip.includes(q)
      );
    });
  }, [query, onlyMissable, spoilerSafe]);

  const clearedNoticeboard = SIDE_MISSIONS.filter((m) => checked[m.id]).length;
  const clearedMidlight = MIDLIGHT_FLOORS.filter((f) => checked[f.id]).length;

  return (
    <div className="space-y-5">
      <div className="rw-card rounded-2xl p-5">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-auracite)]">
          81 Numbered Mission Counter (45 Story + 36 Noticeboard) + Midlight’s Deep
        </p>
        <h1 className="font-display text-xl font-bold text-[var(--ink-primary)]">
          Tomaj Noticeboard ({clearedNoticeboard}/36), Midlight’s Deep &amp; Free Battles
        </h1>

        <div className="rw-callout-danger mt-3 rounded-xl px-4 py-3 text-xs text-[var(--ink-primary)]">
          <strong className="font-mono uppercase text-[var(--accent-danger)]">
            ONLY 3 PERMANENT MISSABLES IN THE ENTIRE GAME:{' '}
          </strong>
          Complete <strong>Mission 53 (The Trodden Past)</strong>,{' '}
          <strong>Mission 55 (Rally to the Cause)</strong>, and{' '}
          <strong>Mission 59 (That Left Behind)</strong> <em>before</em> starting{' '}
          <strong>Mission 6-5 (M29: Balthier&apos;s Betrayal)</strong>! Missing any of the three
          permanently locks out <strong>100% Mission Completion</strong>, the{' '}
          <strong>Empyreal Crest</strong>, and the <strong>Lv. 99 Secret Ending</strong>.
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {(
            [
              ['noticeboard', `36 Noticeboard Missions (${clearedNoticeboard}/36)`],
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
              Only 3 Missables (M53/55/59)
            </button>
          </div>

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
                          MISSABLE BEFORE 6-5
                        </span>
                      )}
                      <span className="rw-badge-brass rounded px-2 py-0.5 font-mono text-[9.5px] font-bold">
                        {m.unlockChapter}
                      </span>
                    </div>
                  </div>
                  <p className="font-mono text-[10.5px] text-[var(--accent-auracite)]">
                    <SpoilerText text={m.location} spoilerSafe={spoilerSafe} /> · Prereq: {m.prerequisite}
                  </p>
                  {m.cutoffNote && (
                    <p className="font-semibold text-[var(--accent-danger)]">{m.cutoffNote}</p>
                  )}
                  <p className="text-[var(--ink-primary)]">
                    <strong>Rewards:</strong>{' '}
                    <SpoilerText text={m.rewards} spoilerSafe={spoilerSafe} />
                  </p>
                  <p className="text-[11px] text-[var(--ink-secondary)]">
                    <SpoilerText text={m.tip} spoilerSafe={spoilerSafe} />
                  </p>
                </div>
              </div>
            ))}
          </div>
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
            <strong>Best EXP &amp; Anastasia Farm (NA/EU):</strong> Unlocks in Ch. 10 at the Well of
            Whispered Oaths after Ch. 9. Every floor awards <strong>50,000 EXP</strong> active /{' '}
            <strong>10,000 EXP</strong> inactive (<strong>59,997 / 11,997</strong> with Ashe&apos;s{' '}
            <em>Embroidered Tippet</em>). Clearing Floor 10 grants <strong>+10 all stats &amp; +15 Speed</strong>{' '}
            on Vaan&apos;s <em>Anastasia</em> (infinitely repeatable up to 999). Leaving resets to Floor 1.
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
