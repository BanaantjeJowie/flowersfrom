// Background renderer: solid / gradient / pattern + paper grain.

import type { ReactElement } from 'react';
import type { BackgroundDef } from '../lib/types';

type BgConfig = BackgroundDef['config'];

export function BackgroundLayer({ config }: { config: BgConfig }): ReactElement {
  const { type, colors, angle = 160, pattern = 'none', texture = 'none' } = config;

  let style: React.CSSProperties;
  if (type === 'gradient') {
    style = { background: `linear-gradient(${angle}deg, ${colors.join(', ')})` };
  } else if (type === 'pattern' && pattern === 'dots') {
    style = {
      backgroundColor: colors[0],
      backgroundImage: `radial-gradient(${colors[1] ?? colors[0]} 1.6px, transparent 1.6px)`,
      backgroundSize: '22px 22px',
    };
  } else if (type === 'pattern' && pattern === 'grid') {
    style = {
      backgroundColor: colors[0],
      backgroundImage: `linear-gradient(${colors[1] ?? colors[0]} 1px, transparent 1px), linear-gradient(90deg, ${colors[1] ?? colors[0]} 1px, transparent 1px)`,
      backgroundSize: '26px 26px',
    };
  } else {
    style = { backgroundColor: colors[0] };
  }

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 'inherit', ...style }} aria-hidden="true">
      {(pattern === 'petals' || pattern === 'leaves') && <PatternSvg pattern={pattern} tint={colors[1] ?? colors[0]} />}
      {texture === 'paper' && (
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'var(--grain)', opacity: 0.9 }} />
      )}
      {/* soft vignette to keep the composition cozy */}
      <div
        style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse at 50% 42%, transparent 55%, rgba(74,59,62,0.07) 100%)',
        }}
      />
    </div>
  );
}

function PatternSvg({ pattern, tint }: { pattern: 'petals' | 'leaves'; tint: string }): ReactElement {
  const id = pattern === 'petals' ? 'ff-petals' : 'ff-leaves';
  return (
    <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, opacity: 0.5 }} aria-hidden="true">
      <defs>
        <pattern id={id} width="90" height="90" patternUnits="userSpaceOnUse">
          {pattern === 'petals' ? (
            <g fill={tint} opacity="0.55">
              <ellipse cx="18" cy="20" rx="5" ry="3" transform="rotate(24 18 20)" />
              <ellipse cx="62" cy="52" rx="4" ry="2.4" transform="rotate(-32 62 52)" />
              <ellipse cx="38" cy="74" rx="4.6" ry="2.8" transform="rotate(56 38 74)" />
              <circle cx="78" cy="14" r="2" />
              <circle cx="8" cy="58" r="1.6" />
            </g>
          ) : (
            <g fill={tint} opacity="0.5">
              <path d="M16 16 q10 -6 18 2 q-10 6 -18 -2 Z" />
              <path d="M58 44 q10 -6 18 2 q-10 6 -18 -2 Z" transform="rotate(40 67 45)" />
              <path d="M30 72 q9 -5 16 2 q-9 5 -16 -2 Z" transform="rotate(-24 38 73)" />
            </g>
          )}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
