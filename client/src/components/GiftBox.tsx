// The illustrated gift box shown before opening — pure SVG.
// The outer div keeps framer-motion for the idle bob / hover / tap feel; the SVG
// groups (shadow, body, ribbon, bow, lid, tag) are animated by CSS keyframes in
// gift.css, switched on by the .ff-box-open class (framer-motion does not apply
// transforms to motion.g reliably here). The glow, rays and petal/sparkle burst
// are mounted only while opening and use framer motion on plain ellipses/paths.
//
// Timeline (see GiftExperience for the matching sounds):
//   0.00s  bow lets go · body ribbon lifts · box squashes & springs back
//   0.10s  glow + rays spill above the rim
//   0.16s  lid pops with overshoot, hangs for a beat, then cartwheels off
//   0.17s  petal + sparkle burst with gravity arcs

import { motion } from 'framer-motion';
import type { ReactElement } from 'react';

const PETAL_COLORS = ['#f2d98c', '#f0b48f', '#e8a7b0', '#b9a3d1', '#a8bba2', '#fffdf8'];
const PETALS: Array<{ dx: number; up: number; dn: number; rot: number; c: number; d: number; s: number }> = [
  { dx: -58, up: 34, dn: 48, rot: -150, c: 2, d: 0.02, s: 1.0 },
  { dx: 54, up: 30, dn: 54, rot: 130, c: 0, d: 0.06, s: 0.9 },
  { dx: -22, up: 54, dn: 40, rot: -80, c: 4, d: 0.0, s: 0.85 },
  { dx: 24, up: 58, dn: 34, rot: 95, c: 1, d: 0.03, s: 0.95 },
  { dx: -80, up: 12, dn: 58, rot: -190, c: 3, d: 0.09, s: 0.8 },
  { dx: 82, up: 10, dn: 60, rot: 180, c: 5, d: 0.1, s: 0.82 },
  { dx: -42, up: 62, dn: 26, rot: -120, c: 2, d: 0.07, s: 0.7 },
  { dx: 46, up: 64, dn: 22, rot: 110, c: 4, d: 0.11, s: 0.72 },
  { dx: -6, up: 68, dn: 30, rot: -40, c: 0, d: 0.05, s: 0.66 },
  { dx: 8, up: 72, dn: 24, rot: 50, c: 3, d: 0.12, s: 0.62 },
  { dx: -68, up: 46, dn: 30, rot: -160, c: 5, d: 0.13, s: 0.58 },
  { dx: 66, up: 48, dn: 28, rot: 150, c: 2, d: 0.14, s: 0.56 },
  { dx: -34, up: 26, dn: 62, rot: -100, c: 1, d: 0.15, s: 0.66 },
  { dx: 36, up: 24, dn: 64, rot: 120, c: 4, d: 0.16, s: 0.64 },
];
// teardrop petal, ~11 wide × 18 tall, local origin at its centre
const PETAL_D = 'M0 9 C-3.9 5.6 -5.7 1.2 -4.9 -3.8 C-4.3 -6.9 -2 -8.7 0 -9.3 C2 -8.7 4.3 -6.9 4.9 -3.8 C5.7 1.2 3.9 5.6 0 9 Z';
// twinkle positions around the bow (shown on the tap itself)
const TAP_STARS: Array<[number, number, number]> = [
  [100, 74, 0], [140, 76, 0.05], [120, 60, 0.1], [86, 92, 0.08], [154, 92, 0.12], [120, 84, 0.03],
];
const SPARKS: Array<[number, number]> = [
  [-46, -54], [54, -64], [-12, -86], [32, -32], [-72, -20], [76, -38], [4, -102], [-34, -72],
];
const RAYS = [-38, -19, 0, 19, 38];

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
      className="ff-gift-box"
      onClick={onOpen}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen?.(); } }}
      initial={reducedMotion ? false : { y: 0 }}
      animate={reducedMotion || opening ? {} : { y: [0, -10, 0] }}
      transition={reducedMotion || opening ? {} : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
      whileHover={reducedMotion || opening ? {} : { scale: 1.04, rotate: -1.5 }}
      whileTap={reducedMotion || opening ? {} : { scale: 0.97 }}
      style={{ cursor: 'pointer', width: 'min(64vw, 340px)', userSelect: 'none', outline: 'none' }}
    >
      <svg className={live ? 'ff-box-open' : ''} viewBox="0 0 240 220" width="100%" aria-hidden="true" style={{ display: 'block', overflow: 'visible' }}>
        <defs>
          <radialGradient id="ffBoxGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fff8e1" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#ffe9b8" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#ffe9b8" stopOpacity="0" />
          </radialGradient>
          {/* light beams fade out toward their tips */}
          <linearGradient id="ffRayGrad" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#fff6d8" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#ffe9b8" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#ffe9b8" stopOpacity="0" />
          </linearGradient>
          {/* keeps the glow and rays above the box rim so nothing washes over the front */}
          <clipPath id="ffBoxTopClip">
            <rect x="0" y="0" width="240" height="111" />
          </clipPath>
        </defs>

        {/* soft ground shadow — shrinks as the box springs open */}
        <ellipse className="ff-bx-shadow" cx="120" cy="203" rx="86" ry="12" fill="#4a3b3e" opacity="0.14" />

        {/* box body — squashes then springs back while the lid leaves */}
        <g className="ff-bx-body">
          <path d="M42 108 L198 108 L188 196 Q120 210 52 196 Z" fill={boxColor} />
          <path d="M42 108 L198 108 L196 124 Q120 136 44 124 Z" fill="#000" opacity="0.07" />
          <path d="M64 112 L74 198 L60 195 L52 111 Z" fill="#fff" opacity="0.18" />
          <path d="M174 112 L168 195 L182 198 L188 111 Z" fill="#000" opacity="0.05" />
          {/* vertical ribbon on the body — lifts away as the bow is untied */}
          <g className="ff-bx-ribbon">
            <rect x="108" y="108" width="24" height="94" fill={ribbonColor} opacity="0.95" />
            <rect x="108" y="108" width="8" height="94" fill="#fff" opacity="0.14" />
          </g>
        </g>

        {/* once the lid leaves: the dark open mouth, then glow + rays spilling above the rim */}
        {live && (
          <>
            <ellipse cx="120" cy="109" rx="77" ry="8.5" fill="#000" opacity="0.1" style={{ pointerEvents: 'none' }} />
            <ellipse cx="120" cy="109" rx="70" ry="6.5" fill="#3a2b2e" opacity="0.1" style={{ pointerEvents: 'none' }} />
            <g clipPath="url(#ffBoxTopClip)" style={{ pointerEvents: 'none' }}>
              <ellipse className="ff-bx-glow" cx="120" cy="107" rx="90" ry="24" fill="url(#ffBoxGlow)" />
              <ellipse className="ff-bx-glow" cx="120" cy="107" rx="62" ry="5.5" fill="#fff3cc" style={{ animationDelay: '0.14s' }} />
              {RAYS.map((deg, i) => (
                <g key={deg} transform={`rotate(${deg} 120 106)`}>
                  <path
                    className="ff-bx-ray"
                    d="M120 106 L120 2"
                    fill="none"
                    stroke="url(#ffRayGrad)"
                    strokeWidth={4}
                    strokeLinecap="round"
                    style={{ animationDelay: `${0.18 + i * 0.035}s` }}
                  />
                </g>
              ))}
            </g>
          </>
        )}

        {/* lid — pops up with overshoot, hangs for a beat, then cartwheels off */}
        <g className="ff-bx-lid">
          <path d="M34 84 L206 84 L198 110 L42 110 Z" fill={boxColor} />
          <path d="M34 84 L206 84 L204 92 L36 92 Z" fill="#fff" opacity="0.25" />
          <path d="M34 84 L206 84 L198 110 L42 110 Z" fill="none" stroke="#00000022" strokeWidth="1.4" />
          {/* lid ribbon cross */}
          <rect x="108" y="84" width="24" height="26" fill={ribbonColor} />
          {/* bow — loops release first */}
          <g className="ff-bx-bow">
            <path d="M120 84 C104 66 84 68 86 80 C88 92 108 90 120 84 Z" fill={ribbonColor} />
            <path d="M120 84 C136 66 156 68 154 80 C152 92 132 90 120 84 Z" fill={ribbonColor} />
            <path d="M112 74 C104 70 96 72 97 78 C98 83 106 82 112 79 Z" fill="#fff" opacity="0.25" />
            <path d="M128 74 C136 70 144 72 143 78 C142 83 134 82 128 79 Z" fill="#fff" opacity="0.25" />
            <ellipse cx="120" cy="83" rx="8" ry="6.4" fill={ribbonColor} stroke="#00000030" strokeWidth="1" />
            <ellipse cx="117" cy="81" rx="3" ry="2.2" fill="#fff" opacity="0.3" />
          </g>
        </g>

        {/* tap sparkle — ring pulse + twinkles at the bow the instant it is touched */}
        {live && (
          <g style={{ pointerEvents: 'none' }}>
            <ellipse className="ff-bx-tap-ring" cx="120" cy="92" rx="68" ry="21" fill="none" stroke="#f4c95e" strokeWidth={3} />
            {TAP_STARS.map(([x, y, d], i) => (
              <g key={i} transform={`translate(${x} ${y})`}>
                <path
                  className="ff-bx-tap-star"
                  d="M0 -7.6 L1.9 -1.9 L7.6 0 L1.9 1.9 L0 7.6 L-1.9 1.9 L-7.6 0 L-1.9 -1.9 Z"
                  fill={i % 3 === 0 ? '#fffdf8' : '#f6cf62'}
                  stroke={i % 3 === 0 ? '#f4c95e' : '#fffdf8'}
                  strokeWidth={0.7}
                  style={{ animationDelay: `${d}s` }}
                />
              </g>
            ))}
          </g>
        )}

        {/* little gift tag swinging on the box */}
        <g transform="rotate(-8 178 128)">
          <g className="ff-bx-tag">
            <rect x="160" y="118" width="40" height="26" rx="4" fill="#fffdf8" stroke="#00000022" strokeWidth="1" />
            <circle cx="166" cy="124" r="2" fill="none" stroke="#00000033" strokeWidth="1" />
            <path d="M172 127 h22 M172 133 h16 M172 139 h20" stroke="#7a6a68" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
          </g>
        </g>

        {/* petal + sparkle burst (framer on plain ellipses/paths works fine) */}
        {live && (
          <g style={{ pointerEvents: 'none' }}>
            {PETALS.map((p, i) => (
              <motion.path
                key={`p${i}`}
                d={PETAL_D}
                fill={PETAL_COLORS[p.c]}
                stroke="#fffdf8"
                strokeOpacity={0.4}
                strokeWidth={0.55}
                initial={{ x: 120, y: 106, opacity: 0, rotate: 0, scale: 0.34 * p.s }}
                animate={{
                  x: [120, 120 + p.dx * 0.78, 120 + p.dx * 1.1, 120 + p.dx * 1.12],
                  y: [106, 106 - p.up * 1.08, 106 + p.dn * 0.78, 106 + p.dn * 1.05],
                  opacity: [0, 1, 1, 0],
                  // flutter: fast first turn, slow settle
                  rotate: [0, p.rot * 0.42, p.rot * 0.82, p.rot * 1.12],
                  scale: [0.34 * p.s, 1.15 * p.s, 1.08 * p.s, 0.9 * p.s],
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
