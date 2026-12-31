import { describe, expect, it } from 'vitest';
import {
  createDefaultState,
  MAX_NOTES_LENGTH,
  parseBackupJson,
  sanitizeGuideState,
  serializeBackupJson,
} from '../src/lib/storage';

const ALLOWED = new Set(['wt-00-prologue', 'm53', 'm55', 'm59', 'mem-14']);

describe('FFXII-RW storage & backup hardening', () => {
  it('round-trips valid backup JSON cleanly', () => {
    const base = createDefaultState();
    base.checked = { 'wt-00-prologue': true, m53: true };
    base.notes = 'Cleared M53/M55/M59 before 6-5!';
    const raw = serializeBackupJson(base);
    const parsed = parseBackupJson(raw, ALLOWED);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.state.checked.m53).toBe(true);
      expect(parsed.state.notes).toContain('6-5');
    }
  });

  it('rejects prototype pollution keys and strips unknown IDs', () => {
    const raw = JSON.stringify({
      guideSlug: 'ff12-rw',
      state: {
        schemaVersion: 2,
        checked: { __proto__: true, constructor: true, m53: true, 'unknown-id': true },
        notes: 'safe',
      },
    });
    const parsed = parseBackupJson(raw, ALLOWED);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(Object.keys(parsed.state.checked)).toEqual(['m53']);
      expect(Object.prototype.hasOwnProperty.call(parsed.state.checked, '__proto__')).toBe(false);
    }
  });

  it('rejects malformed, wrong-slug, nested wrong-slug, and wrong-typed payloads', () => {
    expect(parseBackupJson('{bad', ALLOWED).ok).toBe(false);
    expect(parseBackupJson('[]', ALLOWED).ok).toBe(false);
    expect(
      parseBackupJson(
        JSON.stringify({ guideSlug: 'ff12', state: { schemaVersion: 2, checked: {} } }),
        ALLOWED,
      ).ok,
    ).toBe(false);
    expect(
      parseBackupJson(
        JSON.stringify({ state: { guideSlug: 'ff7-doc', schemaVersion: 2, checked: {} } }),
        ALLOWED,
      ).ok,
    ).toBe(false);
    expect(
      parseBackupJson(
        JSON.stringify({ guideSlug: 'ff12-rw', state: { schemaVersion: 2, checked: [] } }),
        ALLOWED,
      ).ok,
    ).toBe(false);
  });

  it('caps notes to 16384 bytes cleanly', () => {
    const s = sanitizeGuideState(
      { schemaVersion: 2, checked: { m53: true }, notes: 'x'.repeat(MAX_NOTES_LENGTH + 500) },
      ALLOWED,
    );
    expect(s?.notes.length).toBe(MAX_NOTES_LENGTH);
  });
});
