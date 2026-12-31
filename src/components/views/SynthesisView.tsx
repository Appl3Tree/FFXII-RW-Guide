import { useEffect, useState } from 'react';
import {
  ANASTASIA_SCALING,
  MATERIAL_FARM_ROUTES,
  QUALITY_FORMULA,
  RECIPE_BOOKS,
  TOP_FORGE_RECIPES,
} from '../../data/synthesisData';
import type { EditionMode } from '../../types/guide';
import { CuSithQualityFormulaSchematic } from '../svg/CuSithQualityFormulaSchematic';
import { SpoilerText } from '../ui/SpoilerText';

interface SynthesisViewProps {
  checked: Record<string, boolean>;
  onToggle: (id: string) => void;
  editionMode: EditionMode;
  spoilerSafe: boolean;
  focusRequest?: { id: string; seq: number } | null;
  onClearFocus?: () => void;
}

type SynthTab = 'books' | 'forges' | 'farming';

export function SynthesisView({
  checked,
  onToggle,
  editionMode,
  spoilerSafe,
  focusRequest,
  onClearFocus,
}: SynthesisViewProps) {
  const [subTab, setSubTab] = useState<SynthTab>('books');

  useEffect(() => {
    if (!focusRequest) return;
    const id = focusRequest.id;
    if (TOP_FORGE_RECIPES.some((r) => r.id === id) || id === 'anastasia-scaling') {
      setSubTab('forges');
    } else if (MATERIAL_FARM_ROUTES.some((f) => f.id === id)) {
      setSubTab('farming');
    } else if (RECIPE_BOOKS.some((b) => b.id === id)) {
      setSubTab('books');
    }
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      onClearFocus?.();
    }, 100);
    return () => window.clearTimeout(timer);
  }, [focusRequest, onClearFocus]);

  const booksOwned = RECIPE_BOOKS.filter((b) => checked[b.id]).length;
  const visibleFarms = MATERIAL_FARM_ROUTES.filter(
    (r) => !r.editionOnly || r.editionOnly === editionMode,
  );

  return (
    <div className="space-y-5">
      <div className="rw-card rounded-2xl p-5">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-brass)]">
          Cu Sith’s Galbana Weapon Forge (Weapons ONLY — Armor/Accessories via Tomaj &amp; Missions)
        </p>
        <h1 className="font-display text-xl font-bold text-[var(--ink-primary)]">
          15 Recipe Books ({booksOwned}/15), Top High-Grade Forges &amp; Material Farming
        </h1>

        <div className="mt-3 flex flex-wrap gap-2">
          {(
            [
              ['books', `15 Recipe Books (${booksOwned}/15)`],
              ['forges', `Top High-Grade Forges (${TOP_FORGE_RECIPES.length}) & Anastasia`],
              ['farming', `Material Farm Routes (${visibleFarms.length})`],
            ] as [SynthTab, string][]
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

      <CuSithQualityFormulaSchematic />

      {subTab === 'books' && (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {RECIPE_BOOKS.map((book) => (
            <div key={book.id} id={book.id} className="rw-card flex items-start gap-3 rounded-2xl p-4 text-xs">
              <input
                id={`chk-${book.id}`}
                type="checkbox"
                checked={checked[book.id] === true}
                onChange={() => onToggle(book.id)}
                className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[var(--accent-auracite)]"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor={`chk-${book.id}`}
                    className="cursor-pointer font-display text-sm font-bold text-[var(--ink-primary)]"
                  >
                    {book.name}
                  </label>
                  <span className="rw-badge-brass rounded px-2 py-0.5 font-mono text-[10px] font-bold">
                    {book.recipeCount} recipes
                  </span>
                </div>
                <p className="font-mono text-[10.5px] text-[var(--accent-auracite)]">
                  {book.acquisition}
                </p>
                <p className="text-[var(--ink-secondary)]">{book.notableForges}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {subTab === 'forges' && (
        <div className="space-y-4">
          <div id="anastasia-scaling" className="rw-callout-emerald rounded-2xl p-4 text-xs">
            <h2 className="font-display text-base font-bold text-[var(--ink-primary)]">
              Special Story Sword: Anastasia (NOT a Cu Sith Recipe!)
            </h2>
            <p className="mt-1 text-[var(--ink-primary)]">
              <strong>Base Stats:</strong> {ANASTASIA_SCALING.baseStats} ·{' '}
              <strong>Acquisition:</strong> {ANASTASIA_SCALING.acquisition}
            </p>
            <p className="mt-1 text-[var(--ink-secondary)]">
              <strong>Midlight&apos;s Deep Scaling (NA/EU):</strong>{' '}
              <SpoilerText text={ANASTASIA_SCALING.perRunBonus} spoilerSafe={spoilerSafe} /> (
              {ANASTASIA_SCALING.capNote})
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {TOP_FORGE_RECIPES.map((r) => (
              <article key={r.id} id={r.id} className="rw-card rounded-2xl p-4 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-[var(--ink-primary)]">
                    {r.weapon}
                  </h3>
                  <span className="rw-badge-auracite rounded px-2 py-0.5 font-mono text-[10px] font-bold">
                    {r.leader}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[10.5px] text-[var(--accent-brass)]">
                  Book: {r.book}
                </p>
                <p className="mt-1 text-[var(--ink-primary)]">
                  <strong>High-Grade Materials:</strong> {r.highIngredients}
                </p>
                <p className="mt-1 text-[11px] text-[var(--ink-secondary)]">{r.statsNote}</p>
              </article>
            ))}
          </div>

          <div className="rw-card rounded-2xl p-4 text-xs">
            <h2 className="font-display text-sm font-bold text-[var(--ink-primary)]">
              Exact Quality-Point Bonus Table (Low = 1 · Med = 2 · High = 3)
            </h2>
            <div className="mt-2 grid gap-2 sm:grid-cols-4 lg:grid-cols-7">
              {QUALITY_FORMULA.map((q) => (
                <div
                  key={q.points}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-2.5 text-center font-mono"
                >
                  <p className="font-bold text-[var(--ink-primary)]">{q.points} pts</p>
                  <p className="text-[var(--accent-auracite)]">{q.atkBonus}</p>
                  <p className="text-[10.5px] text-[var(--accent-brass)]">Stat {q.statMult}</p>
                  <p className="text-[10px] text-[var(--ink-muted)]">Sell {q.sellMult}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {subTab === 'farming' && (
        <div className="grid gap-3 md:grid-cols-2">
          {visibleFarms.map((f) => (
            <article key={f.id} id={f.id} className="rw-card rounded-2xl p-4 text-xs">
              <h2 className="font-display text-base font-bold text-[var(--accent-brass)]">
                {f.materials}
              </h2>
              <p className="mt-1 font-mono text-[11px] text-[var(--accent-auracite)]">
                Best Farm: {f.bestSource}
              </p>
              <p className="mt-1 text-[var(--ink-secondary)]">{f.tip}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
