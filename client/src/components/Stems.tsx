// Stem layer: for every flower element with `stem: true`, a hand-drawn stem
// curves from the flower head down to the bouquet binding point. Rendered
// beneath the flower heads and beneath the wrapping paper, so stems disappear
// into the cone/basket naturally.
//
// When the gift reveal animation runs (`reveal`), each stem grows downward out
// of its flower head in lockstep with that flower's bloom-in delay. The grow is
// a plain CSS keyframe animation (see `.ff-stem-reveal` in styles/base.css) so
// the scale origin is pinned to the top of the stem (the flower head).

import type { ReactElement } from 'react';

export interface StemSpec {
  x: number; // 0-100 (% of canvas width)
  y: number; // 0-100 (% of canvas height)
  index: number; // position in the z-sorted flower list (drives the stagger)
}

// Where the stems gather — inside the wrapping paper (above the cone tip).
const BIND_X = 50;
const BIND_Y = 84;

export function Stems({
  stems, reveal = false, revealDelay = 0,
}: {
  stems: StemSpec[];
  reveal?: boolean;
  revealDelay?: number;
}): ReactElement | null {
  if (stems.length === 0) return null;
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 15, pointerEvents: 'none' }}
    >
      {stems.map((s) => {
        // gentle curve: starts straight at the head, bends towards the binding
        const cx = s.x + (BIND_X - s.x) * 0.32;
        const cy = s.y + (BIND_Y - s.y) * 0.45;
        const d = `M ${s.x} ${s.y + 3} Q ${cx} ${cy} ${BIND_X} ${BIND_Y}`;
        // same stagger formula as the flower bloom in BouquetCanvas
        const delay = revealDelay + 0.35 + s.index * 0.13;
        return (
          <g
            key={`${s.x}-${s.y}-${s.index}`}
            className={reveal ? 'ff-stem-reveal' : undefined}
            style={reveal ? { animationDelay: `${delay}s` } : undefined}
          >
            <path d={d} fill="none" stroke="#a3b295" strokeWidth={3.4} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <path d={d} fill="none" stroke="#7d947a" strokeWidth={1.3} strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity={0.55} />
          </g>
        );
      })}
    </svg>
  );
}
