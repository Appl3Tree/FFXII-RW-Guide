export interface SpoilerSegment {
  text: string;
  spoiler?: true;
  alias?: string;
}

const SPOILER_TOKEN_RE = /\[\[SPOILER:([^|\]]+)\|([^\]]+)\]\]/g;

export function parseSpoilerSegments(input: string): SpoilerSegment[] {
  if (!input.includes('[[SPOILER:')) return [{ text: input }];
  const segments: SpoilerSegment[] = [];
  let lastIdx = 0;
  SPOILER_TOKEN_RE.lastIndex = 0;
  let match = SPOILER_TOKEN_RE.exec(input);
  while (match !== null) {
    if (match.index > lastIdx) {
      segments.push({ text: input.slice(lastIdx, match.index) });
    }
    segments.push({
      alias: match[1].trim(),
      text: match[2],
      spoiler: true,
    });
    lastIdx = match.index + match[0].length;
    match = SPOILER_TOKEN_RE.exec(input);
  }
  if (lastIdx < input.length) {
    segments.push({ text: input.slice(lastIdx) });
  }
  return segments;
}

export function resolveSpoilerString(input: string, spoilerSafe: boolean): string {
  if (!input.includes('[[SPOILER:')) return input;
  return parseSpoilerSegments(input)
    .map((seg) => (seg.spoiler && spoilerSafe ? seg.alias ?? 'Redacted' : seg.text))
    .join('');
}
