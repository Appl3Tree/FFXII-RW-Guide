import { useEffect, useMemo, useState } from 'react';
import { BESTIARY_ENTRIES, TOMAJ_SHOP_SECTIONS } from '../../data/encyclopediaData';
import { resolveSpoilerString } from '../../lib/spoilerText';
import type { BestiaryCategory, EditionMode } from '../../types/guide';
import { SpoilerText } from '../ui/SpoilerText';

interface CodexViewProps {
  editionMode: EditionMode;
  spoilerSafe: boolean;
  focusRequest?: { id: string; seq: number } | null;
  onClearFocus?: () => void;
}

type CodexTab = 'bestiary' | 'tomaj';

const BESTIARY_PAGE_SIZE = 40;

const BESTIARY_FILTER_OPTIONS: readonly ('all' | BestiaryCategory)[] = [
  'all',
  'Story Boss',
  'Optional Esper Boss',
  'Midlight Superboss',
  'Key Foe',
  'Wild Monster',
  'Enemy Yarhi',
  'Sky Pirate & Aegyl Leader',
];

export function CodexView({
  editionMode,
  spoilerSafe,
  focusRequest,
  onClearFocus,
}: CodexViewProps) {
  const [section, setSection] = useState<CodexTab>('bestiary');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | BestiaryCategory>('all');
  const [showAllBestiary, setShowAllBestiary] = useState(false);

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
      setShowAllBestiary(true);
    }
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      onClearFocus?.();
    }, 100);
    return () => window.clearTimeout(timer);
  }, [focusRequest, onClearFocus]);

  useEffect(() => {
    if (editionMode === 'jp-2007' && category === 'Midlight Superboss') {
      setCategory('all');
    }
  }, [editionMode, category]);

  const visibleFilterOptions = useMemo(
    () =>
      editionMode === 'jp-2007'
        ? BESTIARY_FILTER_OPTIONS.filter((cat) => cat !== 'Midlight Superboss')
        : BESTIARY_FILTER_OPTIONS,
    [editionMode],
  );

  const editionBestiaryCount = useMemo(
    () => BESTIARY_ENTRIES.filter((entry) => !entry.editionOnly || entry.editionOnly === editionMode).length,
    [editionMode],
  );

  const normalizeSearch = (value: string) =>
    value.toLowerCase().replace(/[\u2018\u2019]/g, "'");

  const filteredBestiary = useMemo(() => {
    const terms = normalizeSearch(query).trim().split(/\s+/).filter(Boolean);
    return BESTIARY_ENTRIES.filter((entry) => {
      if (entry.editionOnly && entry.editionOnly !== editionMode) return false;
      if (category !== 'all' && entry.category !== category) return false;
      if (terms.length === 0) return true;
      const visibleName = spoilerSafe && entry.spoilerAlias ? entry.spoilerAlias : entry.name;
      const haystack = normalizeSearch(
        [
          visibleName,
          entry.category,
          resolveSpoilerString(entry.chapters, spoilerSafe),
          resolveSpoilerString(entry.unitAndElement, spoilerSafe),
          resolveSpoilerString(entry.weakness, spoilerSafe),
          resolveSpoilerString(entry.keyAttacks, spoilerSafe),
          resolveSpoilerString(entry.tactics, spoilerSafe),
        ].join(' '),
      );
      return terms.every((term) => haystack.includes(term));
    });
  }, [query, category, editionMode, spoilerSafe]);

  const visibleBestiary = useMemo(
    () => (showAllBestiary || query.trim() !== '' ? filteredBestiary : filteredBestiary.slice(0, BESTIARY_PAGE_SIZE)),
    [filteredBestiary, showAllBestiary, query],
  );

  const filteredTomaj = useMemo(() => {
    const terms = normalizeSearch(query).trim().split(/\s+/).filter(Boolean);
    if (terms.length === 0) return TOMAJ_SHOP_SECTIONS;
    return TOMAJ_SHOP_SECTIONS.filter((s) => {
      const haystack = normalizeSearch(
        [s.title, s.note, ...s.items.flatMap((i) => [i.name, i.price, i.detail])].join(' '),
      );
      return terms.every((term) => haystack.includes(term));
    });
  }, [query]);

  return (
    <div className="space-y-5">
      <div className="rw-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-auracite)]">
              Enemies &amp; Equipment
            </p>
            <h1 className="font-display text-xl font-bold text-[var(--ink-primary)]">
              Bestiary ({editionBestiaryCount} Bosses, Monsters &amp; Yarhi) &amp; Tomaj Sky Saloon Shop
            </h1>
          </div>
          <div className="flex gap-2" role="group" aria-label="Codex sections">
            <button
              type="button"
              aria-pressed={section === 'bestiary'}
              onClick={() => {
                setSection('bestiary');
                setCategory('all');
                setShowAllBestiary(false);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                section === 'bestiary'
                  ? 'tab-pill-active'
                  : 'border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink-secondary)]'
              }`}
            >
              Bestiary ({editionBestiaryCount})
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
            onChange={(e) => {
              setQuery(e.target.value);
              setShowAllBestiary(false);
            }}
            placeholder={
              section === 'bestiary'
                ? 'Search Ba’Gamnan, Antlion, Shivan, Sky Samurai, Bahamut, Zodiark…'
                : 'Search Gold Earrings, Mythril Gloves, Goblin Pouch, Golden Ring…'
            }
            aria-label="Filter Bestiary or Tomaj Shop"
            className="rw-input min-w-[220px] flex-1 rounded-xl px-3 py-2 text-xs"
          />
          {section === 'bestiary' && (
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter bestiary by enemy category">
              {visibleFilterOptions.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={category === cat}
                  onClick={() => {
                    setCategory(cat);
                    setShowAllBestiary(false);
                  }}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                    category === cat
                      ? 'tab-pill-active'
                      : 'border border-[var(--border-subtle)] bg-[var(--surface-elevated)] text-[var(--ink-secondary)]'
                  }`}
                >
                  {cat === 'all' ? 'All' : cat}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {section === 'bestiary' ? (
        filteredBestiary.length === 0 ? (
          <p role="status" className="rw-card rounded-2xl p-8 text-center text-sm text-[var(--ink-muted)]">
            {query.trim()
              ? `No bestiary entries match "${query.trim()}".`
              : 'No bestiary entries match the current filter.'}
          </p>
        ) : (
        <div className="space-y-3">
          <p role="status" className="font-mono text-xs text-[var(--ink-muted)]">
            Showing {visibleBestiary.length} of {filteredBestiary.length} matching entries
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            {visibleBestiary.map((entry) => {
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
                    <SpoilerText text={entry.chapters} spoilerSafe={spoilerSafe} /> ·{' '}
                    <SpoilerText text={entry.unitAndElement} spoilerSafe={spoilerSafe} /> · Weak:{' '}
                    <SpoilerText text={entry.weakness} spoilerSafe={spoilerSafe} />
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
          {!showAllBestiary && visibleBestiary.length < filteredBestiary.length && (
            <div className="text-center">
              <button
                type="button"
                onClick={() => setShowAllBestiary(true)}
                className="btn-secondary rounded-xl px-4 py-2 text-xs font-semibold"
              >
                Show all {filteredBestiary.length} matching entries
              </button>
            </div>
          )}
        </div>
        )
      ) : filteredTomaj.length === 0 ? (
        <p role="status" className="rw-card rounded-2xl p-8 text-center text-sm text-[var(--ink-muted)]">
          {query.trim()
            ? `No Tomaj Sky Saloon items match "${query.trim()}".`
            : 'No Tomaj Sky Saloon items match the current filter.'}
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
