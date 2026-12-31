import { useEffect, useMemo, useState } from 'react';
import { parseSpoilerSegments } from '../../lib/spoilerText';

interface SpoilerTextProps {
  text: string;
  spoilerSafe: boolean;
  className?: string;
}

export function SpoilerText({ text, spoilerSafe, className }: SpoilerTextProps) {
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const segments = useMemo(() => parseSpoilerSegments(text), [text]);

  useEffect(() => {
    setRevealed({});
  }, [spoilerSafe, text]);

  if (segments.length === 1 && !segments[0].spoiler) {
    return <span className={className}>{segments[0].text}</span>;
  }

  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        if (!seg.spoiler) return <span key={idx}>{seg.text}</span>;
        const isShown = !spoilerSafe || Boolean(revealed[idx]);
        if (isShown) {
          return (
            <span key={idx} className="spoiler-revealed rounded px-1 py-0.5 font-medium">
              {seg.text}
            </span>
          );
        }
        return (
          <button
            key={idx}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setRevealed((prev) => ({ ...prev, [idx]: true }));
            }}
            className="spoiler-chip mx-0.5 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs font-semibold transition"
            title="Click to reveal spoiler"
            aria-label={`Reveal spoiler for ${seg.alias ?? 'hidden text'}`}
          >
            <span>{seg.alias ?? 'Spoiler'}</span>
            <span className="font-mono text-[10px]">[reveal]</span>
          </button>
        );
      })}
    </span>
  );
}
