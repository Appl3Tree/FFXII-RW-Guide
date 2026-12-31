import { useEffect, useMemo, useState } from 'react';
import {
  COMBAT_MECHANICS,
  RANK1_AND_2_ESPERS,
  RANK3_ESPERS,
} from '../../data/espersData';
import { resolveSpoilerString } from '../../lib/spoilerText';
import type { EsperElement } from '../../types/guide';
import { CombatTriangleAndAffinitySchematic } from '../svg/CombatTriangleAndAffinitySchematic';
import { SpoilerText } from '../ui/SpoilerText';

interface EspersViewProps {
  checked: Record<string, boolean>;
  onToggle: (id: string) => void;
  spoilerSafe: boolean;
  focusRequest?: { id: string; seq: number } | null;
  onClearFocus?: () => void;
}

const ELEMENTS: ('All' | EsperElement)[] = [
  'All',
  'Non-Elemental',
  'Fire',
  'Water',
  'Lightning',
  'Earth',
  'Healing',
];

export function EspersView({
  checked,
  onToggle,
  spoilerSafe,
  focusRequest,
  onClearFocus,
}: EspersViewProps) {
  const [element, setElement] = useState<'All' | EsperElement>('All');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!focusRequest) return;
    const id = focusRequest.id;
    setElement('All');
    setQuery('');
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      onClearFocus?.();
    }, 100);
    return () => window.clearTimeout(timer);
  }, [focusRequest, onClearFocus]);

  const filterList = useMemo(() => {
    const q = query.trim().toLowerCase();
    return <T extends { name: string; element: EsperElement; unitType: string; abilities: string; unlockNote: string; tacticalNote: string }>(
      list: T[],
    ) =>
      list.filter((e) => {
        if (element !== 'All' && e.element !== element) return false;
        if (!q) return true;
        const safeUnlock = resolveSpoilerString(e.unlockNote, spoilerSafe).toLowerCase();
        const safeTactic = resolveSpoilerString(e.tacticalNote, spoilerSafe).toLowerCase();
        return (
          e.name.toLowerCase().includes(q) ||
          e.unitType.toLowerCase().includes(q) ||
          e.abilities.toLowerCase().includes(q) ||
          safeUnlock.includes(q) ||
          safeTactic.includes(q)
        );
      });
  }, [element, query, spoilerSafe]);

  const filteredRank3 = filterList(RANK3_ESPERS);
  const filteredRank12 = filterList(RANK1_AND_2_ESPERS);
  const enlistedRank3 = RANK3_ESPERS.filter((e) => checked[e.id]).length;

  return (
    <div className="space-y-5">
      <div className="rw-card rounded-2xl p-5">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-auracite)]">
          Complete Ring of Pacts — 51 Total Espers (17 Rank I · 15 Rank II · 19 Rank III)
        </p>
        <h1 className="font-display text-xl font-bold text-[var(--ink-primary)]">
          Ring of Pacts &amp; Rank III Roster ({enlistedRank3}/19 Rank III Enlisted)
        </h1>
        <p className="mt-1 text-xs text-[var(--ink-secondary)]">
          Zero Espers are permanently missable — excess Auracite is available by Ch. 10. Note:
          Adrammelech, Zeromus, and Alexander are not playable Ring Espers; Cúchulainn is Rank II
          Water/Melee and Leviathan is Rank III Water/Melee.
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Odin, Bahamut, Zodiark, Leviathan, Carbuncle, Cúchulainn…"
            aria-label="Filter Espers"
            className="rw-input flex-1 rounded-xl px-3 py-2 text-xs"
          />
          <div className="flex flex-wrap gap-1.5">
            {ELEMENTS.map((el) => (
              <button
                key={el}
                type="button"
                aria-pressed={element === el}
                onClick={() => setElement(el)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                  element === el
                    ? 'tab-pill-active'
                    : 'border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink-secondary)]'
                }`}
              >
                {el}
              </button>
            ))}
          </div>
        </div>
      </div>

      <CombatTriangleAndAffinitySchematic />

      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
          All 19 Rank III Espers (3 Auracite Pact · Gate-Summon Only · Max 1 Active)
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          {filteredRank3.map((e) => (
            <div key={e.id} id={e.id} className="rw-card flex items-start gap-3 rounded-2xl p-4 text-xs">
              <input
                id={`chk-${e.id}`}
                type="checkbox"
                checked={checked[e.id] === true}
                onChange={() => onToggle(e.id)}
                className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[var(--accent-auracite)]"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor={`chk-${e.id}`}
                    className="cursor-pointer font-display text-base font-bold text-[var(--ink-primary)]"
                  >
                    {e.name}
                  </label>
                  <span className="rw-badge-auracite rounded px-2 py-0.5 font-mono text-[10px] font-bold">
                    {e.element} · {e.unitType} · {e.affinity} Affinity
                  </span>
                </div>
                <p className="text-[var(--ink-primary)]">
                  <strong>Abilities:</strong> {e.abilities}
                </p>
                <p className="font-mono text-[10.5px] text-[var(--accent-brass)]">
                  Unlock: <SpoilerText text={e.unlockNote} spoilerSafe={spoilerSafe} />
                </p>
                <p className="text-[11px] text-[var(--ink-secondary)]">
                  <SpoilerText text={e.tacticalNote} spoilerSafe={spoilerSafe} />
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rw-card rounded-2xl p-5">
        <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
          Rank I (17) &amp; Rank II (15) Ring of Pacts Roster ({filteredRank12.length} Shown)
        </h2>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRank12.map((e) => (
            <div
              key={e.id}
              id={e.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-3 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-bold text-[var(--ink-primary)]">
                  {e.name}
                </span>
                <span className="rw-badge-brass rounded px-1.5 py-0.5 font-mono text-[9.5px] font-bold">
                  R{e.rank} · {e.element} · {e.unitType}
                </span>
              </div>
              <p className="mt-1 font-mono text-[10.5px] text-[var(--accent-auracite)]">
                Pact: {e.auraciteCost} Auracite · Battle Affinity: {e.affinity}
              </p>
              <p className="mt-1 text-[var(--ink-secondary)]">{e.abilities}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="combat-mechanics" className="grid gap-3 md:grid-cols-2">
        {COMBAT_MECHANICS.map((m) => (
          <div key={m.title} className="rw-card rounded-2xl p-4 text-xs">
            <h3 className="font-display text-sm font-bold text-[var(--accent-brass)]">{m.title}</h3>
            <p className="mt-1 text-[var(--ink-secondary)]">{m.detail}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
