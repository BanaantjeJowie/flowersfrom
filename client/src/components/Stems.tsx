// Stem layer: for every element with `stem: true`, a hand-drawn stem curves
// from the flower head down to the bouquet binding point. Rendered beneath the
// flower heads and beneath the wrapping paper, so stems disappear into the
// cone/basket naturally.
//
// The stem is styled per element so it fits what it grows from:
//   - foliage / branches (leaves, twigs, palm, willow…) take the variant's
//     `center` colour — the same colour the sprite draws its own branch in;
//   - dried fillers (pampas, wheat, bunny tails, cotton, billy buttons, thistle)
//     get straw / tan / twig stems;
//   - woody blooms (cherry blossom, magnolia) get a brown branch;
//   - fresh flowers get a green stem, thinner for delicate sprigs;
// and the width follows the class (woody > dried > fresh > delicate).
//
// When the gift reveal animation runs (`reveal`), each stem grows downward out
// of its flower head in lockstep with that flower's bloom-in delay. The grow is
// a plain CSS keyframe animation (see `.ff-stem-reveal` in styles/base.css) so
// the scale origin is pinned to the top of the stem (the flower head).

import type { ReactElement } from 'react';
import type { FlowerColors } from '../lib/types';

export interface StemSpec {
  x: number; // 0-100 (% of canvas width)
  y: number; // 0-100 (% of canvas height)
  index: number; // position in the z-sorted flower list (drives the stagger)
  flower: string;
  kind: string; // 'flower' | 'leaf' | 'filler'
  colors: FlowerColors;
}

// Where the stems gather — inside the wrapping paper (above the cone tip).
const BIND_X = 50;
const BIND_Y = 84;

const FRESH = '#93a88d';
const FRESH_DELICATE = '#9db294';
const DRY = '#a98a68';
const WOODY = '#8a6f5a';

// per-element overrides: [colour, width]
const STEM_STYLE: Record<string, [string, number]> = {
  // woody blooms → brown branch
  'cherry-blossom': ['#9a7f68', 3.8],
  magnolia: ['#8f7a62', 3.8],
  // dried fillers & grasses
  pampas: [DRY, 3.6],
  wheat: ['#b39455', 2.8],
  lagurus: ['#a99b7a', 2.6],
  cotton: ['#8a6f58', 3.8],
  craspedia: ['#9aa882', 3.0],
  thistle: ['#8fa79b', 3.4],
  twig: [WOODY, 4.2],
  statice: ['#96a48a', 3.0],
  // delicate sprigs → thinner green
  lavender: [FRESH_DELICATE, 2.6],
  'babys-breath': [FRESH_DELICATE, 2.2],
  waxflower: [FRESH_DELICATE, 2.6],
  iris: ['#8fa883', 3.2],
};

/** Colour + width for the stem of a given element. */
export function stemStyle(flower: string, kind: string, colors: FlowerColors): { color: string; width: number } {
  const override = STEM_STYLE[flower];
  if (override) return { color: override[0], width: override[1] };
  // foliage carries its own branch colour in the variant centre
  if (kind === 'leaf') return { color: colors.center, width: 3.2 };
  return { color: FRESH, width: 3.4 };
}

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
        const { color, width } = stemStyle(s.flower, s.kind, s.colors);
        return (
          <g
            key={`${s.x}-${s.y}-${s.index}`}
            className={reveal ? 'ff-stem-reveal' : undefined}
            style={reveal ? { animationDelay: `${delay}s` } : undefined}
          >
            <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            {/* soft shading line down the middle */}
            <path d={d} fill="none" stroke="#000" strokeOpacity={0.16} strokeWidth={Math.max(0.9, width * 0.36)} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </g>
        );
      })}
    </svg>
  );
}
