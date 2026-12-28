// Stem layer: for every flower element with `stem: true`, a hand-drawn stem
// curves from the flower head down to the bouquet binding point. Rendered
// beneath the flower heads and beneath the wrapping paper, so stems disappear
// into the cone/basket naturally.

import type { ReactElement } from 'react';

export interface StemSpec {
  x: number; // 0-100 (% of canvas width)
  y: number; // 0-100 (% of canvas height)
}

// Where the stems gather — inside the wrapping paper (above the cone tip).
const BIND_X = 50;
const BIND_Y = 84;

export function Stems({ stems }: { stems: StemSpec[] }): ReactElement | null {
  if (stems.length === 0) return null;
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 15, pointerEvents: 'none' }}
    >
      {stems.map((s, i) => {
        // gentle curve: starts straight at the head, bends towards the binding
        const cx = s.x + (BIND_X - s.x) * 0.32;
        const cy = s.y + (BIND_Y - s.y) * 0.45;
        const d = `M ${s.x} ${s.y + 3} Q ${cx} ${cy} ${BIND_X} ${BIND_Y}`;
        return (
          <g key={i}>
            <path d={d} fill="none" stroke="#a3b295" strokeWidth={3.4} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            <path d={d} fill="none" stroke="#7d947a" strokeWidth={1.3} strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity={0.55} />
          </g>
        );
      })}
    </svg>
  );
}
