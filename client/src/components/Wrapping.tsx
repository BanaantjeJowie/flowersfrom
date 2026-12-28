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
  cone: { y: 36, half: 24, bow: 0.9, tail: 21 },
  wrap: { y: 42, half: 26, bow: 1.0, tail: 24 },
  basket: { y: 47.5, half: 22, bow: 0.76, tail: 17 },
  none: { y: 72, half: 10.5, bow: 0.64, tail: 14 },
};

export function Ribbon({ style, color, wrapping = 'cone' }: { style: string; color: string; wrapping?: string }): ReactElement | null {
  if (style === 'none') return null;
  const tie = TIES[wrapping] ?? TIES.cone;
  const { y, half, bow, tail } = tie;

  // a ribbon strip wrapped across the wrapping, with a slight sag, highlight & shadow
  const Band = ({ h, sag }: { h: number; sag: number }) => (
    <g>
      <path
        d={`M${50 - half} ${y - h / 2} Q50 ${y - h / 2 + sag} ${50 + half} ${y - h / 2} L${50 + half} ${y + h / 2} Q50 ${y + h / 2 + sag} ${50 - half} ${y + h / 2} Z`}
        fill={color}
      />
      <path
        d={`M${50 - half} ${y - h / 2 + 0.5} Q50 ${y - h / 2 + sag + 0.5} ${50 + half} ${y - h / 2 + 0.5} L${50 + half} ${y - h / 2 + h * 0.34} Q50 ${y - h / 2 + sag + h * 0.34} ${50 - half} ${y - h / 2 + h * 0.34} Z`}
        fill="#fff"
        opacity={0.26}
      />
      <path
        d={`M${50 - half} ${y + h / 2 - h * 0.26} Q50 ${y + h / 2 + sag - h * 0.26} ${50 + half} ${y + h / 2 - h * 0.26} L${50 + half} ${y + h / 2} Q50 ${y + h / 2 + sag} ${50 - half} ${y + h / 2} Z`}
        fill="#000"
        opacity={0.12}
      />
    </g>
  );

  // the classic bow: two loops, knot, swallow-tail ends — sized by `s`
  const Bow = ({ s, withTails = true }: { s: number; withTails?: boolean }) => (
    <g transform={`translate(50 ${y}) scale(${s})`}>
      {withTails && (
        <>
          <path d={`M-2.4 2 C-7 9 -10 14 -13.6 ${tail} L-7.2 ${tail - 5} L-3 ${tail - 1} C-1.4 11 -0.4 6 1.2 2 Z`} fill={color} opacity={0.96} />
          <path d={`M2.4 2 C7 9 10 14 13.6 ${tail} L7.2 ${tail - 5} L3 ${tail - 1} C1.4 11 0.4 6 -1.2 2 Z`} fill={color} opacity={0.96} />
          <path d={`M-4 6 C-6 10 -8 14 -10.4 ${tail - 5}`} fill="none" stroke="#fff" strokeOpacity={0.2} strokeWidth={1.6} strokeLinecap="round" />
          <path d={`M4 6 C6 10 8 14 10.4 ${tail - 5}`} fill="none" stroke="#fff" strokeOpacity={0.2} strokeWidth={1.6} strokeLinecap="round" />
        </>
      )}
      {/* loops */}
      <path d="M-1 -1 C-9 -15 -30 -17 -32 -5 C-33 6 -14 8 0 2 Z" fill={color} />
      <path d="M1 -1 C9 -15 30 -17 32 -5 C33 6 14 8 0 2 Z" fill={color} />
      {/* loop shading + highlights */}
      <path d="M-4 -3.6 C-11 -10.6 -21 -11.6 -25 -7 C-21 -3 -11 -1 -4 -0.4 Z" fill="#000" opacity={0.07} />
      <path d="M4 -3.6 C11 -10.6 21 -11.6 25 -7 C21 -3 11 -1 4 -0.4 Z" fill="#000" opacity={0.07} />
      <path d="M-6 -5 C-13 -11.6 -23 -12.8 -27.4 -8.4" fill="none" stroke="#fff" strokeOpacity={0.32} strokeWidth={2} strokeLinecap="round" />
      <path d="M6 -5 C13 -11.6 23 -12.8 27.4 -8.4" fill="none" stroke="#fff" strokeOpacity={0.32} strokeWidth={2} strokeLinecap="round" />
      <ellipse cx={-17} cy={-3} rx={4.8} ry={2.5} fill="#fff" opacity={0.22} transform="rotate(-14 -17 -3)" />
      <ellipse cx={17} cy={-3} rx={4.8} ry={2.5} fill="#fff" opacity={0.22} transform="rotate(14 17 -3)" />
      {/* knot */}
      <rect x={-6} y={-5.4} width={12} height={10.4} rx={4} fill={color} stroke="#00000026" strokeWidth={0.8} />
      <rect x={-4} y={-4.2} width={4.4} height={3} rx={1.6} fill="#fff" opacity={0.3} />
    </g>
  );

  if (style === 'bow') {
    return (
      <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style={{ display: 'block' }}>
        <Band h={6.4} sag={2.6} />
        <Bow s={bow} />
      </svg>
    );
  }

  if (style === 'ribbon') {
    // broad sash with folds, a small knot and short ends
    const fx = half * 0.52;
    return (
      <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style={{ display: 'block' }}>
        <Band h={9.4} sag={3.4} />
        <path d={`M${50 - fx} ${y - 3.4} Q${50 - fx - 1.2} ${y + 0.6} ${50 - fx} ${y + 6}`} fill="none" stroke="#000" strokeOpacity={0.1} strokeWidth={1.2} />
        <path d={`M${50 + fx} ${y - 3.8} Q${50 + fx + 1.2} ${y + 0.2} ${50 + fx} ${y + 5.6}`} fill="none" stroke="#000" strokeOpacity={0.1} strokeWidth={1.2} />
        <g transform="translate(0 1.2)">
          <Bow s={bow * 0.62} />
        </g>
      </svg>
    );
  }

  if (style === 'twine') {
    // three strands of twine with a small twine bow and loose ends
    return (
      <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style={{ display: 'block' }}>
        <g fill="none" stroke={color} strokeLinecap="round">
          <path d={`M${50 - half} ${y - 1.6} Q50 ${y + 2.6} ${50 + half} ${y - 1.6}`} strokeWidth={2.3} />
          <path d={`M${50 - half} ${y + 1.4} Q50 ${y + 5.6} ${50 + half} ${y + 1.4}`} strokeWidth={2} opacity={0.82} />
          <path d={`M${50 - half} ${y + 4.2} Q50 ${y + 8.4} ${50 + half} ${y + 4.2}`} strokeWidth={1.6} opacity={0.62} />
          {/* twine bow */}
          <g transform={`translate(50 ${y}) scale(${bow * 0.62})`}>
            <path d="M0 0 C-7 -11 -25 -12 -26 -2 C-27 6 -11 7 0 2" strokeWidth={2.6} />
            <path d="M0 0 C7 -11 25 -12 26 -2 C27 6 11 7 0 2" strokeWidth={2.6} />
            <path d={`M-1 2 C-4 8 -6 13 -9 ${tail * 0.8} M1 2 C4 8 6 13 9 ${tail * 0.8}`} strokeWidth={2.2} />
          </g>
          <ellipse cx={50} cy={y + 1} rx={4} ry={3.4} fill={color} stroke="none" />
          <ellipse cx={48.8} cy={y} rx={1.5} ry={1.2} fill="#fff" opacity={0.35} stroke="none" />
        </g>
      </svg>
    );
  }

  return null;
}
