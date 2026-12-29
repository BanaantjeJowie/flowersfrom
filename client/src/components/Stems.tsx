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

// Where the stems go: each stem simply continues downwards on its own line and
// slips behind the wrapping at *its own point* along the opening — they do NOT
// all fan into one point at the mouth (that reads as a knot in mid-air). Only an
// unwrapped hand-tied bunch converges, at its twine tie (TIES.none → 73.6).
//
// Canvas mapping of the wrapping/ribbon layer (BouquetCanvas): a div at
// left 20% / width 60% / top 24% / height 78%, holding a square SVG (viewBox
// 0 0 100 100, default preserveAspectRatio "meet") → the square is side 60% of
// the canvas WIDTH = 0.6 * 0.8 = 48% of the canvas HEIGHT, centred vertically in
// the 78%-tall layer. So:
//   x_canvas = 20 + 0.60 * x_wrap
//   y_canvas = 39 + 0.48 * y_wrap        (NOT 24 + 0.78 * y_wrap)
//   cone  mouth  y_wrap 30, x_wrap 22..78  → y 53.4,  x 33.2..66.8
//   wrap  top edge (20,36) Q (50,26) (80,36) → y_wrap = 36 - 20·t(1-t), t=(x_wrap-20)/60
//   basket rim   y_wrap 44, x_wrap 24..76  → y 60.1,  x 34.4..65.6
//   none  twine tie y_wrap 72 (TIES.none)  → y 73.6
const CANVAS_ASPECT = 0.8; // W/H of the 4:5 canvas

// unwrapped bunch: stems gather at the twine tie (TIES.none y 56 → 39 + 0.48*56 = 65.9)
// and then fan out below it like cut stems of a hand-tied bunch
export const STEM_BINDS: Record<string, { x: number; y: number }> = {
  none: { x: 50, y: 65.9 },
};

// the wrapping opening in canvas %: x span + rim y at a given x (just inside the paper)
export interface StemMouth { x0: number; x1: number; y: (x: number) => number }
export const STEM_MOUTHS: Record<string, StemMouth> = {
  cone: { x0: 33.2, x1: 66.8, y: () => 53.9 },
  wrap: {
    x0: 32,
    x1: 68,
    y: (x) => {
      const t = ((x - 20) / 0.6 - 20) / 60; // 0 at the left corner, 1 at the right
      return 39 + 0.48 * (36 - 20 * t * (1 - t)) + 0.6;
    },
  },
  basket: { x0: 34.4, x1: 65.6, y: () => 60.7 },
};

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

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
  const mouth = STEM_MOUTHS[wrapping];
  const tie = STEM_BINDS.none;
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
        const ax = ty0 / tl > 0.01 ? tx0 / tl : 0; // straight-down fallback
        const ay = ty0 / tl > 0.01 ? ty0 / tl : 1;

        // ---- where this stem enters the wrapping
        let txTarget: number; let tyTarget: number;
        if (mouth) {
          const inset = (mouth.x1 - mouth.x0) * 0.05;
          const lo = mouth.x0 + inset;
          const hi = mouth.x1 - inset;
          const rimNear = mouth.y(clamp(bx, lo, hi));
          let entryX: number;
          if (by < rimNear - 0.5) {
            // follow the stalk down to the rim; enter where it actually gets there
            entryX = clamp(bx + ax * ((rimNear - by) / ay), lo, hi);
          } else {
            // base already at/below the rim
            if (bx > mouth.x0 + 4 && bx < mouth.x1 - 4) return null; // tucked behind the paper
            entryX = clamp(bx, lo, hi);
          }
          txTarget = entryX;
          tyTarget = mouth.y(entryX);
        } else {
          // hand-tied bunch: gather near the twine tie (tight bundle, not one exact pixel)
          txTarget = tie.x + clamp((bx - tie.x) * 0.1, -3.5, 3.5);
          tyTarget = tie.y;
        }
        const drop = tyTarget - by;
        const offX = txTarget - bx;
        if (Math.abs(offX) < 0.15 && Math.abs(drop) < 1.0) return null;

        let p1x: number; let p1y: number; let p2x: number; let p2y: number;
        if (drop > 0) {
          // straight drop along the element's own axis for most of the length,
          // then a single gentle bend so it meets the rim/entry point; every
          // control point stays at/above the entry y (convex hull ⇒ the stroke
          // can never dip below the rim and show beside/below the wrapping)
          let tlen = (drop * 0.62) / ay;
          tlen = Math.max(0.4, Math.min(tlen, (drop / ay) * 0.94));
          p1x = bx + ax * tlen;
          p1y = Math.min(tyTarget, by + ay * tlen);
          p2x = txTarget;
          p2y = Math.max(by + 0.3, tyTarget - drop * 0.2);
        } else {
          // base at/below the rim but leaning out beside the paper: the stem
          // rises from the base and slips behind the paper's side/rim
          const dist = Math.hypot(offX, drop);
          const k = Math.min(3.5, dist * 0.3);
          p1x = bx + ax * k;
          p1y = by + ay * k;
          p2x = txTarget + (bx - txTarget) * 0.45;
          p2y = by - (by - tyTarget) * 0.75;
        }
        let d = `M ${bx.toFixed(2)} ${by.toFixed(2)} C ${p1x.toFixed(2)} ${p1y.toFixed(2)}, ${p2x.toFixed(2)} ${p2y.toFixed(2)}, ${txTarget.toFixed(2)} ${tyTarget.toFixed(2)}`;
        if (!mouth) {
          // below the tie the cut stems fan out again — each ending at its own
          // length and a little outward, like a real tied bunch
          const jig = ((s.index * 37) % 11) / 11; // deterministic 0..1 per stem
          const endX = clamp(50 + (bx - 50) * 0.55 + (jig - 0.5) * 3, 38, 62);
          const endY = Math.min(92, tyTarget + 9 + jig * 5 + Math.abs(endX - 50) * 0.15);
          const c1y = tyTarget + (endY - tyTarget) * 0.45;
          const c2y = tyTarget + (endY - tyTarget) * 0.68;
          d += ` C ${txTarget.toFixed(2)} ${c1y.toFixed(2)}, ${endX.toFixed(2)} ${c2y.toFixed(2)}, ${endX.toFixed(2)} ${endY.toFixed(2)}`;
        }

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
