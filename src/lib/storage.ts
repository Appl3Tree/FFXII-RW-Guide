import {
  COMPANION_STORAGE_KEY,
  GUIDE_SLUG,
  STORAGE_KEY,
  THEME_STORAGE_KEY,
} from '../data/guideMeta';
import type {
  ChapterId,
  CompanionState,
  EditionMode,
  GuideMode,
  GuidePreferences,
  GuideStateV2,
  NavTabId,
  ThemeMode,
} from '../types/guide';

export const MAX_IMPORT_BYTES = 512 * 1024;
export const MAX_NOTES_LENGTH = 16_384;
export const MAX_NOTES_UTF8_BYTES = 16_384;
export const MAX_CHECKED_KEYS = 2_000;
export const MAX_CLIENT_UPDATED_AT = 8_640_000_000_000_000;

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const SAFE_ID_RE = /^[a-z0-9][a-z0-9_-]{0,63}$/;
// eslint-disable-next-line no-control-regex
const UNSAFE_CTRL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g;
const UTF8_ENCODER = new TextEncoder();

const VALID_THEMES = new Set<ThemeMode>(['dark', 'light']);
const VALID_EDITIONS = new Set<EditionMode>(['na-eu', 'jp-2007']);
const VALID_GUIDE_MODES = new Set<GuideMode>(['completionist', 'story']);
const VALID_TABS = new Set<NavTabId>([
  'hub',
  'walkthrough',
  'missions',
  'espers',
  'leaders',
  'synthesis',
  'codex',
  'achievements',
  'notes',
]);
const VALID_CHAPTERS = new Set<ChapterId | 'all'>([
  'all',
  'prologue',
  'ch1',
  'ch2',
  'ch3',
  'ch4',
  'ch5',
  'ch6',
  'ch7',
  'ch8',
  'ch9',
  'ch10',
  'midlight',
]);

function stripTrailingHighSurrogate(s: string): string {
  if (s.length === 0) return s;
  const code = s.charCodeAt(s.length - 1);
  return code >= 0xd800 && code <= 0xdbff ? s.slice(0, -1) : s;
}

export function sanitizeCompanionText(
  value: string,
  maxLen = MAX_NOTES_LENGTH,
  maxUtf8Bytes = MAX_NOTES_UTF8_BYTES,
): string {
  let clean = stripTrailingHighSurrogate(value.replace(UNSAFE_CTRL_RE, '').slice(0, maxLen));
  if (clean.length * 3 <= maxUtf8Bytes) return clean;
  let byteLen = UTF8_ENCODER.encode(clean).length;
  while (byteLen > maxUtf8Bytes && clean.length > 0) {
    clean = stripTrailingHighSurrogate(
      clean.slice(0, -Math.max(1, Math.ceil((byteLen - maxUtf8Bytes) / 3))),
    );
    byteLen = UTF8_ENCODER.encode(clean).length;
  }
  return clean;
}

export function createDefaultPreferences(): GuidePreferences {
  let storedTheme: ThemeMode = 'dark';
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'light' || raw === 'dark') storedTheme = raw;
  } catch {
    // ignore storage errors
  }
  return {
    theme: storedTheme,
    editionMode: 'na-eu',
    guideMode: 'completionist',
    spoilerSafe: true,
  };
}

export function createDefaultState(): GuideStateV2 {
  return {
    schemaVersion: 2,
    checked: {},
    preferences: createDefaultPreferences(),
    notes: '',
    lastVisitedStopId: undefined,
    updatedAt: 0,
  };
}

function isPlainRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

export function sanitizeGuideState(
  raw: unknown,
  allowedIds: Set<string>,
): GuideStateV2 | null {
  if (!isPlainRecord(raw)) return null;
  const fallback = createDefaultState();

  const checked: Record<string, boolean> = {};
  if (isPlainRecord(raw.checked)) {
    let count = 0;
    for (const key of Object.keys(raw.checked)) {
      if (FORBIDDEN_KEYS.has(key) || !SAFE_ID_RE.test(key)) continue;
      if (!allowedIds.has(key)) continue;
      if (raw.checked[key] === true) {
        checked[key] = true;
        count += 1;
        if (count >= MAX_CHECKED_KEYS) break;
      }
    }
  }

  const rawPrefs = isPlainRecord(raw.preferences) ? raw.preferences : {};
  const preferences: GuidePreferences = {
    theme: VALID_THEMES.has(rawPrefs.theme as ThemeMode)
      ? (rawPrefs.theme as ThemeMode)
      : fallback.preferences.theme,
    editionMode: VALID_EDITIONS.has(rawPrefs.editionMode as EditionMode)
      ? (rawPrefs.editionMode as EditionMode)
      : fallback.preferences.editionMode,
    guideMode: VALID_GUIDE_MODES.has(rawPrefs.guideMode as GuideMode)
      ? (rawPrefs.guideMode as GuideMode)
      : fallback.preferences.guideMode,
    spoilerSafe:
      typeof rawPrefs.spoilerSafe === 'boolean'
        ? rawPrefs.spoilerSafe
        : fallback.preferences.spoilerSafe,
  };

  const notes = typeof raw.notes === 'string' ? sanitizeCompanionText(raw.notes) : '';

  const rawLastStop =
    typeof raw.lastVisitedStopId === 'string' ? raw.lastVisitedStopId.trim() : '';
  const lastVisitedStopId =
    rawLastStop && SAFE_ID_RE.test(rawLastStop) && allowedIds.has(rawLastStop)
      ? rawLastStop
      : undefined;

  const rawTs =
    typeof raw.clientUpdatedAt === 'number'
      ? raw.clientUpdatedAt
      : typeof raw.updatedAt === 'number'
        ? raw.updatedAt
        : 0;
  const updatedAt =
    Number.isSafeInteger(rawTs) && rawTs >= 0 && rawTs <= MAX_CLIENT_UPDATED_AT ? rawTs : 0;

  return {
    schemaVersion: 2,
    checked,
    preferences,
    notes,
    lastVisitedStopId,
    updatedAt,
  };
}

function storageKeyForUid(uid: string | null): string {
  return uid ? `${STORAGE_KEY}:uid:${uid}` : `${STORAGE_KEY}:guest`;
}

export function loadLocalState(uid: string | null, allowedIds: Set<string>): GuideStateV2 {
  try {
    const raw =
      window.localStorage.getItem(storageKeyForUid(uid)) ??
      (uid ? null : window.localStorage.getItem(STORAGE_KEY));
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw, (k, v) => (FORBIDDEN_KEYS.has(k) ? undefined : v));
    return sanitizeGuideState(parsed, allowedIds) ?? createDefaultState();
  } catch {
    return createDefaultState();
  }
}

export function saveLocalState(state: GuideStateV2, uid: string | null): void {
  try {
    const payload = JSON.stringify(state);
    window.localStorage.setItem(storageKeyForUid(uid), payload);
    if (!uid) window.localStorage.setItem(STORAGE_KEY, payload);
    window.localStorage.setItem(THEME_STORAGE_KEY, state.preferences.theme);
  } catch {
    // ignore quota errors
  }
}

export function loadCompanionState(): CompanionState {
  const defaults: CompanionState = {
    activeTab: 'hub',
    activeChapterFilter: 'all',
    showOnlyMissables: false,
  };
  try {
    const raw = window.localStorage.getItem(COMPANION_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw, (k, v) => (FORBIDDEN_KEYS.has(k) ? undefined : v));
    if (!isPlainRecord(parsed)) return defaults;
    return {
      activeTab: VALID_TABS.has(parsed.activeTab as NavTabId)
        ? (parsed.activeTab as NavTabId)
        : 'hub',
      activeChapterFilter: VALID_CHAPTERS.has(parsed.activeChapterFilter as ChapterId | 'all')
        ? (parsed.activeChapterFilter as ChapterId | 'all')
        : 'all',
      showOnlyMissables: parsed.showOnlyMissables === true,
    };
  } catch {
    return defaults;
  }
}

export function saveCompanionState(companion: CompanionState): void {
  try {
    window.localStorage.setItem(COMPANION_STORAGE_KEY, JSON.stringify(companion));
  } catch {
    // ignore quota errors
  }
}

export function applyThemeToDom(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = theme;
  if (theme === 'dark') document.documentElement.classList.add('dark');
  else document.documentElement.classList.remove('dark');
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore
  }
}

export function serializeBackupJson(state: GuideStateV2): string {
  return JSON.stringify(
    {
      guideSlug: GUIDE_SLUG,
      exportedAt: new Date().toISOString(),
      state,
    },
    null,
    2,
  );
}

export function parseBackupJson(
  text: string,
  allowedIds: Set<string>,
): { ok: true; state: GuideStateV2 } | { ok: false; error: string } {
  if (typeof text !== 'string' || text.trim().length === 0) {
    return { ok: false, error: 'Backup file is empty.' };
  }
  if (UTF8_ENCODER.encode(text).length > MAX_IMPORT_BYTES) {
    return { ok: false, error: 'Backup file exceeds the 512 KiB safety limit.' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(text, (key, value) => (FORBIDDEN_KEYS.has(key) ? undefined : value));
  } catch {
    return { ok: false, error: 'File is not valid JSON.' };
  }
  if (!isPlainRecord(parsed)) return { ok: false, error: 'Backup must be a JSON object.' };
  const describeSlug = (val: unknown): string =>
    typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean'
      ? sanitizeCompanionText(String(val), 48, 48)
      : 'invalid-slug';

  if ('guideSlug' in parsed && parsed.guideSlug !== GUIDE_SLUG) {
    return { ok: false, error: `This backup belongs to "${describeSlug(parsed.guideSlug)}", not "${GUIDE_SLUG}".` };
  }
  if ('state' in parsed && !isPlainRecord(parsed.state)) {
    return { ok: false, error: 'Backup "state" field must be an object.' };
  }
  const candidate = isPlainRecord(parsed.state) ? parsed.state : parsed;
  if ('guideSlug' in candidate && candidate.guideSlug !== GUIDE_SLUG) {
    return { ok: false, error: `This backup belongs to "${describeSlug(candidate.guideSlug)}", not "${GUIDE_SLUG}".` };
  }
  if (!('checked' in candidate) && !('preferences' in candidate) && !('notes' in candidate)) {
    return { ok: false, error: 'Backup JSON is missing guide progress fields.' };
  }
  if ('checked' in candidate && !isPlainRecord(candidate.checked)) {
    return { ok: false, error: 'Backup "checked" field must be an object.' };
  }
  if ('preferences' in candidate && !isPlainRecord(candidate.preferences)) {
    return { ok: false, error: 'Backup "preferences" field must be an object.' };
  }
  if ('notes' in candidate && typeof candidate.notes !== 'string') {
    return { ok: false, error: 'Backup "notes" field must be a string.' };
  }
  if ('schemaVersion' in candidate && candidate.schemaVersion !== 2) {
    return { ok: false, error: 'Unsupported backup schemaVersion.' };
  }
  const sanitized = sanitizeGuideState(candidate, allowedIds);
  if (!sanitized) return { ok: false, error: 'Backup data did not pass schema validation.' };
  return { ok: true, state: { ...sanitized, updatedAt: Date.now() } };
}
