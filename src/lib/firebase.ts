import type { Auth, User } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import { GUIDE_SLUG } from '../data/guideMeta';
import type { GuideStateV2 } from '../types/guide';
import { sanitizeCompanionText } from './storage';

const SLUG_RE = /^[a-z0-9-]+$/;

function readEnv(key: string): string {
  const val = (import.meta.env as Record<string, unknown>)[key];
  return typeof val === 'string' ? val.trim() : '';
}

const firebaseConfig = {
  apiKey: readEnv('VITE_FIREBASE_API_KEY'),
  authDomain: readEnv('VITE_FIREBASE_AUTH_DOMAIN'),
  projectId: readEnv('VITE_FIREBASE_PROJECT_ID'),
  storageBucket: readEnv('VITE_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: readEnv('VITE_FIREBASE_MESSAGING_SENDER_ID'),
  appId: readEnv('VITE_FIREBASE_APP_ID'),
  measurementId: readEnv('VITE_FIREBASE_MEASUREMENT_ID') || undefined,
};

const envSlug = readEnv('VITE_GUIDE_SLUG');
export const ACTIVE_GUIDE_SLUG = SLUG_RE.test(envSlug) ? envSlug : GUIDE_SLUG;

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId,
);

interface LoadedFirebaseServices {
  auth: Auth;
  db: Firestore;
  authMod: typeof import('firebase/auth');
  fsMod: typeof import('firebase/firestore');
}

let servicesPromise: Promise<LoadedFirebaseServices | null> | null = null;

async function ensureServices(): Promise<LoadedFirebaseServices | null> {
  if (!isFirebaseConfigured) return null;
  if (!servicesPromise) {
    servicesPromise = (async () => {
      const [appMod, authMod, fsMod] = await Promise.all([
        import('firebase/app'),
        import('firebase/auth'),
        import('firebase/firestore'),
      ]);
      const app = appMod.getApps().length
        ? appMod.getApp()
        : appMod.initializeApp(firebaseConfig);
      return {
        auth: authMod.getAuth(app),
        db: fsMod.getFirestore(app),
        authMod,
        fsMod,
      };
    })();
  }
  return servicesPromise;
}

export function mapAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  switch (code) {
    case 'auth/popup-blocked':
      return 'Popup was blocked by the browser. Allow popups or sign in with Email/Password.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed before finishing.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a moment and try again.';
    case 'auth/network-request-failed':
      return 'Network error — your progress remains safe locally.';
    default:
      return 'Authentication could not be completed. Progress remains saved locally.';
  }
}

export function subscribeAuth(callback: (user: User | null) => void): () => void {
  if (!isFirebaseConfigured) {
    callback(null);
    return () => {};
  }
  let unsub: (() => void) | null = null;
  let cancelled = false;
  void ensureServices().then((s) => {
    if (cancelled || !s) return;
    unsub = s.authMod.onAuthStateChanged(s.auth, callback);
  });
  return () => {
    cancelled = true;
    unsub?.();
  };
}

export async function signInWithGoogle(): Promise<void> {
  const s = await ensureServices();
  if (!s) throw new Error('Cloud sync is not configured.');
  const provider = new s.authMod.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  await s.authMod.signInWithPopup(s.auth, provider);
}

export async function signInWithEmail(email: string, password: string): Promise<void> {
  const s = await ensureServices();
  if (!s) throw new Error('Cloud sync is not configured.');
  await s.authMod.signInWithEmailAndPassword(s.auth, email.trim(), password);
}

export async function registerWithEmail(email: string, password: string): Promise<void> {
  const s = await ensureServices();
  if (!s) throw new Error('Cloud sync is not configured.');
  await s.authMod.createUserWithEmailAndPassword(s.auth, email.trim(), password);
}

export async function sendResetEmail(email: string): Promise<void> {
  const s = await ensureServices();
  if (!s) throw new Error('Cloud sync is not configured.');
  await s.authMod.sendPasswordResetEmail(s.auth, email.trim());
}

export async function signOutUser(): Promise<void> {
  const s = await ensureServices();
  if (!s) return;
  await s.authMod.signOut(s.auth);
}

export async function fetchCloudState(uid: string): Promise<Record<string, unknown> | null> {
  const s = await ensureServices();
  if (!s) return null;
  const ref = s.fsMod.doc(s.db, 'users', uid, 'guides', ACTIVE_GUIDE_SLUG);
  const snap = await s.fsMod.getDoc(ref);
  return snap.exists() ? (snap.data() as Record<string, unknown>) : null;
}

export async function saveCloudState(uid: string, state: GuideStateV2): Promise<void> {
  const s = await ensureServices();
  if (!s) return;
  const ref = s.fsMod.doc(s.db, 'users', uid, 'guides', ACTIVE_GUIDE_SLUG);
  await s.fsMod.setDoc(
    ref,
    {
      schemaVersion: 2,
      guideSlug: ACTIVE_GUIDE_SLUG,
      checked: state.checked,
      preferences: state.preferences,
      notes: sanitizeCompanionText(state.notes),
      lastVisitedStopId: state.lastVisitedStopId ?? '',
      clientUpdatedAt: state.updatedAt,
      updatedAt: s.fsMod.serverTimestamp(),
    },
    { merge: false },
  );
}
