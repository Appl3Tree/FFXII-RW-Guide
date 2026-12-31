import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  MAX_IMPORT_BYTES,
  MAX_NOTES_LENGTH,
  parseBackupJson,
  sanitizeCompanionText,
  serializeBackupJson,
} from '../../lib/storage';
import type { GuideStateV2, SyncStatus } from '../../types/guide';

interface NotesViewProps {
  state: GuideStateV2;
  allowedIds: Set<string>;
  syncStatus: SyncStatus;
  onSetNotes: (text: string) => void;
  onImportState: (next: GuideStateV2) => void;
  onResetProgress: () => void;
  onOpenAuth: () => void;
}

export function NotesView({
  state,
  allowedIds,
  syncStatus,
  onSetNotes,
  onImportState,
  onResetProgress,
  onOpenAuth,
}: NotesViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [draftNotes, setDraftNotes] = useState(state.notes);
  const draftRef = useRef(draftNotes);
  draftRef.current = draftNotes;
  const savedRef = useRef(state.notes);
  savedRef.current = state.notes;
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    draftRef.current = state.notes;
    setDraftNotes(state.notes);
  }, [state.notes]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (draftRef.current !== savedRef.current) onSetNotes(draftRef.current);
    };
  }, [onSetNotes]);

  const handleChange = (val: string) => {
    const clean = sanitizeCompanionText(val);
    setDraftNotes(clean);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      onSetNotes(clean);
    }, 250);
  };

  const handleBlur = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (draftRef.current !== savedRef.current) onSetNotes(draftRef.current);
  };

  const handleExport = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const freshNotes = sanitizeCompanionText(draftRef.current);
    if (freshNotes !== state.notes) onSetNotes(freshNotes);
    const json = serializeBackupJson({ ...state, notes: freshNotes });
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ff12-rw-guide-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg({ kind: 'ok', text: 'Exported JSON backup cleanly.' });
  };

  const handleImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      setStatusMsg({ kind: 'err', text: 'Backup file exceeds the 512 KiB safety limit.' });
      return;
    }
    try {
      const res = parseBackupJson(await file.text(), allowedIds);
      if (!res.ok) {
        setStatusMsg({ kind: 'err', text: res.error });
        return;
      }
      onImportState(res.state);
      setStatusMsg({
        kind: 'ok',
        text: `Imported ${Object.keys(res.state.checked).length} checked items and notes safely.`,
      });
    } catch {
      setStatusMsg({ kind: 'err', text: 'Could not read the selected file.' });
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <section className="rw-card rounded-2xl p-5 lg:col-span-2">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--accent-auracite)]">
              Personal Galbana Scratchpad
            </p>
            <h1 className="font-display text-xl font-bold text-[var(--ink-primary)]">
              Airship Log &amp; Squad Notes
            </h1>
          </div>
          <span className="font-mono text-xs text-[var(--ink-muted)]">
            {draftNotes.length} / {MAX_NOTES_LENGTH}
          </span>
        </div>
        <p className="mt-1 text-xs text-[var(--ink-secondary)]">
          Track Cu Sith forge counts, Midlight&apos;s Deep Anastasia clears, or your 5-Leader Gambits.
          Saved automatically to local storage &amp; Firebase Cloud Sync.
        </p>
        <textarea
          value={draftNotes}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={handleBlur}
          rows={14}
          maxLength={MAX_NOTES_LENGTH}
          placeholder="Example:&#10;- Ch. 6: Cleared M53, M55, and M59 BEFORE starting 6-5!&#10;- Equipped Embroidered Tippet (Ashe) & Goblin Pouch (Kytes) for Midlight's Deep F1/F6&#10;- Anastasia clears completed: 3 (+30 all stats)"
          aria-label="Personal Airship Log notes"
          className="rw-input mt-3 w-full rounded-xl p-3.5 font-mono text-xs leading-relaxed"
        />
      </section>

      <section className="space-y-4">
        <div className="rw-card rounded-2xl p-5">
          <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
            Cloud Sync &amp; JSON Backup
          </h2>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            Sync status: <strong className="font-mono uppercase">{syncStatus}</strong>
          </p>
          <div className="mt-4 space-y-2.5">
            <button type="button" onClick={onOpenAuth} className="btn-primary w-full rounded-xl px-4 py-2.5 text-xs font-semibold">
              Manage Cloud Sync Account
            </button>
            <button type="button" onClick={handleExport} className="btn-secondary w-full rounded-xl px-4 py-2.5 text-xs font-semibold">
              Export JSON Backup
            </button>
            <input ref={fileInputRef} type="file" accept="application/json,.json" onChange={(e) => void handleImport(e)} className="hidden" />
            <button type="button" onClick={() => fileInputRef.current?.click()} className="btn-secondary w-full rounded-xl px-4 py-2.5 text-xs font-semibold">
              Import JSON Backup
            </button>
          </div>
          {statusMsg && (
            <p
              role={statusMsg.kind === 'err' ? 'alert' : 'status'}
              className={`mt-3 rounded-lg px-3 py-2 text-xs ${
                statusMsg.kind === 'err'
                  ? 'rw-callout-danger text-[var(--accent-danger)]'
                  : 'rw-callout-emerald text-[var(--accent-emerald)]'
              }`}
            >
              {statusMsg.text}
            </p>
          )}
        </div>

        <div className="rw-card rounded-2xl p-5">
          <h2 className="font-display text-base font-bold text-[var(--accent-danger)]">
            Reset Local Progress
          </h2>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            Clears all checked milestones and notes while preserving theme &amp; edition settings.
          </p>
          {!confirmReset ? (
            <button type="button" onClick={() => setConfirmReset(true)} className="rw-btn-danger-soft mt-3 w-full rounded-xl px-4 py-2 text-xs font-semibold">
              Reset Checklist Progress…
            </button>
          ) : (
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                  setStatusMsg({ kind: 'ok', text: 'Checklist progress cleared.' });
                }}
                className="rw-btn-danger-solid flex-1 rounded-xl px-3 py-2 text-xs font-bold"
              >
                Confirm Reset
              </button>
              <button type="button" onClick={() => setConfirmReset(false)} className="btn-secondary flex-1 rounded-xl px-3 py-2 text-xs font-semibold">
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
