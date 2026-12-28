// Flowersfrom SVG flower library — foliage & fillers (part 3).

import type { ReactElement } from 'react';
import { ring, jitter, type SpriteProps } from './flowers-core';

// ---------------------------------------------------------------- eucalyptus

export function Eucalyptus({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  const leaves: ReactElement[] = [];
  // coin leaves alternating along a gently curved stem
  const nodes = [
    [43, 78, -34], [57, 72, 30], [42, 62, -40], [58, 55, 36],
    [43, 46, -36], [57, 39, 30], [46, 30, -28], [54, 22, 24], [50, 13, 0],
  ];
  nodes.forEach(([x, y, rot], i) => {
    const r = 7.6 - i * 0.42;
    leaves.push(
      <g key={i} transform={`rotate(${rot} ${x} ${y})`}>
        <ellipse cx={x} cy={y} rx={r} ry={r * 0.88} fill={i % 2 === 0 ? primary : accent} />
        <path d={`M${x - r * 0.6} ${y} Q${x} ${y - r * 0.5} ${x + r * 0.6} ${y}`} fill="none" stroke={secondary} strokeWidth={1} opacity={0.5} />
        <circle cx={x} cy={y} r={1} fill={center} opacity={0.55} />
      </g>,
    );
  });
  return (
    <g>
      <path d="M50 96 C48 74 52 44 50 12" fill="none" stroke={center} strokeWidth={2.2} strokeLinecap="round" opacity={0.85} />
      {leaves}
    </g>
  );
}

// ---------------------------------------------------------------- fern

export function Fern({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  const leaflets: ReactElement[] = [];
  for (let i = 0; i < 9; i++) {
    const y = 84 - i * 8.4;
    const len = 20 - i * 1.7;
    const droop = 6 + i * 0.8;
    leaflets.push(
      <path key={`l${i}`} d={`M50 ${y} C${50 - len * 0.6} ${y - 2} ${50 - len} ${y + droop * 0.2} ${50 - len} ${y + droop * 0.55} C${50 - len * 0.55} ${y + droop * 0.4} 50 ${y + 3} 50 ${y} Z`} fill={i % 2 === 0 ? primary : secondary} />,
      <path key={`r${i}`} d={`M50 ${y} C${50 + len * 0.6} ${y - 2} ${50 + len} ${y + droop * 0.2} ${50 + len} ${y + droop * 0.55} C${50 + len * 0.55} ${y + droop * 0.4} 50 ${y + 3} 50 ${y} Z`} fill={i % 2 === 0 ? secondary : primary} />,
    );
  }
  return (
    <g>
      <path d="M50 96 C49 70 51 36 50 8" fill="none" stroke={center} strokeWidth={2} strokeLinecap="round" />
      {leaflets}
      <ellipse cx={50} cy={9} rx={2.2} ry={4.4} fill={accent} />
    </g>
  );
}

// ---------------------------------------------------------------- olive branch

export function Olive({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  const leaves: ReactElement[] = [];
  const nodes = [
    [42, 76, -46], [58, 68, 42], [43, 58, -40], [57, 48, 38],
    [44, 38, -34], [56, 30, 32], [47, 20, -22], [53, 13, 18],
  ];
  nodes.forEach(([x, y, rot], i) => {
    leaves.push(
      <ellipse
        key={i}
        cx={x}
        cy={y}
        rx={3.6}
        ry={9.4 - i * 0.5}
        fill={i % 2 === 0 ? primary : accent}
        transform={`rotate(${rot} ${x} ${y})`}
      />,
    );
  });
  return (
    <g>
      <path d="M50 96 C47 72 53 40 50 10" fill="none" stroke={center} strokeWidth={2} strokeLinecap="round" opacity={0.9} />
      {leaves}
      {/* two olives */}
      <ellipse cx={45.5} cy={64} rx={3} ry={4.2} fill={secondary} transform="rotate(-16 45.5 64)" />
      <ellipse cx={55} cy={42} rx={2.8} ry={4} fill={secondary} transform="rotate(14 55 42)" />
      <circle cx={45} cy={61.6} r={0.9} fill={accent} opacity={0.8} />
    </g>
  );
}

// ---------------------------------------------------------------- sage leaf

export function SageLeaf({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  return (
    <g>
      <path d="M50 94 C50 88 50 84 50 80" fill="none" stroke={center} strokeWidth={2.4} strokeLinecap="round" />
      <path
        d="M50 82 C30 66 26 38 50 10 C74 38 70 66 50 82 Z"
        fill={primary}
      />
      <path d="M50 82 C38 66 34 40 50 12" fill={accent} opacity={0.45} />
      {/* veins */}
      <path d="M50 78 C50 56 50 32 50 14" fill="none" stroke={secondary} strokeWidth={1.4} opacity={0.75} strokeLinecap="round" />
      {[26, 38, 50, 62].map((y, i) => (
        <g key={i}>
          <path d={`M50 ${y} C${44 - i} ${y + 4} ${40 - i} ${y + 8} ${38 - i * 1.5} ${y + 12}`} fill="none" stroke={secondary} strokeWidth={1} opacity={0.55} strokeLinecap="round" />
          <path d={`M50 ${y} C${56 + i} ${y + 4} ${60 + i} ${y + 8} ${62 + i * 1.5} ${y + 12}`} fill="none" stroke={secondary} strokeWidth={1} opacity={0.55} strokeLinecap="round" />
        </g>
      ))}
      <path d="M50 82 C30 66 26 38 50 10 C74 38 70 66 50 82 Z" fill="none" stroke={center} strokeWidth={1} opacity={0.35} />
    </g>
  );
}

// ---------------------------------------------------------------- wax flower

export function WaxFlower({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  const stem = '#a3b295';
  const sprigs: Array<[number, number, number]> = [
    [32, 40, -18], [50, 24, 0], [68, 42, 16], [40, 58, -8], [60, 60, 10],
  ];
  return (
    <g>
      {sprigs.map(([x, y, rot], i) => (
        <path key={`s${i}`} d={`M50 94 C${50 + (x - 50) * 0.4} ${72} ${x} ${y + 16} ${x} ${y + 6}`} fill="none" stroke={stem} strokeWidth={1.4} strokeLinecap="round" />
      ))}
      {sprigs.map(([x, y], i) => (
        <g key={`c${i}`} transform={`rotate(${jitter(i * 5, 10)} ${x} ${y})`}>
          {ring(5, jitter(i * 13, 30), (j) => (
            <circle key={j} cx={x + 3.6 * Math.cos((j / 5) * Math.PI * 2)} cy={y + 3.6 * Math.sin((j / 5) * Math.PI * 2)} r={2.7} fill={j % 2 === 0 ? primary : accent} />
          ))}
          <circle cx={x} cy={y} r={1.7} fill={i % 2 === 0 ? secondary : center} />
        </g>
      ))}
      <circle cx={45} cy={44} r={1.6} fill={accent} />
      <circle cx={56} cy={50} r={1.5} fill={primary} />
    </g>
  );
}

// ---------------------------------------------------------------- statice

export function Statice({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  const stem = '#ab9cba';
  const sprigs: Array<[number, number]> = [[34, 42], [50, 26], [66, 44], [42, 60], [58, 62]];
  return (
    <g>
      {sprigs.map(([x, y], i) => (
        <path key={`s${i}`} d={`M50 94 C${50 + (x - 50) * 0.3} ${74} ${x} ${y + 14} ${x} ${y + 5}`} fill="none" stroke={stem} strokeWidth={1.4} strokeLinecap="round" opacity={0.9} />
      ))}
      {sprigs.map(([x, y], i) => (
        <g key={`c${i}`}>
          {/* ruffled cluster */}
          <path
            d={`M${x - 7} ${y} q2 -6 7 -6.5 q6 -0.5 7.5 5 q1.5 5.5 -4 8 q-6 2.5 -9.5 -1.5 q-2.5 -3 -1 -5 Z`}
            fill={i % 2 === 0 ? primary : secondary}
          />
          <path d={`M${x - 4.5} ${y - 1} q3 -3.5 7 -1.5`} fill="none" stroke={accent} strokeWidth={1.3} opacity={0.85} strokeLinecap="round" />
          <circle cx={x + 1} cy={y + 2.5} r={1.5} fill={center} opacity={0.8} />
          <circle cx={x - 5} cy={y - 5} r={1.6} fill={accent} />
        </g>
      ))}
    </g>
  );
}
