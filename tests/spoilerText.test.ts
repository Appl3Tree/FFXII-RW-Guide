import { describe, expect, it } from 'vitest';
import { parseSpoilerSegments, resolveSpoilerString } from '../src/lib/spoilerText';

describe('FFXII-RW spoilerText', () => {
  it('fast-paths plain strings', () => {
    expect(parseSpoilerSegments('Clear M53 before 6-5')).toEqual([{ text: 'Clear M53 before 6-5' }]);
  });

  it('redacts [[SPOILER:Alias|Secret]] cleanly when spoilerSafe is true', () => {
    const raw = 'Face [[SPOILER:The Judge of Wings|Mydia]] and [[SPOILER:Midlight\'s Deep Final Boss|Yiazmat]].';
    expect(resolveSpoilerString(raw, true)).toBe('Face The Judge of Wings and Midlight\'s Deep Final Boss.');
    expect(resolveSpoilerString(raw, false)).toBe('Face Mydia and Yiazmat.');
  });
});
