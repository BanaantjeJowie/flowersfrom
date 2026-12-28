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

// Where the stems gather: at the wrapping's mouth (so they disappear into the
// opening and never appear beside/below the paper), or at the tie point of an
// unwrapped hand-tied bunch. The wrapping layer in BouquetCanvas maps its
// 0..100 box to left 20% / width 60% / top 24% / height 78% of the canvas:
//   cone  mouth y_wrap 30  → 24 + 0.78*30 = 47.4   (bind a touch inside: 47.8)
//   wrap  top edge bulge (20,36) Q (50,26) (80,36) → centre 48.2 (bind 49.4)
//   basket rim y_wrap 44  → 58.3 (bind 58.8)
//   none  → the twine tie at (50, 84)
const CANVAS_ASPECT = 0.8; // W/H of the 4:5 canvas
export const STEM_BINDS: Record<string, { x: number; y: number }> = {
  cone: { x: 50, y: 47.8 },
  wrap: { x: 50, y: 49.4 },
  basket: { x: 50, y: 58.8 },
  none: { x: 50, y: 84 },
};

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
  stems, reveal = false, revealDelay = 0, wrapping = 'cone',
}: {
  stems: StemSpec[];
  reveal?: boolean;
  revealDelay?: number;
  wrapping?: string;
}): ReactElement | null {
  if (stems.length === 0) return null;
  const bind = STEM_BINDS[wrapping] ?? STEM_BINDS.cone;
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

        // the sprite stem leaves its base along the element's local "down" axis:
        // CSS rotate(+θ) maps (0,1) → (−sin θ, cos θ); height% = 0.8 × box units
        const tx0 = -Math.sin(rad);
        const ty0 = Math.cos(rad) * CANVAS_ASPECT;
        const tl = Math.hypot(tx0, ty0) || 1;
        const tx = tx0 / tl;
        const ty = ty0 / tl;

        const dx = bind.x - bx;
        const dy = bind.y - by;
        const dist = Math.hypot(dx, dy);
        if (dist < 1.5) return null;

        let p1x: number; let p1y: number; let p2x: number; let p2y: number;
        if (dy > 0) {
          // base above the mouth: leave along the stem tangent, sweep in to the
          // bind point. Every control point stays at/above the bind line (convex
          // hull), so the curve can never dip below the mouth and show beside or
          // below the wrapping.
          let tlen = dist * 0.5;
          if (ty > 0.01) tlen = Math.min(tlen, ((bind.y - by) / ty) * 0.85);
          tlen = Math.max(tlen, 0.4);
          p1x = bx + tx * tlen;
          p1y = Math.min(bind.y, by + ty * tlen);
          p2x = bind.x + (bx - bind.x) * 0.3;
          p2y = Math.min(bind.y - Math.abs(dx) * 0.05, bind.y - dist * 0.22);
        } else {
          // base at/below the mouth line: either the element is tucked inside the
          // paper (x within the mouth span → the whole stem is hidden behind the
          // wrap) or it leans out beside the wrapping — then its stem rises from
          // the base and slips behind the paper's side/rim. It never runs down
          // along or below the wrapping.
          const k = Math.min(3.5, dist * 0.3);
          p1x = bx + tx * k;
          p1y = by + ty * k;
          p2x = bind.x + (bx - bind.x) * 0.55;
          p2y = bind.y - Math.min(2.5, dist * 0.12);
          // skip stems that would be fully behind the paper anyway
          if (Math.abs(bx - bind.x) < 12) return null;
        }
        const d = `M ${bx.toFixed(2)} ${by.toFixed(2)} C ${p1x.toFixed(2)} ${p1y.toFixed(2)}, ${p2x.toFixed(2)} ${p2y.toFixed(2)}, ${bind.x} ${bind.y}`;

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
