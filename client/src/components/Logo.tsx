// Flowersfrom logo: a small hand-drawn blossom mark + wordmark.

import type { ReactElement } from 'react';

export function LogoMark({ size = 34 }: { size?: number }): ReactElement {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true" style={{ display: 'block' }}>
      {/* stem + leaf */}
      <path d="M24 44 C23 36 24 30 24 26" fill="none" stroke="#87977a" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M24 34 C19 33 16 29 16 25 C21 25 24 29 24 34 Z" fill="#a8bba2" />
      {/* blossom */}
      {Array.from({ length: 5 }, (_, i) => (
        <ellipse
          key={i}
          cx="24"
          cy="14.5"
          rx="5.4"
          ry="8.2"
          fill={i % 2 === 0 ? '#e8a7b0' : '#f0c1c8'}
          transform={`rotate(${i * 72} 24 22)`}
        />
      ))}
      <circle cx="24" cy="22" r="4.4" fill="#f2d98c" />
      <circle cx="24" cy="22" r="1.7" fill="#e0a83e" />
    </svg>
  );
}

export function Wordmark({ compact = false }: { compact?: boolean }): ReactElement {
  return (
    <span
      className="ff-font-display"
      style={{
        fontSize: compact ? 20 : 26,
        fontWeight: 600,
        letterSpacing: '0.01em',
        color: 'var(--ink)',
        lineHeight: 1,
      }}
    >
      Flowers<span style={{ color: 'var(--pink-deep)', fontStyle: 'italic' }}>from</span>
    </span>
  );
}

export function Logo({ size = 34, compact = false, tagline = false }: { size?: number; compact?: boolean; tagline?: boolean }): ReactElement {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <LogoMark size={size} />
      <span style={{ display: 'inline-flex', flexDirection: 'column', gap: 2 }}>
        <Wordmark compact={compact} />
        {tagline && (
          <span className="ff-font-hand" style={{ fontSize: 15, color: 'var(--ink-soft)', lineHeight: 1 }}>
            a little bouquet, a lot of love
          </span>
        )}
      </span>
    </span>
  );
}
