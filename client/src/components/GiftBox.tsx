// The illustrated gift box shown before opening.
// Pure SVG + framer-motion; states: idle (gentle bob), wiggle on hover, opening burst.

import { motion } from 'framer-motion';
import type { ReactElement } from 'react';

export function GiftBox({
  opening, boxColor = '#e9c9cd', ribbonColor = '#c9747f', onOpen, reducedMotion = false,
}: {
  opening: boolean;
  boxColor?: string;
  ribbonColor?: string;
  onOpen?: () => void;
  reducedMotion?: boolean;
}): ReactElement {
  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-label="Open your gift"
      onClick={onOpen}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen?.(); } }}
      initial={reducedMotion ? false : { y: 0 }}
      animate={reducedMotion || opening ? {} : { y: [0, -10, 0] }}
      transition={reducedMotion || opening ? {} : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      whileHover={reducedMotion || opening ? {} : { scale: 1.04, rotate: -1.5 }}
      whileTap={reducedMotion || opening ? {} : { scale: 0.97 }}
      style={{ cursor: 'pointer', width: 'min(64vw, 340px)', userSelect: 'none', outline: 'none' }}
    >
      <svg viewBox="0 0 240 220" width="100%" aria-hidden="true" style={{ display: 'block', overflow: 'visible' }}>
        {/* soft ground shadow */}
        <ellipse cx="120" cy="203" rx="86" ry="12" fill="#4a3b3e" opacity="0.14" />

        {/* box body */}
        <g>
          <path d="M42 108 L198 108 L188 196 Q120 210 52 196 Z" fill={boxColor} />
          <path d="M42 108 L198 108 L196 124 Q120 136 44 124 Z" fill="#000" opacity="0.07" />
          <path d="M64 112 L74 198 L60 195 L52 111 Z" fill="#fff" opacity="0.18" />
          {/* vertical ribbon on body */}
          <rect x="108" y="108" width="24" height="94" fill={ribbonColor} opacity="0.95" />
          <rect x="108" y="108" width="8" height="94" fill="#fff" opacity="0.14" />
        </g>

        {/* lid — flies away when opening */}
        <motion.g
          animate={opening && !reducedMotion
            ? { y: -190, rotate: -14, x: 30, opacity: 0 }
            : { y: 0, rotate: 0, x: 0, opacity: 1 }}
          transition={opening ? { duration: 0.9, ease: [0.2, 0.9, 0.3, 1] } : { duration: 0.3 }}
          style={{ originX: '120px', originY: '100px' }}
        >
          <path d="M34 84 L206 84 L198 110 L42 110 Z" fill={boxColor} />
          <path d="M34 84 L206 84 L204 92 L36 92 Z" fill="#fff" opacity="0.25" />
          <path d="M34 84 L206 84 L198 110 L42 110 Z" fill="none" stroke="#00000022" strokeWidth="1.4" />
          {/* lid ribbon cross */}
          <rect x="108" y="84" width="24" height="26" fill={ribbonColor} />
          {/* bow */}
          <path d="M120 84 C104 66 84 68 86 80 C88 92 108 90 120 84 Z" fill={ribbonColor} />
          <path d="M120 84 C136 66 156 68 154 80 C152 92 132 90 120 84 Z" fill={ribbonColor} />
          <path d="M112 74 C104 70 96 72 97 78 C98 83 106 82 112 79 Z" fill="#fff" opacity="0.25" />
          <path d="M128 74 C136 70 144 72 143 78 C142 83 134 82 128 79 Z" fill="#fff" opacity="0.25" />
          <ellipse cx="120" cy="83" rx="8" ry="6.4" fill={ribbonColor} stroke="#00000030" strokeWidth="1" />
          <ellipse cx="117" cy="81" rx="3" ry="2.2" fill="#fff" opacity="0.3" />
        </motion.g>

        {/* opening sparkles */}
        {opening && !reducedMotion && (
          <g>
            {[[-40, -30], [46, -44], [-14, -66], [30, -12], [-56, 6], [60, -20]].map(([dx, dy], i) => (
              <motion.path
                key={i}
                d="M0 -7 L1.8 -1.8 L7 0 L1.8 1.8 L0 7 L-1.8 1.8 L-7 0 L-1.8 -1.8 Z"
                fill={i % 2 === 0 ? '#f2d98c' : '#fff'}
                initial={{ x: 120, y: 96, opacity: 1, scale: 0.3 }}
                animate={{ x: 120 + dx * 2.4, y: 96 + dy * 2.2, opacity: 0, scale: 1.3 }}
                transition={{ duration: 1.1, delay: 0.12 + i * 0.05, ease: 'easeOut' }}
              />
            ))}
          </g>
        )}

        {/* little tag */}
        <g transform="rotate(-8 178 128)">
          <rect x="160" y="118" width="40" height="26" rx="4" fill="#fffdf8" stroke="#00000022" strokeWidth="1" />
          <circle cx="166" cy="124" r="2" fill="none" stroke="#00000033" strokeWidth="1" />
          <path d="M172 127 h22 M172 133 h16 M172 139 h20" stroke="#7a6a68" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
        </g>
      </svg>
    </motion.div>
  );
}
