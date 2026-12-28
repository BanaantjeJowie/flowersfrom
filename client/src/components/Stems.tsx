// Stem layer: for every element with `stem: true`, a stem continues from the
// element's own stem base (bottom centre of its sprite box) down to the bouquet
// binding point, so fillers and foliage look like they grow on — not stuck onto
// a generic green line from the middle of the sprite.
//
// Anatomy:
//   - sprites that draw their own stem (lavender, baby's breath, waxflower,
//     statice, eucalyptus, fern, olive, sage-leaf, willow, ruscus, monstera,
//     palm, dried twig, bunny tails, pampas, wheat, cotton, billy buttons,
//     thistle) attach at that stem's end (local y in the 100×100 sprite box),
//     use the same stroke width and the same colour the sprite itself uses, and
//     leave the base along the sprite's stem tangent (rotated with the element);
//   - round / petal-only flowers have no stem in their sprite, so the stem
//     starts just under the head (local y 76, hidden behind the petals) with a
//     slightly thicker, shaded green (brown woody for cherry blossom & magnolia).
//
// The canvas is 4:5 (width/height = 0.8): sprite boxes are square in pixels
// (width = sizePct % of canvas width, square), so a local offset d (sprite
// units, 0-100) is d/100 * sizePct % of canvas WIDTH and 0.8× that in HEIGHT.
//
// When the gift reveal animation runs (`reveal`), each stem grows downward out
// of its attach point in lockstep with that flower's bloom-in delay. The grow is
// a plain CSS keyframe animation (see `.ff-stem-reveal` in styles/base.css) so
// the scale origin is pinned to the top of the stem.

import type { ReactElement } from 'react';
import type { FlowerColors } from '../lib/types';

export interface StemSpec {
  x: number; // 0-100 (% of canvas width)
  y: number; // 0-100 (% of canvas height)
  index: number; // position in the z-sorted flower list (drives the stagger)
  flower: string;
  kind: string; // 'flower' | 'leaf' | 'filler'
  colors: FlowerColors;
  sizePct: number; // sprite box width in % of canvas width (spriteBase * scale * 100)
  rotation: number; // degrees
}

// Where the stems gather — inside the wrapping paper (above the cone tip).
const BIND_X = 50;
const BIND_Y = 84;
const CANVAS_ASPECT = 0.8; // W/H of the 4:5 canvas

// Sprites that draw their own stem: [attach y, stroke width, colour in the 100-box].
// `color` omitted → the variant's `center` colour (the colour the sprite strokes its stem with).
interface OwnStem { y: number; w: number; color?: string }
export const OWN_STEM: Record<string, OwnStem> = {
  lavender: { y: 96, w: 2.4, color: '#93a88d' },
  'babys-breath': { y: 92, w: 1.5, color: '#b8c4a8' },
  waxflower: { y: 94, w: 1.4, color: '#a3b295' },
  statice: { y: 94, w: 1.4, color: '#ab9cba' },
  eucalyptus: { y: 96, w: 2.2 },
  fern: { y: 96, w: 2.0 },
  olive: { y: 96, w: 2.0 },
  'sage-leaf': { y: 94, w: 2.4 },
  willow: { y: 97, w: 2.2 },
  ruscus: { y: 96, w: 2.0 },
  monstera: { y: 94, w: 2.6 },
  palm: { y: 97, w: 2.6 },
  twig: { y: 97, w: 3.2 },
  lagurus: { y: 97, w: 2.2, color: '#93a88d' },
  pampas: { y: 97, w: 2.2, color: '#a98a68' },
  wheat: { y: 97, w: 2.2 },
  cotton: { y: 97, w: 3.2 },
  craspedia: { y: 97, w: 2.2, color: '#93a88d' },
  thistle: { y: 97, w: 2.4 },
};

// headless (round / petal) flowers: attach just below the petals
const HEAD_ATTACH = 76;
const WOODY = new Set(['cherry-blossom', 'magnolia']);

export interface StemProfile { attach: number; widthUnits: number; color: string; shade: boolean; own: boolean }

/** Attach point, stroke width (sprite units), colour and shading for an element's stem. */
export function stemProfile(flower: string, kind: string, colors: FlowerColors): StemProfile {
  const own = OWN_STEM[flower];
  if (own) return { attach: own.y, widthUnits: own.w, color: own.color ?? colors.center, shade: false, own: true };
  if (kind === 'leaf') return { attach: 94, widthUnits: 2.2, color: colors.center, shade: false, own: true };
  if (WOODY.has(flower)) return { attach: HEAD_ATTACH, widthUnits: 4.2, color: '#8a6f5a', shade: true, own: false };
  return { attach: HEAD_ATTACH, widthUnits: 3.2, color: '#93a88d', shade: true, own: false };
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
        const prof = stemProfile(s.flower, s.kind, s.colors);
        const rad = ((s.rotation ?? 0) * Math.PI) / 180;
        // local offset from the sprite centre to the attach point, in box units → canvas %
        const offBox = ((prof.attach - 50) / 100) * s.sizePct;
        // rotate that offset with the element (CSS rotate: clockwise)
        const bx = s.x - Math.sin(rad) * offBox;
        const by = s.y + Math.cos(rad) * offBox * CANVAS_ASPECT;

        // the sprite stem leaves its base along the element's local "down" axis
        const tx0 = Math.sin(rad);
        const ty0 = Math.cos(rad) * CANVAS_ASPECT;
        const tl = Math.hypot(tx0, ty0) || 1;
        const tx = tx0 / tl;
        const ty = ty0 / tl;

        const dx = BIND_X - bx;
        const dy = BIND_Y - by;
        const dist = Math.hypot(dx, dy);
        if (dist < 1.5 || dy < -2) {
          // base already at/under the binding point — nothing sensible to draw
          return null;
        }
        // cubic: leave the base on the stem tangent, sweep in to the binding point
        const p1x = bx + tx * dist * 0.5;
        const p1y = by + ty * dist * 0.5;
        const p2x = BIND_X + (bx - BIND_X) * 0.3;
        const p2y = BIND_Y - dist * 0.22;
        const d = `M ${bx.toFixed(2)} ${by.toFixed(2)} C ${p1x.toFixed(2)} ${p1y.toFixed(2)}, ${p2x.toFixed(2)} ${p2y.toFixed(2)}, ${BIND_X} ${BIND_Y}`;

        // stroke width in the same units as the sprite's own stem (box units → % of canvas width)
        const width = Math.max(0.35, (prof.widthUnits / 100) * s.sizePct);
        const delay = revealDelay + 0.35 + s.index * 0.13;
        return (
          <g
            key={`${s.x}-${s.y}-${s.index}`}
            className={reveal ? 'ff-stem-reveal' : undefined}
            style={reveal ? { animationDelay: `${delay}s` } : undefined}
          >
            <path d={d} fill="none" stroke={prof.color} strokeWidth={width} strokeLinecap="round" />
            {prof.shade && (
              <path d={d} fill="none" stroke="#000" strokeOpacity={0.15} strokeWidth={Math.max(0.3, width * 0.42)} strokeLinecap="round" />
            )}
          </g>
        );
      })}
    </svg>
  );
}
