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
// opening and never appear beside/below the paper), or at the twine tie of an
// unwrapped hand-tied bunch.
//
// Canvas mapping of the wrapping/ribbon layer (BouquetCanvas): a div at
// left 20% / width 60% / top 24% / height 78%, holding a square SVG (viewBox
// 0 0 100 100, default preserveAspectRatio "meet") → the square is side 60% of
// the canvas WIDTH = 0.6 * 0.8 = 48% of the canvas HEIGHT, centred vertically in
// the 78%-tall layer. So:
//   x_canvas = 20 + 0.60 * x_wrap
//   y_canvas = 24 + (78 - 48) / 2 + 0.48 * y_wrap = 39 + 0.48 * y_wrap
// (NOT 24 + 0.78*y_wrap — that was the earlier mistake: stems met in mid-air.)
//   cone  mouth y_wrap 30                     → 39 + 14.4 = 53.4  (bind 53.7)
//   wrap  top bulge (20,36) Q (50,26) (80,36) → centre y_wrap 31 → 53.9 (bind 54.4)
//   basket rim y_wrap 44                      → 60.1 (bind 60.4)
//   none  twine tie y_wrap 72 (TIES.none)     → 73.6
const CANVAS_ASPECT = 0.8; // W/H of the 4:5 canvas
export const STEM_BINDS: Record<string, { x: number; y: number }> = {
  cone: { x: 50, y: 53.7 },
  wrap: { x: 50, y: 54.4 },
  basket: { x: 50, y: 60.4 },
  none: { x: 50, y: 73.6 },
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
          // base above the mouth: drop straight down along the element's own
          // stem axis for most of the length, then arc into the bind point near
          // the tie — so the stem reads as a straight stalk that bends at the
          // bottom, not a hook at the flower base. Every control point stays
          // at/above the bind line (convex hull), so the curve can never dip
          // below the mouth and show beside or below the wrapping.
          const ax = ty > 0.01 ? tx : 0; // fallback: straight down
          const ay = ty > 0.01 ? ty : 1;
          let tlen = dy * 0.62;
          if (ay > 0.01) tlen = Math.min(tlen, (dy / ay) * 0.94);
          tlen = Math.max(tlen, 0.4);
          p1x = bx + ax * tlen;
          p1y = Math.min(bind.y, by + ay * tlen);
          // approach the mouth from above, almost at its x — the bend lives down here
          p2x = bind.x + (bx - bind.x) * 0.1;
          p2y = Math.max(by + 0.5, bind.y - dy * 0.16);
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
