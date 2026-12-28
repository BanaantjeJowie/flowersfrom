// Wrapping & ribbon illustrations for the bouquet canvas.
// Rendered as absolutely-positioned SVG layers under/over the flowers.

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

export function Ribbon({ style, color }: { style: string; color: string }): ReactElement | null {
  if (style === 'none') return null;

  if (style === 'bow') {
    return (
      <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style={{ display: 'block' }}>
        {/* loops */}
        <path d="M50 40 C38 28 22 30 24 40 C26 50 42 48 50 42 Z" fill={color} />
        <path d="M50 40 C62 28 78 30 76 40 C74 50 58 48 50 42 Z" fill={color} />
        <path d="M46 34 C40 30 32 32 32 38 C32 43 40 43 46 40 Z" fill="#fff" opacity={0.22} />
        <path d="M54 34 C60 30 68 32 68 38 C68 43 60 43 54 40 Z" fill="#fff" opacity={0.22} />
        {/* tails */}
        <path d="M48 44 C44 54 40 62 34 68 L40 70 C45 62 48 54 50 46 Z" fill={color} opacity={0.92} />
        <path d="M52 44 C56 54 60 62 66 68 L60 70 C55 62 52 54 50 46 Z" fill={color} opacity={0.92} />
        {/* knot */}
        <ellipse cx={50} cy={42} rx={5.5} ry={4.6} fill={color} stroke="#00000025" strokeWidth={0.7} />
        <ellipse cx={48.5} cy={40.6} rx={2} ry={1.6} fill="#fff" opacity={0.3} />
      </svg>
    );
  }

  if (style === 'ribbon') {
    // simple sash band with a small knot
    return (
      <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style={{ display: 'block' }}>
        <path d="M26 44 Q50 52 74 44 L74 52 Q50 60 26 52 Z" fill={color} />
        <path d="M26 44 Q50 52 74 44 L74 47 Q50 55 26 47 Z" fill="#fff" opacity={0.2} />
        <ellipse cx={50} cy={50} rx={4.6} ry={4} fill={color} stroke="#00000030" strokeWidth={0.7} />
        <path d="M47 53 C45 60 43 65 40 69 M53 53 C55 60 57 65 60 69" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" />
      </svg>
    );
  }

  if (style === 'twine') {
    return (
      <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style={{ display: 'block' }}>
        <path d="M28 47 Q50 55 72 47" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" />
        <path d="M28 50 Q50 58 72 50" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" opacity={0.75} />
        {/* little bow */}
        <path d="M50 51 C44 45 38 46 39 50 C40 54 46 53 50 51 Z" fill="none" stroke={color} strokeWidth={1.8} />
        <path d="M50 51 C56 45 62 46 61 50 C60 54 54 53 50 51 Z" fill="none" stroke={color} strokeWidth={1.8} />
        <path d="M48 53 C46 59 44 63 41 67 M52 53 C54 59 56 63 59 67" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" />
      </svg>
    );
  }

  return null;
}
