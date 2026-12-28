// Ambient vibe decorations: drifting petals / sparkles / hearts / leaves / confetti.
// Deterministic placement, pure CSS animations, honors prefers-reduced-motion globally.

import { useMemo } from 'react';
import type { VibeDef } from '../lib/types';

function rand(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 19) % 2147483647;
    return (s % 10000) / 10000;
  };
}

const SPEEDS: Record<string, number> = { calm: 1.5, gentle: 1, lively: 0.65 };
const COUNTS: Record<string, number> = { calm: 7, gentle: 11, lively: 16 };
// 'shimmer' (elegant/cozy): many tiny golden motes, slow and twinkling
const SHIMMER_COUNT = 18;

export function Decorations({ vibe, seed = 7 }: { vibe?: VibeDef; seed?: number }): JSX.Element | null {
  const kind = vibe?.config?.decorations ?? 'none';
  const motion = vibe?.config?.motion ?? 'gentle';
  const accent = vibe?.config?.palette?.accent ?? '#c9747f';
  const soft = vibe?.config?.palette?.soft ?? '#f4d7db';

  const items = useMemo(() => {
    if (kind === 'none') return [];
    const r = rand(seed * 977 + kind.length * 31);
    const shimmer = kind === 'shimmer';
    const n = shimmer ? SHIMMER_COUNT : (COUNTS[motion] ?? 11);
    const speed = shimmer ? 1.2 : (SPEEDS[motion] ?? 1);
    return Array.from({ length: n }, (_, i) => ({
      id: i,
      left: 3 + r() * 94,
      delay: r() * 14 * speed,
      duration: (shimmer ? 12 + r() * 11 : 9 + r() * 9) * speed,
      size: shimmer ? 5 + r() * 6 : 9 + r() * 12,
      drift: (r() - 0.5) * (shimmer ? 50 : 90),
      color: shimmer ? (r() > 0.35 ? accent : soft) : (r() > 0.5 ? accent : soft),
      spin: r() > 0.5 ? 1 : -1,
    }));
  }, [kind, motion, seed]);

  if (kind === 'none' || items.length === 0) return null;

  return (
    <div className="ff-decorations" aria-hidden="true">
      {items.map((it) => (
        <span
          key={it.id}
          className={`ff-decoration ff-decoration-${kind}`}
          style={{
            left: `${it.left}%`,
            width: it.size,
            height: it.size,
            animationDuration: `${it.duration}s`,
            animationDelay: `${it.delay}s`,
            ['--drift' as any]: `${it.drift}px`,
            ['--spin' as any]: `${it.spin * 360}deg`,
          }}
        >
          <span className="ff-decoration-inner" style={kind === 'shimmer' ? { animationDelay: `${-(it.delay * 1.7) % 3.2}s` } : undefined}>
            <DecorationGlyph kind={kind} color={it.color} />
          </span>
        </span>
      ))}
    </div>
  );
}

function DecorationGlyph({ kind, color }: { kind: string; color: string }): JSX.Element {
  switch (kind) {
    case 'petals':
      return (
        <svg viewBox="0 0 20 20" width="100%" height="100%">
          <ellipse cx="10" cy="10" rx="8" ry="4.6" fill={color} transform="rotate(28 10 10)" opacity="0.85" />
        </svg>
      );
    case 'hearts':
      return (
        <svg viewBox="0 0 20 20" width="100%" height="100%">
          <path d="M10 17 C4 12 2 8.6 3.6 5.8 C5 3.4 8.4 3.2 10 6 C11.6 3.2 15 3.4 16.4 5.8 C18 8.6 16 12 10 17 Z" fill={color} opacity="0.8" />
        </svg>
      );
    case 'leaves':
      return (
        <svg viewBox="0 0 20 20" width="100%" height="100%">
          <path d="M4 16 Q8 4 17 3 Q16 13 6 16 Z" fill={color} opacity="0.8" />
          <path d="M6 14.5 Q10 8 15.5 4.5" fill="none" stroke="#ffffff88" strokeWidth="0.9" />
        </svg>
      );
    case 'sparkles':
      return (
        <svg viewBox="0 0 20 20" width="100%" height="100%">
          <path d="M10 1 L11.8 8.2 L19 10 L11.8 11.8 L10 19 L8.2 11.8 L1 10 L8.2 8.2 Z" fill={color} opacity="0.85" />
        </svg>
      );
    case 'confetti':
      return (
        <svg viewBox="0 0 20 20" width="100%" height="100%">
          <rect x="6" y="3" width="8" height="14" rx="2" fill={color} opacity="0.8" transform="rotate(18 10 10)" />
        </svg>
      );
    case 'shimmer':
      return (
        <svg viewBox="0 0 20 20" width="100%" height="100%">
          <circle cx="10" cy="10" r="6.4" fill={color} opacity="0.16" />
          <path d="M10 4.2 L11.1 8.9 L15.8 10 L11.1 11.1 L10 15.8 L8.9 11.1 L4.2 10 L8.9 8.9 Z" fill={color} opacity="0.88" />
          <circle cx="10" cy="10" r="1.5" fill="#fffdf8" opacity="0.92" />
        </svg>
      );
    default:
      return <span />;
  }
}
