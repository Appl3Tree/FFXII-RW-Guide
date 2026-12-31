import { useEffect, useRef } from 'react';
import { EDITION_META } from '../../data/guideMeta';
import { TRACKABLE_MAP } from '../../data/trackables';
import { resolveSpoilerString } from '../../lib/spoilerText';
import type { SyncConflict } from '../../types/guide';

interface SyncConflictModalProps {
  conflict: SyncConflict | null;
  spoilerSafe: boolean;
  onResolve: (choice: 'local' | 'cloud' | 'merge') => void;
}

export function SyncConflictModal({
  conflict,
  spoilerSafe,
  onResolve,
}: SyncConflictModalProps) {
  const mergeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!conflict) return;
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const timer = window.setTimeout(() => mergeBtnRef.current?.focus(), 20);
    return () => {
      window.clearTimeout(timer);
      window.setTimeout(() => previousFocusRef.current?.focus(), 0);
    };
  }, [conflict]);

  if (!conflict) return null;

  const localCount = Object.values(conflict.localState.checked).filter(Boolean).length;
  const cloudCount = Object.values(conflict.cloudState.checked).filter(Boolean).length;
  const notesDiffer = conflict.localState.notes.trim() !== conflict.cloudState.notes.trim();
  const editionDiffers =
    conflict.localState.preferences.editionMode !== conflict.cloudState.preferences.editionMode;
  const guideModeDiffers =
    conflict.localState.preferences.guideMode !== conflict.cloudState.preferences.guideMode;
  const spoilerDiffers =
    conflict.localState.preferences.spoilerSafe !== conflict.cloudState.preferences.spoilerSafe;
  const localUpdatedAt =
    conflict.localState.updatedAt > 0
      ? new Date(conflict.localState.updatedAt).toLocaleString()
      : 'Unknown';
  const cloudUpdatedAt =
    conflict.cloudState.updatedAt > 0
      ? new Date(conflict.cloudState.updatedAt).toLocaleString()
      : 'Unknown';

  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="conflict-modal-title"
      aria-describedby="conflict-modal-desc"
    >
      <div className="rw-card w-full max-w-2xl rounded-2xl p-6 shadow-2xl">
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent-brass)]">
          Two Copies of Your Progress
        </p>
        <h2 id="conflict-modal-title" className="font-display text-xl font-bold text-[var(--ink-primary)]">
          Choose Which Progress to Keep
        </h2>
        <p id="conflict-modal-desc" className="mt-1 text-sm text-[var(--ink-secondary)]">
          The progress saved on this device doesn’t match your cloud save. Choose one copy, or keep
          every checked item from both saves.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-4">
            <h3 className="font-display text-sm font-bold text-[var(--ink-primary)]">This Device</h3>
            <p className="mt-1 font-mono text-xs text-[var(--accent-auracite)]">{localCount} items checked</p>
            <p className="text-[11px] text-[var(--ink-muted)]">Updated: {localUpdatedAt}</p>
            {conflict.onlyLocalIds.length > 0 && (
              <ul className="mt-2 space-y-1 text-xs text-[var(--ink-secondary)]">
                {conflict.onlyLocalIds.slice(0, 5).map((id) => (
                  <li key={id} className="truncate">
                    + {resolveSpoilerString(TRACKABLE_MAP.get(id)?.label ?? id, spoilerSafe)}
                  </li>
                ))}
                {conflict.onlyLocalIds.length > 5 && (
                  <li className="text-[var(--ink-muted)]">+{conflict.onlyLocalIds.length - 5} more…</li>
                )}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-4">
            <h3 className="font-display text-sm font-bold text-[var(--ink-primary)]">Cloud Save</h3>
            <p className="mt-1 font-mono text-xs text-[var(--accent-emerald)]">{cloudCount} items checked</p>
            <p className="text-[11px] text-[var(--ink-muted)]">Updated: {cloudUpdatedAt}</p>
            {conflict.onlyCloudIds.length > 0 && (
              <ul className="mt-2 space-y-1 text-xs text-[var(--ink-secondary)]">
                {conflict.onlyCloudIds.slice(0, 5).map((id) => (
                  <li key={id} className="truncate">
                    + {resolveSpoilerString(TRACKABLE_MAP.get(id)?.label ?? id, spoilerSafe)}
                  </li>
                ))}
                {conflict.onlyCloudIds.length > 5 && (
                  <li className="text-[var(--ink-muted)]">+{conflict.onlyCloudIds.length - 5} more…</li>
                )}
              </ul>
            )}
          </div>
        </div>

        {(notesDiffer || editionDiffers || guideModeDiffers || spoilerDiffers) && (
          <div className="rw-callout-brass mt-3 rounded-xl px-3.5 py-2.5 text-xs text-[var(--ink-secondary)]">
            <strong className="text-[var(--ink-primary)]">Other differences: </strong>
            {[
              notesDiffer ? 'Airship Log notes differ' : null,
              editionDiffers
                ? `Edition (${EDITION_META[conflict.localState.preferences.editionMode].shortLabel} vs ${EDITION_META[conflict.cloudState.preferences.editionMode].shortLabel})`
                : null,
              guideModeDiffers ? 'Playstyle mode differs' : null,
              spoilerDiffers ? 'Spoiler-Safe toggle differs' : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </div>
        )}

        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button type="button" onClick={() => onResolve('cloud')} className="btn-secondary rounded-xl px-4 py-2 text-sm font-semibold">
            Keep Cloud Save
          </button>
          <button type="button" onClick={() => onResolve('local')} className="btn-secondary rounded-xl px-4 py-2 text-sm font-semibold">
            Keep This Device’s Save
          </button>
          <button ref={mergeBtnRef} type="button" onClick={() => onResolve('merge')} className="btn-primary rounded-xl px-4 py-2 text-sm font-semibold">
            Combine Progress (Recommended)
          </button>
        </div>
      </div>
    </div>
  );
}
