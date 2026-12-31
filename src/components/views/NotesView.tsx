import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  MAX_IMPORT_BYTES,
  MAX_NOTES_LENGTH,
  parseBackupJson,
  sanitizeCompanionText,
  serializeBackupJson,
} from '../../lib/storage';
import { SYNC_STATUS_COPY } from '../../data/guideMeta';
import type { GuideStateV2, SyncStatus } from '../../types/guide';

const BACKUP_TOO_LARGE = 'That backup file is too large to load.';

function formatImportError(error: string): string {
  if (error.startsWith('This backup belongs to ')) return 'That backup file belongs to a different guide.';
  switch (error) {
    case 'Backup file is empty.':
      return 'That backup file is empty.';
    case 'Backup file exceeds the 512 KiB safety limit.':
      return BACKUP_TOO_LARGE;
    case 'Unsupported backup schemaVersion.':
      return 'That backup file was made with an unsupported version of this guide.';
    default:
      return 'That file is not a valid Revenant Wings backup file.';
  }
}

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
    setStatusMsg({ kind: 'ok', text: 'Backup file saved.' });
  };

  const handleImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      setStatusMsg({ kind: 'err', text: BACKUP_TOO_LARGE });
      return;
    }
    try {
      const res = parseBackupJson(await file.text(), allowedIds);
      if (!res.ok) {
        setStatusMsg({ kind: 'err', text: formatImportError(res.error) });
        return;
      }
      onImportState(res.state);
      setStatusMsg({
        kind: 'ok',
        text: 'Backup loaded. Your checklist and notes have been restored.',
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
              Personal Notes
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
          Jot down what you’ve done or what you want to try next. Notes are saved automatically on
          this device. Sign in to sync them with your cloud account.
        </p>
        <textarea
          value={draftNotes}
          onChange={(e) => handleChange(e.target.value)}
          onBlur={handleBlur}
          rows={14}
          maxLength={MAX_NOTES_LENGTH}
          placeholder="Example: Check the Ship’s Log for Missions 53, 55, and 59 before starting Mission 6-4."
          aria-label="Personal Airship Log notes"
          className="rw-input mt-3 w-full rounded-xl p-3.5 font-mono text-xs leading-relaxed"
        />
      </section>

      <section className="space-y-4">
        <div className="rw-card rounded-2xl p-5">
          <h2 className="font-display text-lg font-bold text-[var(--ink-primary)]">
            Cloud Account &amp; Backup Files
          </h2>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            {SYNC_STATUS_COPY[syncStatus]}
          </p>
          <div className="mt-4 space-y-2.5">
            <button type="button" onClick={onOpenAuth} className="btn-primary w-full rounded-xl px-4 py-2.5 text-xs font-semibold">
              Manage Cloud Account
            </button>
            <button type="button" onClick={handleExport} className="btn-secondary w-full rounded-xl px-4 py-2.5 text-xs font-semibold">
              Save Backup File
            </button>
            <input ref={fileInputRef} type="file" accept="application/json,.json" onChange={(e) => void handleImport(e)} className="hidden" />
            <button type="button" onClick={() => fileInputRef.current?.click()} className="btn-secondary w-full rounded-xl px-4 py-2.5 text-xs font-semibold">
              Load Backup File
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
            Reset Progress on This Device
          </h2>
          <p className="mt-1 text-xs text-[var(--ink-secondary)]">
            Clear your checklist and notes. Your theme and edition settings will stay the same.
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
