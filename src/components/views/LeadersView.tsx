import { useEffect } from 'react';
import { PLAYABLE_LEADERS, TEMP_LEADER_NOTE } from '../../data/leadersData';

interface LeadersViewProps {
  focusRequest?: { id: string; seq: number } | null;
  onClearFocus?: () => void;
}

export function LeadersView({ focusRequest, onClearFocus }: LeadersViewProps) {
  useEffect(() => {
    if (!focusRequest) return;
    const id = focusRequest.id;
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      onClearFocus?.();
    }, 100);
    return () => window.clearTimeout(timer);
  }, [focusRequest, onClearFocus]);

  return (
    <div className="space-y-5">
      <div className="rw-card rounded-2xl p-5">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-auracite)]">
          All 9 Permanent Sky Pirate Group Leaders (Up to 5 Deployed per Mission)
        </p>
        <h1 className="font-display text-xl font-bold text-[var(--ink-primary)]">
          Abilities, Quickenings, Gambits &amp; BiS Endgame Loadouts
        </h1>
        <p className="mt-1 text-xs text-[var(--ink-secondary)]">
          Only Group Leaders can capture Summoning Gates (+10 Max Affinity), equip gear, learn
          Quickenings, and revive at your Soul Crystal. Each leader equips one auto-cast Gambit.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {PLAYABLE_LEADERS.map((l) => (
          <article key={l.id} id={l.id} className="rw-card rounded-2xl p-4 text-xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">{l.name}</h2>
              <span className="rw-badge-auracite rounded px-2 py-0.5 font-mono text-[10px] font-bold">
                {l.unitType} · {l.weaponType}
              </span>
            </div>
            <p className="mt-1 font-mono text-[10.5px] text-[var(--ink-muted)]">
              Joins: {l.joinChapter}
            </p>

            <div className="rw-callout-brass mt-2.5 rounded-xl p-2.5">
              <p className="font-bold text-[var(--ink-primary)]">
                Quickening: {l.quickening}{' '}
                <span className="font-mono text-[10px] font-normal text-[var(--accent-brass)]">
                  ({l.quickeningUnlock})
                </span>
              </p>
              <p className="mt-0.5 text-[11px] text-[var(--ink-secondary)]">{l.quickeningEffect}</p>
            </div>

            <p className="mt-2.5 text-[var(--ink-secondary)]">
              <strong className="text-[var(--ink-primary)]">Learned Abilities:</strong>{' '}
              {l.learnedAbilities}
            </p>
            <p className="mt-1.5 text-[var(--ink-primary)]">
              <strong>Recommended Gambit:</strong> {l.recommendedGambit}
            </p>

            <div className="mt-3 space-y-1 border-t border-[var(--border-subtle)] pt-2.5 text-[11px]">
              <p>
                <strong className="text-[var(--accent-auracite)]">BiS Weapon:</strong> {l.bestWeapon}
              </p>
              <p>
                <strong className="text-[var(--accent-brass)]">BiS Armor:</strong> {l.bestArmor}
              </p>
              <p>
                <strong className="text-[var(--accent-emerald)]">Top Accessory:</strong>{' '}
                {l.bestAccessory}
              </p>
            </div>
          </article>
        ))}
      </div>

      <div id="temp-leader-bagamnan" className="rw-callout-auracite rounded-2xl p-4 text-xs">
        <p className="font-display text-sm font-bold text-[var(--ink-primary)]">
          Temporary Guest Leader Clarification: {TEMP_LEADER_NOTE.name}
        </p>
        <p className="mt-1 text-[var(--ink-secondary)]">{TEMP_LEADER_NOTE.summary}</p>
        <p className="mt-1 font-mono text-[11px] text-[var(--accent-brass)]">
          Abilities: {TEMP_LEADER_NOTE.abilities}
        </p>
      </div>
    </div>
  );
}
