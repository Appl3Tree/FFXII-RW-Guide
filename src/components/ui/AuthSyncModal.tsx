import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  isFirebaseConfigured,
  mapAuthError,
  registerWithEmail,
  sendResetEmail,
  signInWithEmail,
  signInWithGoogle,
  signOutUser,
} from '../../lib/firebase';
import type { SyncStatus } from '../../types/guide';

interface AuthSyncModalProps {
  open: boolean;
  onClose: () => void;
  user: User | null;
  syncStatus: SyncStatus;
  syncError: string | null;
}

type AuthMode = 'signin' | 'signup' | 'reset';

export function AuthSyncModal({
  open,
  onClose,
  user,
  syncStatus,
  syncError,
}: AuthSyncModalProps) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const openSeqRef = useRef(0);

  useEffect(() => {
    setPassword('');
    setEmail('');
  }, [user]);

  useEffect(() => {
    openSeqRef.current += 1;
    if (!open) {
      setPassword('');
      setEmail('');
      setErrorMsg(null);
      setFeedback(null);
      setBusy(false);
      return;
    }
    setErrorMsg(null);
    setFeedback(null);
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusTimer = window.setTimeout(() => closeBtnRef.current?.focus(), 20);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) onCloseRef.current();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      window.setTimeout(() => previousFocusRef.current?.focus(), 0);
    };
  }, [open]);

  if (!open) return null;

  const handleGoogle = async () => {
    const seq = openSeqRef.current;
    setPassword('');
    setBusy(true);
    setErrorMsg(null);
    setFeedback(null);
    try {
      await signInWithGoogle();
      if (openSeqRef.current === seq) onClose();
    } catch (err) {
      if (openSeqRef.current === seq) setErrorMsg(mapAuthError(err));
    } finally {
      if (openSeqRef.current === seq) setBusy(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setErrorMsg('Please enter your email address.');
      return;
    }
    const seq = openSeqRef.current;
    const submittedEmail = email;
    const submittedPassword = password;
    setPassword('');
    setBusy(true);
    setErrorMsg(null);
    setFeedback(null);
    try {
      if (mode === 'reset') {
        await sendResetEmail(submittedEmail);
        if (openSeqRef.current === seq) {
          setFeedback('Password reset link sent. Check your inbox.');
        }
      } else if (mode === 'signup') {
        await registerWithEmail(submittedEmail, submittedPassword);
        if (openSeqRef.current === seq) onClose();
      } else {
        await signInWithEmail(submittedEmail, submittedPassword);
        if (openSeqRef.current === seq) onClose();
      }
    } catch (err) {
      if (openSeqRef.current === seq) setErrorMsg(mapAuthError(err));
    } finally {
      if (openSeqRef.current === seq) setBusy(false);
    }
  };

  const handleSignOut = async () => {
    const seq = openSeqRef.current;
    setBusy(true);
    setErrorMsg(null);
    setPassword('');
    setEmail('');
    try {
      await signOutUser();
      if (openSeqRef.current === seq) onClose();
    } catch (err) {
      if (openSeqRef.current === seq) setErrorMsg(mapAuthError(err));
    } finally {
      if (openSeqRef.current === seq) setBusy(false);
    }
  };

  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="rw-card w-full max-w-md rounded-2xl p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent-auracite)]">
              FF-Guides Suite Cloud Sync
            </p>
            <h2 id="auth-modal-title" className="font-display text-xl font-bold text-[var(--ink-primary)]">
              {user ? 'Cloud Sync Active' : 'Sign In to Sync Progress'}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            className="btn-ghost rounded-lg px-2 py-1 text-sm"
            aria-label="Close sync dialog"
          >
            ✕
          </button>
        </div>

        {!isFirebaseConfigured ? (
          <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-4 text-xs text-[var(--ink-secondary)]">
            <p className="font-semibold text-[var(--ink-primary)]">Local-Only Offline Mode</p>
            <p className="mt-1">
              Firebase credentials are not configured in this build. All checklist progress,
              Edition Lens settings, and Airship Log notes are saved safely in your browser and can
              be backed up via JSON Export/Import.
            </p>
          </div>
        ) : user ? (
          <div className="mt-4 space-y-4">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-4 text-xs">
              <p className="text-[var(--ink-muted)]">Signed in as</p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-[var(--ink-primary)]">
                {user.email ?? user.displayName ?? 'Authenticated Account'}
              </p>
              <p className="mt-2 text-[var(--ink-secondary)]">
                Sync Status: <strong className="uppercase">{syncStatus}</strong>
              </p>
              <p className="mt-1 text-[11px] text-[var(--ink-muted)]">
                Path: <code>/users/&#123;uid&#125;/guides/ff12-rw</code>
              </p>
            </div>
            {syncError && (
              <p role="alert" className="rw-callout-danger rounded-lg px-3 py-2 text-xs text-[var(--accent-danger)]">
                {syncError}
              </p>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={handleSignOut}
              className="btn-secondary w-full rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              {busy ? 'Signing Out…' : 'Sign Out'}
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <button
              type="button"
              disabled={busy}
              onClick={handleGoogle}
              className="btn-secondary flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              Continue with Google
            </button>

            <div className="flex items-center gap-3 text-[11px] uppercase tracking-wider text-[var(--ink-muted)]">
              <span className="h-px flex-1 bg-[var(--border-subtle)]" />
              <span>or email</span>
              <span className="h-px flex-1 bg-[var(--border-subtle)]" />
            </div>

            <div className="flex rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-elevated)] p-1 text-xs">
              {(['signin', 'signup', 'reset'] as AuthMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setMode(m);
                    setPassword('');
                    setErrorMsg(null);
                    setFeedback(null);
                  }}
                  className={`flex-1 rounded-lg px-2 py-1.5 font-semibold transition ${
                    mode === m ? 'tab-pill-active' : 'text-[var(--ink-secondary)]'
                  }`}
                >
                  {m === 'signin' ? 'Sign In' : m === 'signup' ? 'Create Account' : 'Reset Password'}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label
                  htmlFor="ff12rw-auth-email"
                  className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]"
                >
                  Email
                </label>
                <input
                  id="ff12rw-auth-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="rw-input w-full rounded-xl px-3 py-2 text-sm"
                  placeholder="player@example.com"
                />
              </div>

              {mode !== 'reset' && (
                <div>
                  <label
                    htmlFor="ff12rw-auth-password"
                    className="mb-1 block text-xs font-semibold text-[var(--ink-secondary)]"
                  >
                    Password
                  </label>
                  <input
                    id="ff12rw-auth-password"
                    name="password"
                    type="password"
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="rw-input w-full rounded-xl px-3 py-2 text-sm"
                    placeholder="At least 6 characters"
                  />
                </div>
              )}

              {errorMsg && (
                <p role="alert" className="rw-callout-danger rounded-lg px-3 py-2 text-xs text-[var(--accent-danger)]">
                  {errorMsg}
                </p>
              )}
              {feedback && (
                <p role="status" className="rw-callout-emerald rounded-lg px-3 py-2 text-xs text-[var(--accent-emerald)]">
                  {feedback}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="btn-primary w-full rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
              >
                {busy
                  ? 'Working…'
                  : mode === 'signin'
                    ? 'Sign In & Sync'
                    : mode === 'signup'
                      ? 'Create Synced Account'
                      : 'Send Password Reset Email'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
