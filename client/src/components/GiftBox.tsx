// The illustrated gift box shown before opening — pure SVG + framer-motion.
// Choreography on tap (when `opening` flips true; see GiftExperience for audio):
//   0.00s  anticipation: ribbon unpins (fades/lifts), box squashes & trembles
//   0.16s  lid pops with overshoot, hangs for a beat, then cartwheels off
//   0.10s  warm glow + light rays spill out of the opening
//   0.17s  petal + sparkle burst with gravity arcs
// Idle: gentle bob; hover: small tilt + scale; tap: press.

import { motion } from 'framer-motion';
import type { ReactElement } from 'react';

const PETAL_COLORS = ['#f2d98c', '#f0b48f', '#e8a7b0', '#b9a3d1', '#a8bba2', '#fffdf8'];
const PETALS: Array<{ dx: number; up: number; dn: number; rot: number; c: number; d: number; s: number }> = [
  { dx: -58, up: 34, dn: 48, rot: -140, c: 2, d: 0.02, s: 1.0 },
  { dx: 54, up: 30, dn: 54, rot: 120, c: 0, d: 0.06, s: 0.9 },
  { dx: -22, up: 54, dn: 40, rot: -70, c: 4, d: 0.0, s: 0.85 },
  { dx: 24, up: 58, dn: 34, rot: 80, c: 1, d: 0.03, s: 0.95 },
  { dx: -80, up: 12, dn: 58, rot: -170, c: 3, d: 0.09, s: 0.8 },
  { dx: 82, up: 10, dn: 60, rot: 160, c: 5, d: 0.1, s: 0.82 },
  { dx: -42, up: 62, dn: 26, rot: -110, c: 2, d: 0.07, s: 0.7 },
  { dx: 46, up: 64, dn: 22, rot: 100, c: 4, d: 0.11, s: 0.72 },
  { dx: -6, up: 68, dn: 30, rot: -30, c: 0, d: 0.05, s: 0.66 },
  { dx: 8, up: 72, dn: 24, rot: 44, c: 3, d: 0.12, s: 0.62 },
  { dx: -68, up: 46, dn: 30, rot: -150, c: 5, d: 0.13, s: 0.58 },
  { dx: 66, up: 48, dn: 28, rot: 140, c: 2, d: 0.14, s: 0.56 },
];
const SPARKS: Array<[number, number]> = [
  [-46, -54], [54, -64], [-12, -86], [32, -32], [-72, -20], [76, -38], [4, -102], [-34, -72],
];

export function GiftBox({
  opening, boxColor = '#e9c9cd', ribbonColor = '#c9747f', onOpen, reducedMotion = false,
}: {
  opening: boolean;
  boxColor?: string;
  ribbonColor?: string;
  onOpen?: () => void;
  reducedMotion?: boolean;
}): ReactElement {
  const live = opening && !reducedMotion;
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
        <defs>
          <radialGradient id="ffBoxGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff8e1" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#ffe9b8" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#ffe9b8" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* soft ground shadow — shrinks as the box springs open */}
        <motion.ellipse
          cx="120" cy="203" rx="86" ry="12" fill="#4a3b3e"
          animate={live ? { rx: [86, 80, 58], opacity: [0.14, 0.12, 0] } : { rx: 86, opacity: 0.14 }}
          transition={live ? { duration: 1.0, times: [0, 0.4, 1] } : { duration: 0.3 }}
        />

        {/* box body — squashes then springs back while the lid leaves */}
        <motion.g
          animate={live
            ? { scaleY: [1, 0.95, 1.045, 1], scaleX: [1, 1.035, 0.985, 1], y: [0, 3, -2, 0] }
            : { scaleY: 1, scaleX: 1, y: 0 }}
          transition={live ? { duration: 0.9, times: [0, 0.2, 0.5, 1], ease: 'easeInOut' } : { duration: 0.3 }}
          style={{ originX: '120px', originY: '200px' }}
        >
          <path d="M42 108 L198 108 L188 196 Q120 210 52 196 Z" fill={boxColor} />
          <path d="M42 108 L198 108 L196 124 Q120 136 44 124 Z" fill="#000" opacity="0.07" />
          <path d="M64 112 L74 198 L60 195 L52 111 Z" fill="#fff" opacity="0.18" />
          <path d="M174 112 L168 195 L182 198 L188 111 Z" fill="#000" opacity="0.05" />
          {/* vertical ribbon on the body — lifts away as the bow is untied */}
          <motion.g
            animate={live ? { opacity: 0, y: 14, scaleY: 0.96 } : { opacity: 1, y: 0, scaleY: 1 }}
            transition={live ? { duration: 0.4, delay: 0.04, ease: 'easeIn' } : { duration: 0.2 }}
            style={{ originX: '120px', originY: '108px' }}
          >
            <rect x="108" y="108" width="24" height="94" fill={ribbonColor} opacity="0.95" />
            <rect x="108" y="108" width="8" height="94" fill="#fff" opacity="0.14" />
          </motion.g>
        </motion.g>

        {/* glow + rays spilling out of the opened box */}
        {live && (
          <g>
            <motion.ellipse
              cx="120" cy="106" rx="98" ry="30" fill="url(#ffBoxGlow)"
              initial={{ opacity: 0, scaleY: 0.4 }}
              animate={{ opacity: [0, 1, 0.75, 0], scaleY: [0.4, 1.1, 1.25, 1.4] }}
              transition={{ duration: 1.05, times: [0, 0.18, 0.6, 1], delay: 0.1, ease: 'easeOut' }}
              style={{ originX: '120px', originY: '106px' }}
            />
            {[-36, -18, 0, 18, 36].map((deg, i) => (
              <motion.path
                key={deg}
                d="M120 104 L120 18"
                fill="none"
                stroke="#fff3cf"
                strokeWidth={3.2}
                strokeLinecap="round"
                initial={{ opacity: 0, scaleY: 0 }}
                animate={{ opacity: [0, 0.85, 0], scaleY: [0, 1, 0.35] }}
                transition={{ duration: 0.8, times: [0, 0.35, 1], delay: 0.16 + i * 0.03, ease: 'easeOut' }}
                style={{ originX: '120px', originY: '104px', rotate: deg }}
              />
            ))}
          </g>
        )}

        {/* lid — pops up with overshoot, hangs for a beat, then cartwheels off */}
        <motion.g
          animate={live
            ? { y: [0, -30, -74, -232], x: [0, -2, 5, 30], rotate: [0, -4, 9, -24], opacity: [1, 1, 1, 0] }
            : { y: 0, x: 0, rotate: 0, opacity: 1 }}
          transition={live ? { duration: 1.15, times: [0, 0.16, 0.46, 1], ease: 'easeOut' } : { duration: 0.3 }}
          style={{ originX: '120px', originY: '100px' }}
        >
          <path d="M34 84 L206 84 L198 110 L42 110 Z" fill={boxColor} />
          <path d="M34 84 L206 84 L204 92 L36 92 Z" fill="#fff" opacity="0.25" />
          <path d="M34 84 L206 84 L198 110 L42 110 Z" fill="none" stroke="#00000022" strokeWidth="1.4" />
          {/* lid ribbon cross */}
          <rect x="108" y="84" width="24" height="26" fill={ribbonColor} />
          {/* bow — loops release first */}
          <motion.g
            animate={live ? { scale: 0.15, rotate: 22, opacity: 0 } : { scale: 1, rotate: 0, opacity: 1 }}
            transition={live ? { duration: 0.3, ease: 'easeIn' } : { duration: 0.2 }}
            style={{ originX: '120px', originY: '84px' }}
          >
            <path d="M120 84 C104 66 84 68 86 80 C88 92 108 90 120 84 Z" fill={ribbonColor} />
            <path d="M120 84 C136 66 156 68 154 80 C152 92 132 90 120 84 Z" fill={ribbonColor} />
            <path d="M112 74 C104 70 96 72 97 78 C98 83 106 82 112 79 Z" fill="#fff" opacity="0.25" />
            <path d="M128 74 C136 70 144 72 143 78 C142 83 134 82 128 79 Z" fill="#fff" opacity="0.25" />
            <ellipse cx="120" cy="83" rx="8" ry="6.4" fill={ribbonColor} stroke="#00000030" strokeWidth="1" />
            <ellipse cx="117" cy="81" rx="3" ry="2.2" fill="#fff" opacity="0.3" />
          </motion.g>
        </motion.g>

        {/* little gift tag swinging on the box */}
        <g transform="rotate(-8 178 128)">
          <motion.g
            animate={live ? { rotate: [0, 16, -11, 5, 0] } : { rotate: 0 }}
            transition={live ? { duration: 1.0, times: [0, 0.25, 0.5, 0.75, 1], ease: 'easeOut' } : { duration: 0.2 }}
            style={{ originX: '166px', originY: '120px' }}
          >
            <rect x="160" y="118" width="40" height="26" rx="4" fill="#fffdf8" stroke="#00000022" strokeWidth="1" />
            <circle cx="166" cy="124" r="2" fill="none" stroke="#00000033" strokeWidth="1" />
            <path d="M172 127 h22 M172 133 h16 M172 139 h20" stroke="#7a6a68" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
          </motion.g>
        </g>

        {/* petal + sparkle burst */}
        {live && (
          <g>
            {PETALS.map((p, i) => (
              <motion.ellipse
                key={`p${i}`}
                rx={5.5 * p.s}
                ry={8.8 * p.s}
                fill={PETAL_COLORS[p.c]}
                initial={{ x: 120, y: 106, opacity: 0, rotate: 0, scale: 0.35 }}
                animate={{
                  x: [120, 120 + p.dx * 0.72, 120 + p.dx, 120 + p.dx * 1.02],
                  y: [106, 106 - p.up, 106 + p.dn * 0.72, 106 + p.dn],
                  opacity: [0, 1, 1, 0],
                  rotate: [0, p.rot * 0.5, p.rot * 0.85, p.rot],
                  scale: [0.35, 1, 0.95, 0.8],
                }}
                transition={{ duration: 1.35, delay: 0.17 + p.d, times: [0, 0.36, 0.72, 1], ease: 'easeOut' }}
              />
            ))}
            {SPARKS.map(([dx, dy], i) => (
              <motion.path
                key={`s${i}`}
                d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2 Z"
                fill={i % 2 === 0 ? '#f2d98c' : '#fffdf8'}
                initial={{ x: 120, y: 100, opacity: 0, scale: 0.2, rotate: 0 }}
                animate={{ x: 120 + dx, y: 100 + dy - 8, opacity: [0, 1, 0], scale: [0.2, 1.25, 0.6], rotate: 40 }}
                transition={{ duration: 1.05, times: [0, 0.3, 1], delay: 0.2 + i * 0.05, ease: 'easeOut' }}
              />
            ))}
          </g>
        )}
      </svg>
    </motion.div>
  );
}
