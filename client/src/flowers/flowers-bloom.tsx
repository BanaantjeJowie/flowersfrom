// Flowersfrom SVG flower library — blooms & fillers (part 2).

import type { ReactElement } from 'react';
import { ring, jitter, type SpriteProps } from './flowers-core';

// ---------------------------------------------------------------- hydrangea (dome of small florets)

export function Hydrangea({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  // dome positions for the small florets
  const spots: Array<[number, number, number]> = [
    [50, 24, 1], [38, 32, 0.9], [62, 32, 0.9], [30, 44, 0.85], [50, 40, 1],
    [70, 44, 0.85], [36, 56, 0.9], [50, 54, 1], [64, 56, 0.9], [44, 66, 0.8], [57, 66, 0.8],
  ];
  return (
    <g>
      <circle cx={50} cy={46} r={26} fill={secondary} opacity={0.35} />
      {spots.map(([x, y, s], i) => {
        const fill = i % 3 === 0 ? accent : i % 3 === 1 ? primary : secondary;
        const rot = jitter(i * 7, 24);
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`}>
            {ring(4, 45, () => (
              <ellipse cx={0} cy={-4.6} rx={3.4} ry={4.4} fill={fill} />
            ))}
            <circle cx={0} cy={0} r={1.7} fill={center} />
          </g>
        );
      })}
    </g>
  );
}

// ---------------------------------------------------------------- poppy

export function Poppy({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  return (
    <g>
      {ring(4, 10, (i) => (
        <path
          key={i}
          d={`M50 50 C${28 - jitter(i, 2)} 44 ${26 + jitter(i, 2)} 22 42 17 C54 13 ${58 + jitter(i, 1.5)} 30 50 50 Z`}
          fill={i % 2 === 0 ? primary : secondary}
          opacity={0.93}
        />
      ))}
      {/* crepe texture */}
      {ring(4, 10, () => (
        <path d="M46 44 C42 36 42 26 46 20" fill="none" stroke={accent} strokeWidth={1.4} opacity={0.5} strokeLinecap="round" />
      ))}
      {/* dark center + stamens */}
      <circle cx={50} cy={48} r={8.5} fill={center} />
      {ring(10, 0, () => (
        <circle cx={50} cy={37} r={1.5} fill={accent} opacity={0.9} />
      ))}
      <path d="M50 43 L50 53 M45 48 L55 48 M46.5 44.5 L53.5 51.5 M53.5 44.5 L46.5 51.5" stroke={secondary} strokeWidth={1.1} opacity={0.6} strokeLinecap="round" />
      <circle cx={50} cy={48} r={2.4} fill={secondary} />
    </g>
  );
}

// ---------------------------------------------------------------- baby's breath

export function BabysBreath({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  const stem = '#b8c4a8';
  const tips: Array<[number, number]> = [[28, 34], [50, 20], [72, 36], [38, 52], [62, 54]];
  return (
    <g>
      {tips.map(([x, y], i) => (
        <path
          key={`s${i}`}
          d={`M50 92 C${50 + (x - 50) * 0.3} ${70 - i * 3} ${x} ${y + 14} ${x} ${y}`}
          fill="none"
          stroke={stem}
          strokeWidth={1.5}
          strokeLinecap="round"
          opacity={0.9}
        />
      ))}
      {tips.map(([x, y], i) => (
        <g key={`c${i}`}>
          <circle cx={x} cy={y} r={4.6} fill={primary} />
          <circle cx={x - 4} cy={y - 3.4} r={3.2} fill={accent} />
          <circle cx={x + 4.2} cy={y - 2.6} r={3} fill={secondary} />
          <circle cx={x + 1} cy={y - 6} r={2.6} fill={primary} />
          <circle cx={x} cy={y} r={1.4} fill={center} opacity={0.8} />
        </g>
      ))}
      {/* stray buds */}
      <circle cx={44} cy={30} r={2.2} fill={accent} />
      <circle cx={58} cy={42} r={2} fill={primary} />
      <circle cx={34} cy={64} r={1.8} fill={secondary} />
    </g>
  );
}

// ---------------------------------------------------------------- cherry blossom

export function CherryBlossom({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  return (
    <g>
      {ring(5, -14, (i) => (
        <path
          key={i}
          d={`M50 50 C${38 + jitter(i, 1)} 42 ${34 + jitter(i, 1.4)} 26 42 18 C45.5 14.6 48 16.5 50 21 C52 16.5 54.5 14.6 58 18 C${66 - jitter(i, 1.4)} 26 ${62 - jitter(i, 1)} 42 50 50 Z`}
          fill={i % 2 === 0 ? primary : accent}
          opacity={0.95}
        />
      ))}
      {/* petal veins */}
      {ring(5, -14, () => (
        <path d="M50 46 C49 38 49 30 50 24" fill="none" stroke={secondary} strokeWidth={1} opacity={0.5} strokeLinecap="round" />
      ))}
      <circle cx={50} cy={47} r={4.4} fill={secondary} opacity={0.55} />
      {ring(6, 8, () => (
        <g>
          <path d="M50 46 C50.6 42 51.4 39 52.4 36.6" fill="none" stroke={secondary} strokeWidth={0.9} opacity={0.8} strokeLinecap="round" />
          <circle cx={52.6} cy={35.8} r={1.1} fill={center} />
        </g>
      ))}
      <circle cx={50} cy={47} r={1.8} fill={center} />
    </g>
  );
}

// ---------------------------------------------------------------- cosmos

export function Cosmos({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  return (
    <g>
      {ring(8, 0, (i) => (
        <g key={i}>
          <ellipse
            cx={50}
            cy={26 + jitter(i, 1.2)}
            rx={8.6}
            ry={17.5}
            fill={i % 2 === 0 ? primary : accent}
            transform={`rotate(${jitter(i + 4, 4)} 50 50)`}
          />
          {/* toothed tip */}
          <path d="M46.6 12.5 L50 8.5 L53.4 12.5" fill="none" stroke={secondary} strokeWidth={1.2} opacity={0.5} strokeLinecap="round" transform={`rotate(${jitter(i + 4, 4)} 50 50)`} />
        </g>
      ))}
      <circle cx={50} cy={50} r={10} fill={center} />
      {Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return <circle key={i} cx={50 + 5 * Math.cos(a)} cy={50 + 5 * Math.sin(a)} r={1.2} fill={secondary} opacity={0.7} />;
      })}
      <circle cx={50} cy={50} r={10} fill="none" stroke={secondary} strokeWidth={1} opacity={0.4} />
    </g>
  );
}

// ---------------------------------------------------------------- anemone

export function Anemone({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  return (
    <g>
      {ring(6, 0, (i) => (
        <ellipse
          key={i}
          cx={50}
          cy={28 + jitter(i, 1)}
          rx={9.4}
          ry={16.5}
          fill={i % 2 === 0 ? primary : accent}
          transform={`rotate(${jitter(i + 11, 5)} 50 50)`}
          opacity={0.96}
        />
      ))}
      {ring(6, 0, () => (
        <path d="M50 44 C49 36 49 28 50 20" fill="none" stroke={secondary} strokeWidth={1.1} opacity={0.45} strokeLinecap="round" />
      ))}
      {/* white eye ring */}
      <circle cx={50} cy={48} r={10.5} fill={accent} />
      {/* dark center */}
      <circle cx={50} cy={48} r={6.4} fill={center} />
      {ring(9, 0, () => (
        <circle cx={50} cy={40.6} r={1.25} fill="#f7f3e8" opacity={0.95} />
      ))}
      <circle cx={50} cy={48} r={2} fill={center} stroke="#f7f3e8" strokeWidth={0.8} opacity={0.9} />
    </g>
  );
}
