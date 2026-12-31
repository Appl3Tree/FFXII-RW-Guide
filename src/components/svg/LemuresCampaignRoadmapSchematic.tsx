import type { EditionMode } from '../../types/guide';

interface LemuresCampaignRoadmapSchematicProps {
  editionMode: EditionMode;
  spoilerSafe: boolean;
  onSelectStop?: (stopId: string) => void;
}

export function LemuresCampaignRoadmapSchematic({
  editionMode,
  spoilerSafe,
  onSelectStop,
}: LemuresCampaignRoadmapSchematicProps) {
  const ch10Sub = spoilerSafe ? 'M44–45 · Lv.99 Final Boss' : 'Feolthanos Exultant (Lv.99)';
  const deepBadge =
    editionMode === 'jp-2007'
      ? '81/81 Secret Ending'
      : spoilerSafe
        ? 'F10 Superboss + Anastasia'
        : 'Yiazmat +10 Anastasia';

  const nodes: {
    id: string;
    stopId: string;
    title: string;
    sub: string;
    badge: string;
    x: number;
    y: number;
    w: number;
    accent: string;
  }[] = [
    { id: 'n1', stopId: 'wt-00-prologue', title: 'Prologue–Ch. 2', sub: 'M01–10 · Galbana & Zephyr', badge: 'Ring of Pacts Opens', x: 18, y: 48, w: 222, accent: 'var(--accent-auracite)' },
    { id: 'n2', stopId: 'wt-03-ch3', title: 'Ch. 3–4 · Noticeboard', sub: 'M11–20 · M46–53 · Belias', badge: 'M53 Opens (Do Early!)', x: 256, y: 48, w: 222, accent: 'var(--accent-brass)' },
    { id: 'n3', stopId: 'wt-05-ch5', title: 'Ch. 5 · Stranded', sub: 'M21–24 · Tswarra · Odin', badge: 'No Airship / Synthesis', x: 494, y: 48, w: 222, accent: 'var(--accent-emerald)' },
    { id: 'n4', stopId: 'wt-06-ch6-part1', title: 'Ch. 6 · HARD CUTOFF', sub: 'Before M29 (6-5 Betrayal!)', badge: 'FINISH M53, M55 & M59!', x: 732, y: 48, w: 210, accent: 'var(--accent-danger)' },
    { id: 'n5', stopId: 'wt-08-ch7', title: 'Ch. 7–8 · Lesrekta & Feol', sub: 'M30–39 · M60–68 · Chaos', badge: 'Anastasia Sword (Ch. 7)', x: 18, y: 174, w: 294, accent: 'var(--accent-brass)' },
    { id: 'n6', stopId: 'wt-10-ch9', title: 'Ch. 9–10 · Endgame Hunts', sub: 'M40–43 · M69–81 · 3 Bosses', badge: 'Bahamut · Zodiark · Gilgamesh', x: 334, y: 174, w: 300, accent: 'var(--accent-auracite)' },
    {
      id: 'n7',
      stopId: editionMode === 'jp-2007' ? 'wt-13-ch10-finale' : 'wt-12-midlight-deep',
      title: editionMode === 'jp-2007' ? 'Ch. 10 · Womb Finale' : 'Midlight’s Deep & Finale',
      sub: ch10Sub,
      badge: deepBadge,
      x: 656,
      y: 174,
      w: 286,
      accent: 'var(--accent-emerald)',
    },
  ];

  return (
    <div className="rw-card overflow-hidden rounded-2xl p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-auracite)]">
            Verified Lemurés Sky-Chart &amp; Missable Cutoff Map
          </p>
          <h3 className="font-display text-base font-bold text-[var(--ink-primary)]">
            Prologue → Ch. 6-5 Hard Cutoff (M53 / M55 / M59) → 81/81 Secret Ending &amp; Midlight’s Deep
          </h3>
        </div>
        <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--ink-secondary)]">
          81 Numbered Missions = 100% + Lv. 99 Finale
        </span>
      </div>

      <div className="overflow-x-auto pb-1">
        <svg
          viewBox="0 0 960 278"
          className="h-auto min-w-[680px] w-full"
          role="group"
          aria-label="Interactive FFXII Revenant Wings roadmap showing Prologue through Chapter 10, the permanent Ch. 6-5 cutoff for Missions 53, 55, and 59, Anastasia in Chapter 7, endgame hunts, and NA/EU Midlight's Deep"
        >
          <defs>
            <marker id="rw-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-auracite)" />
            </marker>
          </defs>

          <text x="18" y="28" className="svg-title" fontSize="11.5">
            ACT I (PROLOGUE–CH. 6): RING OF PACTS, NOTICEBOARD &amp; THE ONLY 3 MISSABLES (M53 / M55 / M59)
          </text>
          <text x="185" y="158" className="svg-title" fontSize="11.5">
            ACT II (CH. 7–10 &amp; MIDLIGHT’S DEEP): ANASTASIA, 51 ESPERS, 81/81 MISSIONS &amp; LV. 99 FINALE
          </text>

          <path d="M 240 85 L 252 85" className="svg-auracite-stroke" strokeWidth="1.6" markerEnd="url(#rw-arr)" />
          <path d="M 478 85 L 490 85" className="svg-auracite-stroke" strokeWidth="1.6" markerEnd="url(#rw-arr)" />
          <path d="M 716 85 L 728 85" className="svg-auracite-stroke" strokeWidth="1.6" markerEnd="url(#rw-arr)" />
          <path d="M 837 122 L 837 138 L 165 138 L 165 170" fill="none" className="svg-brass-stroke" strokeWidth="1.6" strokeDasharray="5 3" markerEnd="url(#rw-arr)" />
          <path d="M 312 211 L 330 211" className="svg-auracite-stroke" strokeWidth="1.6" markerEnd="url(#rw-arr)" />
          <path d="M 634 211 L 652 211" className="svg-auracite-stroke" strokeWidth="1.6" markerEnd="url(#rw-arr)" />

          {nodes.map((n) => (
            <g
              key={n.id}
              onClick={() => onSelectStop?.(n.stopId)}
              onKeyDown={(e) => {
                if (onSelectStop && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onSelectStop(n.stopId);
                }
              }}
              role={onSelectStop ? 'button' : undefined}
              tabIndex={onSelectStop ? 0 : undefined}
              aria-label={onSelectStop ? `Jump to walkthrough at ${n.title}` : undefined}
              className={onSelectStop ? 'svg-interactive-node cursor-pointer' : undefined}
            >
              <rect x={n.x} y={n.y} width={n.w} height="74" rx="10" className="svg-node-bg" strokeWidth="1.4" />
              <rect x={n.x} y={n.y} width={n.w} height="5" rx="2.5" fill={n.accent} />
              <text x={n.x + 12} y={n.y + 26} className="svg-label" fontSize="11.5" fontWeight="700">
                {n.title}
              </text>
              <text x={n.x + 12} y={n.y + 44} className="svg-sub" fontSize="10.2">
                {n.sub}
              </text>
              <text x={n.x + 12} y={n.y + 62} fill={n.accent} fontSize="9.8" fontFamily="JetBrains Mono, monospace" fontWeight="700">
                {n.badge}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
