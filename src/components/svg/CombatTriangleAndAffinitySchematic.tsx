export function CombatTriangleAndAffinitySchematic() {
  return (
    <div className="rw-card overflow-hidden rounded-2xl p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-auracite)]">
            Combat Triangle &amp; Summoning Rules
          </p>
          <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
            Melee &gt; Ranged &gt; Flying &gt; Melee · Elemental Pairs · +10 Gate Affinity
          </h3>
        </div>
        <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--ink-secondary)]">
          51 Espers: 17 Rank I · 15 Rank II · 19 Rank III
        </span>
      </div>

      <div className="overflow-x-auto pb-1">
        <svg
          viewBox="0 0 960 225"
          className="h-auto min-w-[680px] w-full"
          role="img"
          aria-label="FFXII Revenant Wings combat triangle showing Melee beats Ranged, Ranged beats Flying, Flying beats Melee, alongside the Water-Fire-Earth-Lightning elemental cycle and Summoning Gate rules"
        >
          <defs>
            <marker id="rw-tri-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-brass)" />
            </marker>
          </defs>

          {/* Left panel: Combat Triangle */}
          <rect x="16" y="14" width="445" height="196" rx="12" className="svg-node-bg" strokeWidth="1.4" />
          <rect x="16" y="14" width="445" height="5" rx="2.5" fill="var(--accent-auracite)" />
          <text x="32" y="40" className="svg-title" fontSize="11.5">
            UNIT COMBAT TRIANGLE (DIRECTIONAL ADVANTAGE)
          </text>

          <rect x="168" y="54" width="140" height="38" rx="8" fill="var(--surface-elevated)" stroke="var(--accent-danger)" strokeWidth="1.4" />
          <text x="238" y="77" textAnchor="middle" className="svg-label" fontSize="12" fontWeight="700">
            MELEE (Vaan/Basch)
          </text>

          <rect x="36" y="144" width="156" height="38" rx="8" fill="var(--surface-elevated)" stroke="var(--accent-emerald)" strokeWidth="1.4" />
          <text x="114" y="167" textAnchor="middle" className="svg-label" fontSize="12" fontWeight="700">
            FLYING (Filo/Llyud)
          </text>

          <rect x="284" y="144" width="156" height="38" rx="8" fill="var(--surface-elevated)" stroke="var(--accent-auracite)" strokeWidth="1.4" />
          <text x="362" y="167" textAnchor="middle" className="svg-label" fontSize="12" fontWeight="700">
            RANGED (Balthier/Kytes)
          </text>

          <path d="M 284 92 L 348 140" className="svg-brass-stroke" strokeWidth="1.8" markerEnd="url(#rw-tri-arr)" />
          <path d="M 280 163 L 198 163" className="svg-brass-stroke" strokeWidth="1.8" markerEnd="url(#rw-tri-arr)" />
          <path d="M 126 140 L 192 92" className="svg-brass-stroke" strokeWidth="1.8" markerEnd="url(#rw-tri-arr)" />

          <text x="338" y="114" fill="var(--accent-brass)" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">
            BEATS
          </text>
          <text x="238" y="182" textAnchor="middle" fill="var(--accent-brass)" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">
            RANGED &gt; FLYING
          </text>
          <text x="108" y="114" fill="var(--accent-brass)" fontSize="10" fontFamily="JetBrains Mono, monospace" fontWeight="700">
            BEATS
          </text>

          {/* Right panel: Elements & Summoning Gates */}
          <rect x="480" y="14" width="464" height="196" rx="12" className="svg-node-bg" strokeWidth="1.4" />
          <rect x="480" y="14" width="464" height="5" rx="2.5" fill="var(--accent-brass)" />
          <text x="498" y="40" className="svg-title" fontSize="11.5">
            ELEMENTS, GATES &amp; RANK III SUMMONING RULES
          </text>

          <text x="498" y="68" fill="var(--accent-danger)" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="700">
            • Water &gt; Fire &gt; Earth &gt; Lightning &gt; Water (check exceptions!)
          </text>
          <text x="510" y="86" className="svg-sub" fontSize="10.4">
            Ramih = Water-weak; Shiva line = Fire-weak; Chaos Flare = Non-elem.
          </text>

          <text x="498" y="114" fill="var(--accent-auracite)" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="700">
            • Summoning Gates: Leaders ONLY capture (+10 Max Affinity)
          </text>
          <text x="510" y="132" className="svg-sub" fontSize="10.4">
            More leaders capture faster; KO’d Espers recover Affinity after delay.
          </text>

          <text x="498" y="160" fill="var(--accent-emerald)" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="700">
            • Rank III Cap: 1 Active Max · Gate-Summon Only (20–30 Aff.)
          </text>
          <text x="510" y="178" className="svg-sub" fontSize="10.4">
            Fortify raises whole species up to +5 Lv (AP cost: 1 → 2 → 3 → 4 → 5).
          </text>
          <text x="510" y="196" className="svg-sub" fontSize="10.4">
            Pact Cost: Rank I = 1 · Rank II = 2 · Rank III = 3 Auracite.
          </text>
        </svg>
      </div>
    </div>
  );
}
