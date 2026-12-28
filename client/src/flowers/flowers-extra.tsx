// Flowersfrom SVG flower library — extra blooms, branches and dried fillers.
// Same conventions as flowers-core: 100x100 viewBox, centered at (50,50),
// colours from the variant { primary, secondary, accent, center }.

import type { ReactElement } from 'react';
import { ring, jitter, type SpriteProps } from './flowers-core';

const STEM = '#93a88d'; // fresh green stems
const DRY = '#a98a68'; // dried stems

// ---------------------------------------------------------------- ranunculus

export function Ranunculus({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  return (
    <g>
      {ring(7, 0, (i) => (
        <ellipse cx={50} cy={24 + jitter(i, 1)} rx={10.5} ry={15} fill={primary} opacity={0.95} />
      ))}
      {ring(6, 26, () => (
        <ellipse cx={50} cy={31} rx={8.4} ry={12} fill={secondary} />
      ))}
      {ring(5, 12, () => (
        <ellipse cx={50} cy={39} rx={6} ry={8.6} fill={accent} />
      ))}
      <circle cx={50} cy={47} r={5} fill={accent} />
      <circle cx={50} cy={47} r={2.6} fill={center} opacity={0.85} />
    </g>
  );
}

// ---------------------------------------------------------------- gerbera

export function Gerbera({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  return (
    <g>
      {ring(18, 0, (i) => (
        <path d={`M50 8 C53.2 ${14 + jitter(i, 1)} 53 24 50 32 C47 24 46.8 ${14 + jitter(i, 1.2)} 50 8 Z`} fill={i % 3 === 0 ? accent : primary} />
      ))}
      {ring(18, 10, (i) => (
        <path d={`M50 18 C52.4 ${22 + jitter(i, 0.8)} 52.4 29 50 34 C47.6 29 47.6 ${22 + jitter(i, 0.8)} 50 18 Z`} fill={secondary} opacity={0.85} />
      ))}
      <circle cx={50} cy={50} r={11.5} fill={center} />
      <circle cx={50} cy={50} r={7.4} fill={center} />
      {ring(10, 0, () => (
        <circle cx={50} cy={40.5} r={1.3} fill={accent} opacity={0.85} />
      ))}
      <circle cx={50} cy={50} r={3.4} fill={accent} opacity={0.55} />
    </g>
  );
}

// ---------------------------------------------------------------- dahlia

export function Dahlia({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  return (
    <g>
      {ring(12, 0, (i) => (
        <path d={`M46.4 28 L50 ${9 + jitter(i, 1.2)} L53.6 28 L50 34 Z`} fill={secondary} />
      ))}
      {ring(10, 18, (i) => (
        <path d={`M46.8 34 L50 ${17 + jitter(i, 1)} L53.2 34 L50 40 Z`} fill={primary} />
      ))}
      {ring(8, 9, () => (
        <path d="M47 41 L50 28 L53 41 L50 46 Z" fill={accent} />
      ))}
      <circle cx={50} cy={47} r={4.6} fill={center} />
      <circle cx={50} cy={47} r={1.8} fill={accent} opacity={0.8} />
    </g>
  );
}

// ---------------------------------------------------------------- iris

export function Iris({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  return (
    <g>
      {/* three drooping falls */}
      {ring(3, 60, () => (
        <path d="M50 52 C37 64 32 80 50 95 C68 80 63 64 50 52 Z" fill={primary} />
      ))}
      {ring(3, 60, () => (
        <path d="M50 60 C48 68 48 76 50 84" fill="none" stroke={center} strokeWidth={3.4} strokeLinecap="round" opacity={0.75} />
      ))}
      {/* three upright standards */}
      {ring(3, 0, () => (
        <path d="M50 50 C41 40 42 22 50 13 C58 22 59 40 50 50 Z" fill={accent} />
      ))}
      {ring(3, 0, () => (
        <path d="M50 44 C50 34 50 26 50 18" fill="none" stroke={secondary} strokeWidth={1.3} opacity={0.5} strokeLinecap="round" />
      ))}
      <circle cx={50} cy={51} r={4} fill={secondary} />
      <circle cx={50} cy={51} r={1.8} fill={center} />
    </g>
  );
}

// ---------------------------------------------------------------- orchid

export function Orchid({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  return (
    <g>
      {/* two upper petals + two wide side petals */}
      {ring(2, -18, () => (
        <ellipse cx={50} cy={26} rx={7.4} ry={17} fill={accent} />
      ))}
      {ring(2, 66, () => (
        <ellipse cx={50} cy={22} rx={11.5} ry={20} fill={primary} />
      ))}
      {/* lip */}
      <path d="M50 54 C41 58 38 70 44 78 C47 82 50 80 50 76 C50 80 53 82 56 78 C62 70 59 58 50 54 Z" fill={secondary} />
      <path d="M50 62 C47 66 47 71 50 74 C53 71 53 66 50 62 Z" fill={center} opacity={0.9} />
      <circle cx={50} cy={51} r={5} fill={accent} />
      <circle cx={50} cy={51} r={2.4} fill={center} />
    </g>
  );
}

// ---------------------------------------------------------------- magnolia

export function Magnolia({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  return (
    <g>
      {ring(5, 0, (i) => (
        <path
          d={`M50 52 C${34 + jitter(i, 1.2)} 46 28 ${26 + jitter(i, 1)} 40 15 C47 10 55 13 50 52 Z`}
          fill={i % 2 === 0 ? primary : accent}
        />
      ))}
      {ring(5, 36, () => (
        <ellipse cx={50} cy={33} rx={7.2} ry={11} fill={secondary} opacity={0.7} />
      ))}
      <circle cx={50} cy={48} r={7.4} fill={accent} />
      {ring(6, 0, () => (
        <circle cx={50} cy={42} r={1.5} fill={center} />
      ))}
      <circle cx={50} cy={48} r={3.4} fill={center} />
    </g>
  );
}

// ---------------------------------------------------------------- willow branch

export function Willow({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  const leaves: ReactElement[] = [];
  for (let i = 0; i < 10; i++) {
    const y = 78 - i * 7.4;
    const side = i % 2 === 0 ? -1 : 1;
    const x = 50 + side * (5 + i * 0.55);
    leaves.push(
      <g key={i} transform={`rotate(${side * (20 + i * 1.5)} ${x} ${y})`}>
        <ellipse cx={x} cy={y + 6} rx={2.9 - i * 0.1} ry={8.6 - i * 0.25} fill={i % 3 === 0 ? accent : i % 3 === 1 ? primary : secondary} />
      </g>,
    );
  }
  return (
    <g>
      <path d="M50 97 C47 74 53 44 50 8" fill="none" stroke={center} strokeWidth={2.2} strokeLinecap="round" opacity={0.9} />
      {leaves}
      <ellipse cx={50} cy={10} rx={2.2} ry={4.6} fill={accent} />
    </g>
  );
}

// ---------------------------------------------------------------- ruscus (stiff leaves)

export function Ruscus({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  const leaves: ReactElement[] = [];
  for (let i = 0; i < 8; i++) {
    const y = 80 - i * 8.6;
    const side = i % 2 === 0 ? -1 : 1;
    const len = 15 - i * 0.9;
    leaves.push(
      <g key={i} transform={`rotate(${side * 34} 50 ${y})`}>
        <path d={`M50 ${y} C${50 - len * 0.42} ${y - len * 0.1} ${50 - len * 0.5} ${y - len * 0.6} ${50 - len * 0.2} ${y - len} C${50 - len * 0.08} ${y - len * 0.6} ${50 - len * 0.02} ${y - len * 0.3} 50 ${y} Z`} fill={i % 2 === 0 ? primary : accent} />
        <path d={`M50 ${y} L${50 - len * 0.22} ${y - len * 0.86}`} fill="none" stroke={secondary} strokeWidth={0.9} opacity={0.55} />
      </g>,
    );
  }
  return (
    <g>
      <path d="M50 96 L50 8" fill="none" stroke={center} strokeWidth={2} strokeLinecap="round" opacity={0.9} />
      {leaves}
      <ellipse cx={50} cy={10} rx={2.4} ry={5.4} fill={primary} />
    </g>
  );
}

// ---------------------------------------------------------------- monstera

export function Monstera({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  return (
    <g>
      <path d="M50 94 C50 88 50 84 50 78" fill="none" stroke={center} strokeWidth={2.6} strokeLinecap="round" />
      {/* central blade */}
      <ellipse cx={50} cy={46} rx={11} ry={34} fill={primary} />
      {/* side lobes with splits between them */}
      {[28, 42, 56, 70].map((y, i) => (
        <g key={y}>
          <ellipse cx={50} cy={y} rx={27 - i * 3} ry={7.4} fill={i % 2 === 0 ? primary : accent} transform={`rotate(${-24 + i * 3} 50 ${y})`} />
          <ellipse cx={50} cy={y} rx={26 - i * 3} ry={7} fill={secondary} opacity={0.42} transform={`rotate(${24 - i * 3} 50 ${y})`} />
        </g>
      ))}
      <path d="M50 80 L50 16" fill="none" stroke={center} strokeWidth={1.5} opacity={0.6} strokeLinecap="round" />
      {[30, 44, 58, 70].map((y) => (
        <g key={y}>
          <path d={`M50 ${y} L28 ${y - 4}`} fill="none" stroke={center} strokeWidth={1} opacity={0.4} />
          <path d={`M50 ${y} L72 ${y - 4}`} fill="none" stroke={center} strokeWidth={1} opacity={0.4} />
        </g>
      ))}
    </g>
  );
}

// ---------------------------------------------------------------- fan palm

export function Palm({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  const angles = [-78, -58, -39, -20, 0, 20, 39, 58, 78];
  return (
    <g>
      <path d="M50 97 C50 90 50 86 50 80" fill="none" stroke={center} strokeWidth={2.6} strokeLinecap="round" />
      {angles.map((a, i) => {
        const len = 34 - Math.abs(a) * 0.17;
        const fill = i % 3 === 0 ? accent : i % 3 === 1 ? primary : secondary;
        return (
          <g key={a} transform={`rotate(${a} 50 82)`}>
            <ellipse cx={50} cy={82 - len} rx={4.4} ry={len} fill={fill} />
            <path d={`M50 82 L50 ${82 - len * 1.8}`} fill="none" stroke={center} strokeWidth={0.9} opacity={0.45} />
          </g>
        );
      })}
      <circle cx={50} cy={82} r={4.4} fill={center} opacity={0.9} />
    </g>
  );
}

// ---------------------------------------------------------------- dried twig

export function Twig({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  return (
    <g>
      <path d="M50 97 C47 74 55 48 47 14" fill="none" stroke={secondary} strokeWidth={3.2} strokeLinecap="round" />
      {/* side twigs */}
      <path d="M50 72 C42 64 34 60 26 52" fill="none" stroke={secondary} strokeWidth={2.2} strokeLinecap="round" />
      <path d="M51 52 C60 46 68 38 72 28" fill="none" stroke={secondary} strokeWidth={2.2} strokeLinecap="round" />
      <path d="M48 36 C42 30 36 24 32 16" fill="none" stroke={secondary} strokeWidth={1.9} strokeLinecap="round" />
      <path d="M52 70 C58 66 62 62 64 56" fill="none" stroke={secondary} strokeWidth={1.7} strokeLinecap="round" />
      {/* buds / dried flowers */}
      <circle cx={26} cy={52} r={3.2} fill={primary} />
      <circle cx={72} cy={28} r={3.4} fill={accent} />
      <circle cx={32} cy={16} r={2.8} fill={primary} />
      <circle cx={64} cy={56} r={2.6} fill={accent} />
      <circle cx={47} cy={13} r={3} fill={center} />
      {/* tiny dried leaves */}
      <ellipse cx={37} cy={64} rx={3.6} ry={1.8} fill={accent} transform="rotate(-30 37 64)" />
      <ellipse cx={59} cy={40} rx={3.4} ry={1.7} fill={primary} transform="rotate(-36 59 40)" />
    </g>
  );
}

// ---------------------------------------------------------------- lagurus (bunny tail)

export function Lagurus({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  return (
    <g>
      <path d="M50 97 C49 84 50 72 50 62" fill="none" stroke={STEM} strokeWidth={2.2} strokeLinecap="round" />
      {/* fluffy tail */}
      <ellipse cx={50} cy={38} rx={11.5} ry={23} fill={primary} />
      <ellipse cx={50} cy={36} rx={8.4} ry={17} fill={accent} opacity={0.75} />
      {/* fuzz along the outline */}
      {Array.from({ length: 26 }, (_, i) => {
        const t = i / 25;
        const a = Math.PI * (0.08 + t * 0.84);
        const y = 38 - Math.cos(a) * 22 - 1;
        const x = 50 + Math.sin(a) * (i % 2 === 0 ? 11 : -11);
        return <ellipse key={i} cx={x} cy={y} rx={2.1} ry={3.4} fill={i % 3 === 0 ? secondary : primary} opacity={0.9} transform={`rotate(${(x - 50) * 2.4} ${x} ${y})`} />;
      })}
      {/* fuzzy top */}
      <ellipse cx={47} cy={15} rx={3} ry={5} fill={primary} transform="rotate(-14 47 15)" />
      <ellipse cx={53} cy={14} rx={2.8} ry={5} fill={accent} transform="rotate(16 53 14)" />
      <circle cx={50} cy={60} r={2.4} fill={center} opacity={0.6} />
    </g>
  );
}

// ---------------------------------------------------------------- pampas grass

export function Pampas({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  const strands: ReactElement[] = [];
  for (let i = 0; i < 26; i++) {
    const t = i / 25; // 0 bottom → 1 top of the plume
    const y = 57 - t * 49;
    const side = i % 2 === 0 ? -1 : 1;
    const len = 9 + (i % 4) * 2.4 + (1 - t) * 3;
    const fill = i % 3 === 0 ? accent : i % 3 === 1 ? primary : secondary;
    strands.push(
      <path
        key={i}
        d={`M${50 + side * 1.2} ${y} Q ${50 + side * len * 0.55} ${y - 2.5} ${50 + side * len} ${y - len * 0.78}`}
        fill="none"
        stroke={fill}
        strokeWidth={2.5}
        strokeLinecap="round"
        opacity={0.86}
      />,
    );
  }
  return (
    <g>
      <path d="M50 97 C49 84 50 72 50 58" fill="none" stroke={DRY} strokeWidth={2.2} strokeLinecap="round" />
      {/* soft plume body */}
      <path d="M50 60 C43.5 46 43.5 24 50 6 C56.5 24 56.5 46 50 60 Z" fill={primary} opacity={0.42} />
      {strands}
      <ellipse cx={50} cy={8.5} rx={2.6} ry={6} fill={accent} opacity={0.9} />
      <circle cx={50} cy={58} r={2.6} fill={center} opacity={0.5} />
    </g>
  );
}

// ---------------------------------------------------------------- wheat

export function Wheat({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  const grains: ReactElement[] = [];
  for (let i = 0; i < 7; i++) {
    const y = 64 - i * 6.2;
    grains.push(
      <ellipse key={`l${i}`} cx={44.6} cy={y} rx={3.1} ry={5.2} fill={i % 2 === 0 ? primary : secondary} transform={`rotate(-26 44.6 ${y})`} />,
      <ellipse key={`r${i}`} cx={55.4} cy={y} rx={3.1} ry={5.2} fill={i % 2 === 0 ? secondary : primary} transform={`rotate(26 55.4 ${y})`} />,
    );
  }
  return (
    <g>
      <path d="M50 97 C49 84 51 68 50 26" fill="none" stroke={center} strokeWidth={2.2} strokeLinecap="round" />
      {grains}
      <ellipse cx={50} cy={20} rx={3.4} ry={6} fill={accent} />
      {/* awns */}
      <path d="M50 14 L44 4 M50 14 L56 4 M46 26 L38 16 M54 26 L62 16" fill="none" stroke={accent} strokeWidth={1} strokeLinecap="round" opacity={0.8} />
    </g>
  );
}

// ---------------------------------------------------------------- cotton

export function Cotton({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  const boll = (cx: number, cy: number, s: number, key: string) => (
    <g key={key} transform={`translate(${cx} ${cy}) scale(${s})`}>
      <circle cx={-6} cy={2} r={7.6} fill={primary} />
      <circle cx={6} cy={2} r={7.6} fill={primary} />
      <circle cx={0} cy={-5} r={8.4} fill={accent} />
      <circle cx={0} cy={3} r={8} fill={primary} />
      <circle cx={-2.4} cy={-7} r={3} fill={accent} opacity={0.85} />
      {/* brown calyx cup holding the boll */}
      <path d="M-9 5 C-8 12 -4 15 0 16 C4 15 8 12 9 5 C6 9 3 10.4 0 10.4 C-3 10.4 -6 9 -9 5 Z" fill={center} />
      <path d="M0 16 L0 20" fill="none" stroke={center} strokeWidth={2.2} strokeLinecap="round" />
    </g>
  );
  return (
    <g>
      <path d="M50 97 C49 80 51 62 50 40" fill="none" stroke={center} strokeWidth={3.2} strokeLinecap="round" />
      <path d="M50 62 C42 58 34 56 28 48" fill="none" stroke={center} strokeWidth={2.2} strokeLinecap="round" />
      <path d="M50 52 C58 48 66 44 70 34" fill="none" stroke={center} strokeWidth={2.2} strokeLinecap="round" />
      {boll(28, 42, 0.82, 'a')}
      {boll(70, 28, 0.86, 'b')}
      {boll(50, 26, 1, 'c')}
      <circle cx={50} cy={40} r={2} fill={secondary} opacity={0.5} />
    </g>
  );
}

// ---------------------------------------------------------------- craspedia (billy button)

export function Craspedia({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  return (
    <g>
      <path d="M50 97 C49 84 50 68 50 46" fill="none" stroke={STEM} strokeWidth={2.2} strokeLinecap="round" />
      <circle cx={50} cy={30} r={14.5} fill={primary} />
      <circle cx={50} cy={30} r={14.5} fill="none" stroke={secondary} strokeWidth={1.6} opacity={0.6} />
      {/* textured dots */}
      {Array.from({ length: 20 }, (_, i) => {
        const a = i * 137.5 * (Math.PI / 180);
        const r = 2.6 * Math.sqrt(i + 1);
        return <circle key={i} cx={50 + r * Math.cos(a)} cy={30 + r * Math.sin(a)} r={1.25} fill={i % 2 === 0 ? accent : center} opacity={0.75} />;
      })}
      <ellipse cx={44} cy={23} rx={4.4} ry={3} fill={accent} opacity={0.5} transform="rotate(-30 44 23)" />
    </g>
  );
}

// ---------------------------------------------------------------- thistle (eryngium)

export function Thistle({ colors }: SpriteProps): ReactElement {
  const { primary, secondary, accent, center } = colors;
  return (
    <g>
      <path d="M50 97 C49 84 51 70 50 46" fill="none" stroke={center} strokeWidth={2.4} strokeLinecap="round" />
      {/* spiky head */}
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} d="M50 15.4 L47.4 23.6 L52.6 23.6 Z" fill={i % 2 === 0 ? accent : primary} transform={`rotate(${i * 22.5} 50 30)`} />
      ))}
      <circle cx={50} cy={30} r={11} fill={primary} />
      <circle cx={50} cy={30} r={11} fill="none" stroke={accent} strokeWidth={2} opacity={0.7} />
      {ring(8, 22, () => (
        <circle cx={50} cy={21} r={1.6} fill={accent} opacity={0.9} />
      ))}
      <circle cx={50} cy={30} r={4} fill={secondary} opacity={0.6} />
      {/* spiky collar leaves */}
      <path d="M50 42 L42 50 L49 48 Z M50 42 L58 50 L51 48 Z" fill={secondary} opacity={0.9} />
      <path d="M50 64 L40 60 L46 68 Z M50 72 L60 68 L54 76 Z" fill={secondary} opacity={0.8} />
    </g>
  );
}
