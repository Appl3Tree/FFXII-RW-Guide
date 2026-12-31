export function CuSithQualityFormulaSchematic() {
  const tiers = [
    { pts: '3 pts', bonus: '+0', mult: '×1.0', x: 24, col: 'var(--ink-muted)' },
    { pts: '4 pts', bonus: '+3', mult: '×1.5', x: 156, col: 'var(--ink-secondary)' },
    { pts: '5 pts', bonus: '+6', mult: '×2.0', x: 288, col: 'var(--accent-auracite)' },
    { pts: '6 pts', bonus: '+9', mult: '×2.5', x: 420, col: 'var(--accent-auracite)' },
    { pts: '7 pts', bonus: '+12', mult: '×3.0', x: 552, col: 'var(--accent-emerald)' },
    { pts: '8 pts', bonus: '+15', mult: '×4.0', x: 684, col: 'var(--accent-brass)' },
    { pts: '9 pts (3×High)', bonus: '+20', mult: '×6.0', x: 816, col: 'var(--accent-brass)' },
  ];

  return (
    <div className="rw-card overflow-hidden rounded-2xl p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-brass)]">
            Verified Cu Sith Weapon Synthesis Quality Matrix
          </p>
          <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
            Low (1) / Med (2) / High (3) Material Points → ATK/M.ATK Bonus &amp; Q&amp;A Stat Multiplier
          </h3>
        </div>
        <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--ink-secondary)]">
          Weapons ONLY · Armor/Acc = Tomaj &amp; Missions
        </span>
      </div>

      <div className="overflow-x-auto pb-1">
        <svg
          viewBox="0 0 960 184"
          className="h-auto min-w-[680px] w-full"
          role="img"
          aria-label="Cu Sith synthesis quality point scale from 3 points (+0 ATK/M.ATK, 1.0x stat multiplier) up to 9 points with three High materials (+20 ATK/M.ATK, 6.0x stat multiplier), plus Anastasia Midlight's Deep scaling"
        >
          {tiers.map((t) => (
            <g key={t.pts}>
              <rect x={t.x} y="16" width="122" height="84" rx="10" className="svg-node-bg" strokeWidth="1.4" />
              <rect x={t.x} y="16" width="122" height="5" rx="2.5" fill={t.col} />
              <text x={t.x + 61} y="42" textAnchor="middle" className="svg-label" fontSize="10.8" fontWeight="700">
                {t.pts}
              </text>
              <text x={t.x + 61} y="64" textAnchor="middle" fill={t.col} fontSize="13.5" fontFamily="JetBrains Mono, monospace" fontWeight="700">
                {t.bonus} ATK/M
              </text>
              <text x={t.x + 61} y="84" textAnchor="middle" className="svg-sub" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
                Stat {t.mult}
              </text>
            </g>
          ))}

          <rect x="24" y="114" width="914" height="54" rx="10" fill="var(--surface-elevated)" stroke="var(--accent-emerald)" strokeWidth="1.3" />
          <text x="481" y="136" textAnchor="middle" className="svg-label" fontSize="11.2" fontWeight="700">
            SPECIAL STORY SWORD — ANASTASIA (Ch. 7 Story Reward, NOT a Cu Sith Recipe)
          </text>
          <text x="481" y="156" textAnchor="middle" className="svg-sub" fontSize="10.6" fontFamily="JetBrains Mono, monospace">
            Base 80 ATK / 40 M.ATK / 60 AtkSpd (+15 Spd) → +10 All Upgradeable Stats per Midlight’s Deep Clear (cap 999, NA/EU)
          </text>
        </svg>
      </div>
    </div>
  );
}
