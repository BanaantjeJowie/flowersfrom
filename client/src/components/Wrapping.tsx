// Wrapping & ribbon illustrations for the bouquet canvas.
// Rendered as absolutely-positioned SVG layers: the wrapping sits at z 230, the
// ribbon at z 240 (over the wrapping). Both share a 0..100 viewBox that maps to
// left 20%, width 60%, top 24%, height 78% of the canvas.
//
// The ribbon is tied to the wrapping: each wrapping style has its own tie line
// (y), band half-width, bow scale and tail length, so a bow on a cone sits on
// the cone's top band, a basket gets a smaller bow on its rim, and a loose
// bouquet (no wrap) gets a small bow around the stems.

import type { ReactElement } from 'react';

export interface WrapRibbonProps {
  wrapping: { style: string; color: string };
  ribbon: { style: string; color: string };
}

// The paper wrapping sits at the bottom of the canvas (y ~ 58-98%).
export function Wrapping({ style, color }: { style: string; color: string }): ReactElement | null {
  if (style === 'none') return null;

  if (style === 'cone') {
    // classic florist cone: wide top, pointed bottom
    return (
      <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style={{ display: 'block' }}>
        <path d="M22 30 L78 30 L54 96 Q50 99 46 96 Z" fill={color} />
        <path d="M22 30 L78 30 L74 42 L26 42 Z" fill="#000" opacity={0.07} />
        <path d="M30 34 L48 92 L44 93 L26 36 Z" fill="#fff" opacity={0.16} />
        <path d="M22 30 L78 30 L54 96 Q50 99 46 96 Z" fill="none" stroke="#00000022" strokeWidth={0.8} />
      </svg>
    );
  }

  if (style === 'wrap') {
    // folded kraft-style paper package
    return (
      <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style={{ display: 'block' }}>
        <path d="M20 36 Q50 26 80 36 L72 92 Q50 100 28 92 Z" fill={color} />
        <path d="M20 36 Q50 26 80 36 L78 48 Q50 38 22 48 Z" fill="#000" opacity={0.08} />
        <path d="M34 40 L44 94 L38 93 L28 42 Z" fill="#fff" opacity={0.18} />
        <path d="M66 40 L58 94 L63 93 L72 42 Z" fill="#000" opacity={0.05} />
        <path d="M20 36 Q50 26 80 36 L72 92 Q50 100 28 92 Z" fill="none" stroke="#00000022" strokeWidth={0.8} />
      </svg>
    );
  }

  if (style === 'basket') {
    // woven basket
    return (
      <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style={{ display: 'block' }}>
        <path d="M24 44 L76 44 L70 90 Q50 97 30 90 Z" fill={color} />
        {/* weave lines */}
        {[52, 62, 72, 82].map((y, i) => (
          <path key={i} d={`M${26 + i * 1.4} ${y} Q50 ${y + 4} ${74 - i * 1.4} ${y}`} fill="none" stroke="#00000030" strokeWidth={1.4} />
        ))}
        {[36, 46, 56, 64].map((x, i) => (
          <path key={i} d={`M${x} 45 Q${x + (50 - x) * 0.12} 68 ${50 + (x - 50) * 0.82} 89`} fill="none" stroke="#00000018" strokeWidth={1.2} />
        ))}
        <path d="M24 44 L76 44 L75 50 L25 50 Z" fill="#000" opacity={0.1} />
        <path d="M24 44 L76 44 L70 90 Q50 97 30 90 Z" fill="none" stroke="#00000030" strokeWidth={1} />
      </svg>
    );
  }

  return null;
}

// ---------------------------------------------------------------- ribbon

type Tie = { y: number; half: number; bow: number; tail: number };

// where the ribbon ties onto each wrapping style (coordinates of the shared box)
const TIES: Record<string, Tie> = {
  cone: { y: 36, half: 24, bow: 0.88, tail: 21 },
  wrap: { y: 42, half: 26, bow: 1.0, tail: 24 },
  basket: { y: 47.5, half: 22, bow: 0.7, tail: 15 },
  none: { y: 56, half: 10.5, bow: 0.66, tail: 15 },
};

// Half-width of the paper at height y (wrap coords) — the band follows the
// wrapping's silhouette so its ends never hang off the paper edge:
//   cone   left edge (22,30) → (46,96)   half = 28 − (y−30)·24/66
//   wrap   left edge (20,36) → (28,92)   half = 30 − (y−36)·8/56
//   basket left edge (24,44) → (30,90)   half = 26 − (y−44)·6/46
const EDGE: Record<string, (y: number) => number> = {
  cone: (y) => 28 - (y - 30) * (24 / 66),
  wrap: (y) => (y <= 36 ? 30 : 30 - (y - 36) * (8 / 56)),
  basket: (y) => (y <= 44 ? 26 : 26 - (y - 44) * (6 / 46)),
};

export function Ribbon({ style, color, wrapping = 'cone' }: { style: string; color: string; wrapping?: string }): ReactElement | null {
  if (style === 'none') return null;
  const tie = TIES[wrapping] ?? TIES.cone;
  const { y, half, bow, tail } = tie;
  const edge = EDGE[wrapping];
  const hasPaper = !!edge;

  // band half-width at a given height: hugs the paper (inset 0.5) when wrapped,
  // or stays a narrow bundle around the stems for an unwrapped bunch
  const halfAt = (yy: number): number => (edge ? Math.max(5, edge(yy) - 0.5) : half);

  // a ribbon strip wrapped across the wrapping, tapering with the paper, with
  // a slight sag, highlight, shadow and shaded end faces where it folds over
  const Band = ({ h, sag }: { h: number; sag: number }) => {
    const yT = y - h / 2;
    const yB = y + h / 2;
    const hT = halfAt(yT);
    const hB = halfAt(yB);
    const lT = (t: number) => hT + (hB - hT) * t; // half-width at fraction t down the band
    const yl = (t: number) => yT + h * t;
    const strip = (t0: number, t1: number, fill: string, opacity: number, extra = 0) => (
      <path
        d={`M${50 - lT(t0) - extra} ${yl(t0)} Q50 ${yl(t0) + sag} ${50 + lT(t0) + extra} ${yl(t0)} L${50 + lT(t1) + extra} ${yl(t1)} Q50 ${yl(t1) + sag} ${50 - lT(t1) - extra} ${yl(t1)} Z`}
        fill={fill}
        opacity={opacity}
      />
    );
    return (
      <g>
        {/* soft contact shadow under the band on the paper */}
        {hasPaper && strip(1, 1, '#000', 0.06, 0.5)}
        {strip(0, 1, color, 1)}
        {strip(0.04, 0.34, '#fff', 0.28)}
        {strip(0.76, 1, '#000', 0.13)}
        {/* shaded end faces: the ribbon folding around the paper edge */}
        {hasPaper && (
          <>
            <path d={`M${50 - hT} ${yT} L${50 - hT + 1.6} ${yT} L${50 - hB + 1.6} ${yB} L${50 - hB} ${yB} Z`} fill="#000" opacity={0.12} />
            <path d={`M${50 + hT} ${yT} L${50 + hT - 1.6} ${yT} L${50 + hB - 1.6} ${yB} L${50 + hB} ${yB} Z`} fill="#000" opacity={0.12} />
          </>
        )}
      </g>
    );
  };

  // the classic bow: shadow, swallow-tail ends, two loops with fold creases,
  // highlights, glossy spots and a pinched knot — sized by `s`
  const Bow = ({ s, withTails = true, withShadow = true }: { s: number; withTails?: boolean; withShadow?: boolean }) => (
    <g transform={`translate(50 ${y}) scale(${s})`}>
      {withShadow && <ellipse cx={0} cy={3.6} rx={24} ry={4.4} fill="#000" opacity={0.07} />}
      {withTails && (
        <>
          {/* tails: one behind the knot, notched swallow-tail ends */}
          <path d={`M-2.4 2 C-7 9 -10 14 -13.6 ${tail} L-7.2 ${tail - 5} L-3 ${tail - 1} C-1.4 11 -0.4 6 1.2 2 Z`} fill={color} stroke="#0000001f" strokeWidth={0.6} />
          <path d={`M2.4 2 C7 9 10 14 13.6 ${tail} L7.2 ${tail - 5} L3 ${tail - 1} C1.4 11 0.4 6 -1.2 2 Z`} fill={color} stroke="#0000001f" strokeWidth={0.6} />
          {/* folds in the tails */}
          <path d={`M-4.6 6 C-6.6 10 -8.6 14 -11 ${tail - 4}`} fill="none" stroke="#000" strokeOpacity={0.1} strokeWidth={1.1} strokeLinecap="round" />
          <path d={`M4.6 6 C6.6 10 8.6 14 11 ${tail - 4}`} fill="none" stroke="#000" strokeOpacity={0.1} strokeWidth={1.1} strokeLinecap="round" />
          {/* sheen along the tails */}
          <path d={`M-5.6 5.4 C-7.6 9.4 -9.4 13 -11.6 ${tail - 6}`} fill="none" stroke="#fff" strokeOpacity={0.22} strokeWidth={1.3} strokeLinecap="round" />
          <path d={`M5.6 5.4 C7.6 9.4 9.4 13 11.6 ${tail - 6}`} fill="none" stroke="#fff" strokeOpacity={0.22} strokeWidth={1.3} strokeLinecap="round" />
          {/* shadow where the tails leave the knot */}
          <path d="M-5.2 3.6 C-4 4.4 -2 4.6 0 4.2 C2 4.6 4 4.4 5.2 3.6 L4.6 5.4 C3 6 1.6 6 0 5.6 C-1.6 6 -3 6 -4.6 5.4 Z" fill="#000" opacity={0.12} />
        </>
      )}
      {/* loops */}
      <path d="M-1 -1 C-9 -15 -30 -17 -32 -5 C-33 6 -14 8 0 2 Z" fill={color} stroke="#00000026" strokeWidth={0.7} />
      <path d="M1 -1 C9 -15 30 -17 32 -5 C33 6 14 8 0 2 Z" fill={color} stroke="#00000026" strokeWidth={0.7} />
      {/* loop shading (underside of the ribbon fold) */}
      <path d="M-4 -3.6 C-11 -10.6 -21 -11.6 -25 -7 C-21 -3 -11 -1 -4 -0.4 Z" fill="#000" opacity={0.08} />
      <path d="M4 -3.6 C11 -10.6 21 -11.6 25 -7 C21 -3 11 -1 4 -0.4 Z" fill="#000" opacity={0.08} />
      {/* fold creases running out from the knot into each loop */}
      <path d="M-2.4 -0.4 C-10 -4.4 -19 -5.6 -27.4 -3.4" fill="none" stroke="#000" strokeOpacity={0.11} strokeWidth={1.2} strokeLinecap="round" />
      <path d="M2.4 -0.4 C10 -4.4 19 -5.6 27.4 -3.4" fill="none" stroke="#000" strokeOpacity={0.11} strokeWidth={1.2} strokeLinecap="round" />
      {/* top highlights */}
      <path d="M-6 -5 C-13 -11.6 -23 -12.8 -27.4 -8.4" fill="none" stroke="#fff" strokeOpacity={0.34} strokeWidth={2} strokeLinecap="round" />
      <path d="M6 -5 C13 -11.6 23 -12.8 27.4 -8.4" fill="none" stroke="#fff" strokeOpacity={0.34} strokeWidth={2} strokeLinecap="round" />
      <ellipse cx={-17} cy={-3} rx={4.8} ry={2.5} fill="#fff" opacity={0.22} transform="rotate(-14 -17 -3)" />
      <ellipse cx={17} cy={-3} rx={4.8} ry={2.5} fill="#fff" opacity={0.22} transform="rotate(14 17 -3)" />
      {/* knot: pinched, with a centre crease and soft highlight */}
      <rect x={-6.2} y={-5.6} width={12.4} height={10.8} rx={4.2} fill={color} stroke="#00000033" strokeWidth={0.8} />
      <path d="M0 -4.4 L0 4.4" stroke="#000" strokeOpacity={0.12} strokeWidth={1} strokeLinecap="round" />
      <rect x={-4.2} y={-4.4} width={4.2} height={3} rx={1.5} fill="#fff" opacity={0.32} />
    </g>
  );

  if (style === 'bow') {
    return (
      <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style={{ display: 'block' }}>
        <Band h={6.4} sag={2.6} />
        <Bow s={bow} withShadow={hasPaper} />
      </svg>
    );
  }

  if (style === 'ribbon') {
    // broad sash with folds, a small knot bow and short ends
    const hx = halfAt(y);
    const fx = hx * 0.52;
    return (
      <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style={{ display: 'block' }}>
        <Band h={9.4} sag={3.4} />
        <path d={`M${50 - fx} ${y - 3.4} Q${50 - fx - 1.2} ${y + 0.6} ${50 - fx} ${y + 6}`} fill="none" stroke="#000" strokeOpacity={0.11} strokeWidth={1.2} />
        <path d={`M${50 + fx} ${y - 3.8} Q${50 + fx + 1.2} ${y + 0.2} ${50 + fx} ${y + 5.6}`} fill="none" stroke="#000" strokeOpacity={0.11} strokeWidth={1.2} />
        <g transform="translate(0 1.2)">
          <Bow s={bow * 0.62} withShadow={hasPaper} />
        </g>
      </svg>
    );
  }

  if (style === 'twine') {
    // three twisted strands with a small twine bow and loose, curling ends
    const hw = hasPaper ? Math.max(6, edge!(y + 2.5) - 0.8) : half;
    const s1 = `M${50 - hw} ${y - 1.6} Q50 ${y + 2.6} ${50 + hw} ${y - 1.6}`;
    const s2 = `M${50 - hw} ${y + 1.4} Q50 ${y + 5.6} ${50 + hw} ${y + 1.4}`;
    const s3 = `M${50 - hw} ${y + 4.2} Q50 ${y + 8.4} ${50 + hw} ${y + 4.2}`;
    const strands: Array<[string, number, number]> = [[s1, 2.3, 1], [s2, 2.0, 0.84], [s3, 1.6, 0.64]];
    return (
      <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style={{ display: 'block' }}>
        {/* contact shadow on the paper */}
        {hasPaper && <path d={`M${50 - hw + 0.6} ${y + 5.2} Q50 ${y + 9.6} ${50 + hw - 0.6} ${y + 5.2}`} fill="none" stroke="#000" strokeOpacity={0.07} strokeWidth={4.6} strokeLinecap="round" />}
        <g fill="none" stroke={color} strokeLinecap="round">
          {strands.map(([d, w, o], i) => <path key={`a${i}`} d={d} strokeWidth={w} opacity={o} />)}
        </g>
        {/* twist ticks along each strand (dashed darker overlay) */}
        <g fill="none" stroke="#000" strokeOpacity={0.17} strokeLinecap="butt">
          {strands.map(([d, w, o], i) => <path key={`b${i}`} d={d} strokeWidth={w} opacity={o} strokeDasharray="0.9 2.5" />)}
        </g>
        <g fill="none" stroke={color} strokeLinecap="round">
          {/* twine bow: small loops + loose ends that curl */}
          <g transform={`translate(50 ${y}) scale(${bow * 0.62})`}>
            <path d="M0 0 C-7 -11 -25 -12 -26 -2 C-27 6 -11 7 0 2" strokeWidth={2.6} />
            <path d="M0 0 C7 -11 25 -12 26 -2 C27 6 11 7 0 2" strokeWidth={2.6} />
            <path d={`M-1 2 C-4 8 -7 12 -10 ${tail * 0.62} M1 2 C4 8 6 12 8.6 ${tail * 0.5}`} strokeWidth={2.2} />
            <path d={`M-4 8 C-6 11 -7 14 -9.4 ${tail * 0.78} M3.4 7 C5 10 5.4 13 4.4 ${tail * 0.62}`} strokeWidth={1.3} strokeOpacity={0.72} />
          </g>
          <g transform={`translate(50 ${y}) scale(${bow * 0.62})`} stroke="#000" strokeOpacity={0.16} strokeLinecap="butt" strokeDasharray="0.9 2.5">
            <path d="M0 0 C-7 -11 -25 -12 -26 -2 C-27 6 -11 7 0 2" strokeWidth={2.6} />
            <path d="M0 0 C7 -11 25 -12 26 -2 C27 6 11 7 0 2" strokeWidth={2.6} />
          </g>
          <ellipse cx={50} cy={y + 1} rx={4.2} ry={3.6} fill={color} stroke="none" />
          <path d={`M${50 - 3.4} ${y + 1.6} Q50 ${y + 3.2} ${50 + 3.4} ${y + 1.6}`} fill="none" stroke="#000" strokeOpacity={0.15} strokeWidth={0.9} strokeLinecap="round" />
          <ellipse cx={48.8} cy={y} rx={1.5} ry={1.2} fill="#fff" opacity={0.35} stroke="none" />
        </g>
      </svg>
    );
  }

  return null;
}
