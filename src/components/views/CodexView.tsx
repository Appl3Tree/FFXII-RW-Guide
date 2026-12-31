import { useEffect, useMemo, useState } from 'react';
import { BESTIARY_ENTRIES, TOMAJ_SHOP_SECTIONS } from '../../data/encyclopediaData';
import { resolveSpoilerString } from '../../lib/spoilerText';
import type { EditionMode } from '../../types/guide';
import { SpoilerText } from '../ui/SpoilerText';

interface CodexViewProps {
  editionMode: EditionMode;
  spoilerSafe: boolean;
  focusRequest?: { id: string; seq: number } | null;
  onClearFocus?: () => void;
}

type CodexTab = 'bestiary' | 'tomaj';

export function CodexView({
  editionMode,
  spoilerSafe,
  focusRequest,
  onClearFocus,
}: CodexViewProps) {
  const [section, setSection] = useState<CodexTab>('bestiary');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('all');

  useEffect(() => {
    if (!focusRequest) return;
    const id = focusRequest.id;
    if (TOMAJ_SHOP_SECTIONS.some((t) => t.id === id)) {
      setSection('tomaj');
      setQuery('');
    } else if (BESTIARY_ENTRIES.some((b) => b.id === id)) {
      setSection('bestiary');
      setCategory('all');
      setQuery('');
    }
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      onClearFocus?.();
    }, 100);
    return () => window.clearTimeout(timer);
  }, [focusRequest, onClearFocus]);

  const filteredBestiary = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BESTIARY_ENTRIES.filter((entry) => {
      if (entry.editionOnly && entry.editionOnly !== editionMode) return false;
      if (category !== 'all' && entry.category !== category) return false;
      if (!q) return true;
      const visibleName = spoilerSafe && entry.spoilerAlias ? entry.spoilerAlias : entry.name;
      const visibleTactics = resolveSpoilerString(entry.tactics, spoilerSafe);
      const visibleAttacks = resolveSpoilerString(entry.keyAttacks, spoilerSafe);
      return (
        visibleName.toLowerCase().includes(q) ||
        entry.chapters.toLowerCase().includes(q) ||
        entry.weakness.toLowerCase().includes(q) ||
        visibleAttacks.toLowerCase().includes(q) ||
        visibleTactics.toLowerCase().includes(q)
      );
    });
  }, [query, category, editionMode, spoilerSafe]);

  const filteredTomaj = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return TOMAJ_SHOP_SECTIONS;
    return TOMAJ_SHOP_SECTIONS.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.items.some(
          (i) => i.name.toLowerCase().includes(q) || i.detail.toLowerCase().includes(q),
        ),
    );
  }, [query]);

  return (
    <div className="space-y-5">
      <div className="rw-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-auracite)]">
              On-Demand Reference Encyclopedia
            </p>
            <h1 className="font-display text-xl font-bold text-[var(--ink-primary)]">
              Bestiary ({BESTIARY_ENTRIES.length} Bosses &amp; Foes) &amp; Tomaj Sky Saloon Shop
            </h1>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              aria-pressed={section === 'bestiary'}
              onClick={() => {
                setSection('bestiary');
                setCategory('all');
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                section === 'bestiary'
                  ? 'tab-pill-active'
                  : 'border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink-secondary)]'
              }`}
            >
              Bestiary ({BESTIARY_ENTRIES.length})
            </button>
            <button
              type="button"
              aria-pressed={section === 'tomaj'}
              onClick={() => setSection('tomaj')}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                section === 'tomaj'
                  ? 'tab-pill-active'
                  : 'border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink-secondary)]'
              }`}
            >
              Tomaj Sky Saloon ({TOMAJ_SHOP_SECTIONS.length})
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              section === 'bestiary'
                ? 'Search Ba’Gamnan, Judge of Wings, Bahamut, Zodiark, Gilgamesh…'
                : 'Search Gold Earrings, Mythril Gloves, Goblin Pouch, Golden Ring…'
            }
            aria-label="Filter Bestiary or Tomaj Shop"
            className="rw-input flex-1 rounded-xl px-3 py-2 text-xs"
          />
          {section === 'bestiary' && (
            <div className="flex flex-wrap gap-1.5">
              {['all', 'Story Boss', 'Optional Esper Boss', 'Midlight Superboss', 'Key Foe'].map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={category === cat}
                    onClick={() => setCategory(cat)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                      category === cat
                        ? 'tab-pill-active'
                        : 'border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {cat === 'all' ? 'All' : cat}
                  </button>
                ),
              )}
            </div>
          )}
        </div>
      </div>

      {section === 'bestiary' ? (
        filteredBestiary.length === 0 ? (
          <p role="status" className="rw-card rounded-2xl p-8 text-center text-sm text-[var(--ink-muted)]">
            No bestiary entries match &ldquo;{query}&rdquo;.
          </p>
        ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filteredBestiary.map((entry) => {
            const nameText =
              spoilerSafe && entry.spoilerAlias
                ? `[[SPOILER:${entry.spoilerAlias}|${entry.name}]]`
                : entry.name;
            return (
              <article key={entry.id} id={entry.id} className="rw-card rounded-2xl p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-[var(--ink-primary)]">
                    <SpoilerText text={nameText} spoilerSafe={spoilerSafe} />
                  </h2>
                  <span className="rw-badge-auracite rounded px-2 py-0.5 font-mono text-[10px] font-bold">
                    {entry.category}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-[var(--accent-brass)]">
                  {entry.chapters} · {entry.unitAndElement} · Weak: {entry.weakness}
                </p>
                <p className="mt-1 text-[var(--ink-secondary)]">
                  <strong className="text-[var(--ink-primary)]">Key Attacks:</strong>{' '}
                  <SpoilerText text={entry.keyAttacks} spoilerSafe={spoilerSafe} />
                </p>
                <p className="mt-1 text-[var(--ink-primary)]">
                  <SpoilerText text={entry.tactics} spoilerSafe={spoilerSafe} />
                </p>
              </article>
            );
          })}
        </div>
        )
      ) : filteredTomaj.length === 0 ? (
        <p role="status" className="rw-card rounded-2xl p-8 text-center text-sm text-[var(--ink-muted)]">
          No Tomaj Sky Saloon items match &ldquo;{query}&rdquo;.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredTomaj.map((sec) => (
            <article key={sec.id} id={sec.id} className="rw-card rounded-2xl p-4 text-xs">
              <h2 className="font-display text-base font-bold text-[var(--ink-primary)]">
                {sec.title}
              </h2>
              <p className="mt-0.5 text-[11px] text-[var(--accent-auracite)]">{sec.note}</p>
              <ul className="mt-2.5 space-y-1.5">
                {sec.items.map((item) => (
                  <li
                    key={item.name}
                    className="rw-divider-row flex items-center justify-between gap-2 pb-1 last:border-none"
                  >
                    <span className="text-[var(--ink-primary)]">
                      <strong>{item.name}</strong>{' '}
                      <span className="text-[var(--ink-muted)]">({item.detail})</span>
                    </span>
                    <span className="shrink-0 font-mono font-semibold text-[var(--accent-brass)]">
                      {item.price}
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
