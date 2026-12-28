// Flowersfrom SVG flower library — core flowers.
// Every sprite renders inside a 100x100 viewBox, centered at (50,50).
// Style: soft hand-drawn layered petals, watercolor-ish overlaps, no hard outlines.
// Colors come from the variant definition: { primary, secondary, accent, center }.

import type { ReactElement } from 'react';
import type { FlowerColors } from '../lib/types';

export interface SpriteProps {
  colors: FlowerColors;
}

// A ring of rotated copies of a petal element around the center.
export function ring(count: number, offsetDeg: number, render: (i: number) => ReactElement): ReactElement[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = offsetDeg + (360 / count) * i;
    return (
      <g key={i} transform={`rotate(${angle} 50 50)`}>
        {render(i)}
      </g>
    );
  });
}

// Deterministic pseudo-random jitter so illustrations feel handmade but stable.
export function jitter(seed: number, amount = 2): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return ((x - Math.floor(x)) * 2 - 1) * amount;
}

// ---------------------------------------------------------------- rose

export function Rose({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  return (
    <g>
      {/* outer petal ring */}
      {ring(6, 12, () => (
        <path
          d="M50 14 C61 16 68 26 66 38 C64 47 57 52 50 52 C43 52 36 47 34 38 C32 26 39 16 50 14 Z"
          fill={primary}
          opacity={0.92}
        />
      ))}
      {/* mid ring, rotated */}
      {ring(5, 40, (i) => (
        <path
          d={`M50 24 C58 ${25 + jitter(i)}, 62 33 60 41 C58 47 54 50 50 50 C46 50 42 47 40 41 C38 33 42 ${25 + jitter(i, 1.5)}, 50 24 Z`}
          fill={secondary}
          opacity={0.9}
        />
      ))}
      {/* inner spiral bud */}
      <circle cx={50} cy={42} r={11} fill={accent} opacity={0.95} />
      <path
        d="M50 34 C56 34 59 39 58 43 C57 47 53 49 50 48 C47 47 45 44 46 41 C47 38 50 37 52 39"
        fill="none"
        stroke={center}
        strokeWidth={2.2}
        strokeLinecap="round"
        opacity={0.75}
      />
      <circle cx={50} cy={43} r={2.4} fill={center} />
    </g>
  );
}

// ---------------------------------------------------------------- tulip

export function Tulip({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  return (
    <g>
      {/* back petals */}
      {ring(3, -18, () => (
        <path d="M50 16 C60 20 64 32 61 44 C58 53 53 57 50 57 C47 57 42 53 39 44 C36 32 40 20 50 16 Z" fill={secondary} opacity={0.85} />
      ))}
      {/* front cup */}
      <path
        d="M36 30 C36 22 42 16 50 16 C58 16 64 22 64 30 C64 44 58 54 50 56 C42 54 36 44 36 30 Z"
        fill={primary}
      />
      {/* petal separations */}
      <path d="M50 17 C46 28 46 44 50 55" fill="none" stroke={secondary} strokeWidth={1.6} opacity={0.6} strokeLinecap="round" />
      <path d="M42 20 C40 30 42 44 47 53" fill="none" stroke={secondary} strokeWidth={1.4} opacity={0.45} strokeLinecap="round" />
      <path d="M58 20 C60 30 58 44 53 53" fill="none" stroke={secondary} strokeWidth={1.4} opacity={0.45} strokeLinecap="round" />
      {/* highlight */}
      <path d="M44 22 C41 28 41 38 44 46" fill="none" stroke={accent} strokeWidth={2.4} opacity={0.7} strokeLinecap="round" />
      <circle cx={50} cy={52} r={3} fill={center} opacity={0.5} />
    </g>
  );
}

// ---------------------------------------------------------------- sunflower

export function Sunflower({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  return (
    <g>
      {ring(14, 0, (i) => (
        <path
          d={`M50 8 C54 ${12 + jitter(i, 1)}, 55 22 50 30 C45 22 46 ${12 + jitter(i, 1.4)}, 50 8 Z`}
          fill={i % 2 === 0 ? primary : secondary}
        />
      ))}
      {ring(14, 12.8, (i) => (
        <path d="M50 14 C53 18 54 26 50 33 C46 26 47 18 50 14 Z" fill={accent} opacity={0.55} />
      ))}
      <circle cx={50} cy={50} r={17} fill={center} />
      {/* seed spiral dots */}
      {Array.from({ length: 26 }, (_, i) => {
        const a = i * 137.5 * (Math.PI / 180);
        const r = 3.1 * Math.sqrt(i + 1);
        return <circle key={i} cx={50 + r * Math.cos(a)} cy={50 + r * Math.sin(a)} r={1.1} fill={accent} opacity={0.5} />;
      })}
      <circle cx={50} cy={50} r={17} fill="none" stroke={accent} strokeWidth={1.2} opacity={0.4} />
    </g>
  );
}

// ---------------------------------------------------------------- daisy

export function Daisy({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  return (
    <g>
      {ring(12, 0, (i) => (
        <ellipse
          cx={50}
          cy={27 + jitter(i, 1)}
          rx={5.6}
          ry={16}
          fill={i % 2 === 0 ? primary : accent}
          transform={`rotate(${jitter(i + 9, 3)} 50 50)`}
        />
      ))}
      <circle cx={50} cy={50} r={11} fill={center} />
      <circle cx={50} cy={50} r={11} fill="none" stroke={secondary} strokeWidth={1} opacity={0.35} />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return <circle key={i} cx={50 + 5.5 * Math.cos(a)} cy={50 + 5.5 * Math.sin(a)} r={1.1} fill={secondary} opacity={0.6} />;
      })}
      <circle cx={47} cy={47} r={2.6} fill={accent} opacity={0.5} />
    </g>
  );
}

// ---------------------------------------------------------------- peony

export function Peony({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  const ruffle = (r: number, fill: string, op: number, seed: number) =>
    ring(7, seed, (i) => (
      <path
        d={`M50 ${50 - r} C${56 + jitter(i + seed, 2)} ${50 - r + 2}, ${50 + r} ${50 - r * 0.4}, ${50 + r * 0.92} ${50 + 2} C${50 + r * 0.6} ${50 + r * 0.55}, ${50 - r * 0.6} ${50 + r * 0.55}, ${50 - r * 0.92} ${50 + 2} C${50 - r} ${50 - r * 0.4}, ${50 - 6 - jitter(i + seed, 2)} ${50 - r + 2}, 50 ${50 - r} Z`}
        fill={fill}
        opacity={op}
      />
    ));
  return (
    <g>
      {ruffle(34, secondary, 0.8, 0)}
      {ruffle(25, primary, 0.9, 26)}
      {ruffle(16, accent, 0.95, 12)}
      <circle cx={50} cy={48} r={6.5} fill={primary} opacity={0.9} />
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2 + 0.4;
        return <circle key={i} cx={50 + 3.4 * Math.cos(a)} cy={48 + 3.4 * Math.sin(a)} r={1.4} fill={center} opacity={0.85} />;
      })}
      <circle cx={50} cy={48} r={2} fill={center} />
    </g>
  );
}

// ---------------------------------------------------------------- lily

export function Lily({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  return (
    <g>
      {ring(6, 0, (i) => (
        <path
          key={i}
          d={`M50 50 C${44 + jitter(i, 1)} 36 45 20 50 12 C55 20 56 ${36 + jitter(i, 1.6)} 50 50 Z`}
          fill={i % 2 === 0 ? primary : accent}
          opacity={0.95}
        />
      ))}
      {/* petal center stripes */}
      {ring(6, 0, () => (
        <path d="M50 46 C49 36 49 24 50 16" fill="none" stroke={secondary} strokeWidth={1.3} opacity={0.55} strokeLinecap="round" />
      ))}
      {/* stamens */}
      {ring(5, 20, () => (
        <g>
          <path d="M50 48 C50 42 51 37 52 33" fill="none" stroke={secondary} strokeWidth={1.2} strokeLinecap="round" />
          <ellipse cx={52} cy={31.5} rx={1.8} ry={2.6} fill={center} transform="rotate(14 52 31.5)" />
        </g>
      ))}
      <circle cx={50} cy={49} r={4.2} fill={secondary} opacity={0.8} />
      <circle cx={50} cy={49} r={2} fill={center} opacity={0.9} />
    </g>
  );
}

// ---------------------------------------------------------------- lavender (spike)

export function Lavender({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  const stem = '#93a88d';
  const florets: ReactElement[] = [];
  for (let i = 0; i < 9; i++) {
    const y = 24 + i * 7.4;
    const side = i % 2 === 0 ? -1 : 1;
    const x = 50 + side * (5.4 - i * 0.28);
    const fill = i % 3 === 0 ? secondary : i % 3 === 1 ? primary : accent;
    florets.push(
      <ellipse
        key={`f${i}`}
        cx={x}
        cy={y}
        rx={4.4 - i * 0.18}
        ry={6 - i * 0.25}
        fill={fill}
        transform={`rotate(${side * 26} ${x} ${y})`}
        opacity={0.94}
      />,
    );
  }
  return (
    <g>
      <path d="M50 96 C49 74 50 46 50 20" fill="none" stroke={stem} strokeWidth={2.4} strokeLinecap="round" />
      {florets}
      {/* top bud */}
      <ellipse cx={50} cy={18} rx={3.4} ry={5.4} fill={primary} />
      <ellipse cx={50} cy={15.5} rx={2.2} ry={3.4} fill={accent} opacity={0.8} />
      <circle cx={50} cy={30} r={1.6} fill={center} opacity={0.5} />
    </g>
  );
}

// ---------------------------------------------------------------- carnation

export function Carnation({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  const frill = (r: number, count: number, fill: string, op: number, seed: number) =>
    ring(count, seed, (i) => (
      <path
        key={i}
        d={`M50 ${50 - r} q${5 + jitter(i + seed, 1.4)} ${r * 0.28} ${r * 0.82} ${r * 0.5} q${-r * 0.4} ${r * 0.42} ${-r * 0.82} ${r * 0.42} q${-r * 0.42} 0 ${-r * 0.82} ${-r * 0.42} q${-r * 0.42} ${-r * 0.22} ${r * 0.82} ${-r * 0.5} q${r * 0.3} ${-r * 0.22} ${r * 0.82} ${-r * 0.5} Z`}
        fill={fill}
        opacity={op}
        transform={`rotate(${jitter(i * 3 + seed, 9)} 50 50)`}
      />
    ));
  return (
    <g>
      {frill(30, 8, secondary, 0.85, 0)}
      {frill(21, 7, primary, 0.92, 20)}
      {frill(12, 5, accent, 0.95, 8)}
      <circle cx={50} cy={49} r={5} fill={primary} />
      <circle cx={50} cy={49} r={2.2} fill={center} opacity={0.8} />
      {/* calyx */}
      <path d="M44 78 C46 72 48 68 50 66 C52 68 54 72 56 78" fill="none" stroke={center} strokeWidth={2} opacity={0.5} strokeLinecap="round" />
    </g>
  );
}
