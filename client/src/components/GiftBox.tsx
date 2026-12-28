// The illustrated gift box shown before opening — pure SVG.
// The outer div keeps framer-motion for the idle bob / hover / tap feel; the SVG
// groups (shadow, body, ribbon, bow, lid, tag) are animated by CSS keyframes in
// gift.css, switched on by the .ff-box-open class (framer-motion does not apply
// transforms to motion.g reliably here). The glow, rays and sparkle fountain
// are mounted only while opening and use framer motion on plain ellipses/paths.
//
// Timeline (see GiftExperience for the matching sounds):
//   0.00s  bow lets go · body ribbon lifts · box squashes & springs back
//   0.10s  glow + rays spill above the rim
//   0.16s  lid pops with overshoot, hangs for a beat, then cartwheels off
//   0.18s  sparkle fountain (stars, dots, crosses) twinkles out and drifts down

import { motion } from 'framer-motion';
import type { ReactElement } from 'react';

// sparkle palette: warm gold, candle white, blush, lilac mist, peach
const SPARK_COLORS = ['#f6cf62', '#fffdf8', '#f7c9d3', '#e6d6f2', '#f8c9a4', '#f2d98c'];

type Spark = { kind: 'star' | 'cross' | 'dot'; dx: number; up: number; dn: number; s: number; r: number; d: number; dur: number; c: number };

// a fountain of 30 twinkles — 4-point stars (some hero-sized), plus sparkle
// dots and little crosses — fanned out over the opening (deterministic layout)
const SPARKS: Spark[] = (() => {
  const list: Spark[] = [];
  for (let i = 0; i < 30; i++) {
    const f = (i * 0.6180339887) % 1;
    const side = i % 2 === 0 ? -1 : 1;
    const hero = i < 5;
    const kind: Spark['kind'] = i % 8 === 3 ? 'cross' : i % 4 === 1 ? 'dot' : 'star';
    const s = kind === 'dot'
      ? 2.3 + (i % 3) * 0.8
      : kind === 'cross'
        ? 4.2 + (i % 3) * 1.4
        : (hero ? 8 + (i % 3) * 1.6 : 3.2 + (i % 5) * 1.35);
    list.push({
      kind,
      dx: side * (hero ? 22 + f * 40 : 9 + f * 78),
      up: hero ? 46 + (i % 3) * 9 : 22 + ((i * 7) % 12) * 4.6,
      dn: 8 + ((i * 5) % 6) * 6,
      s,
      r: (i % 2 === 0 ? 1 : -1) * (30 + ((i * 37) % 90)),
      d: (i % 10) * 0.022,
      dur: hero ? 1.35 : 0.95 + (i % 4) * 0.12,
      c: hero ? (i % 2 === 0 ? 0 : 1) : i % SPARK_COLORS.length,
    });
  }
  return list;
})();

// four-point twinkle of half-size s around the local origin
function star4(s: number): string {
  const k = s * 0.22;
  return `M0 ${-s} L${k} ${-k} L${s} 0 L${k} ${k} L0 ${s} L${-k} ${k} L${-s} 0 L${-k} ${-k} Z`;
}
// thin "+" sparkle of half-size s
function cross4(s: number): string {
  const a = s * 0.85;
  return `M0 ${-a} L0 ${a} M${-a} 0 L${a} 0`;
}
// twinkle positions around the bow (shown on the tap itself)
const TAP_STARS: Array<[number, number, number]> = [
  [100, 74, 0], [140, 76, 0.05], [120, 60, 0.1], [86, 92, 0.08], [154, 92, 0.12], [120, 84, 0.03],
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

        {/* sparkle fountain out of the opening: twinkling stars, dots and crosses */}
        {live && (
          <g style={{ pointerEvents: 'none' }}>
            {SPARKS.map((p, i) => {
              const anim = {
                initial: { x: 120, y: 106, opacity: 0, rotate: 0, scale: 0.2 },
                animate: {
                  x: [120, 120 + p.dx * 0.5, 120 + p.dx * 0.86, 120 + p.dx * 0.97, 120 + p.dx, 120 + p.dx * 1.03],
                  y: [106, 106 - p.up * 0.6, 106 - p.up * 0.95, 106 - p.up, 106 - p.up + p.dn * 0.45, 106 - p.up + p.dn],
                  opacity: [0, 1, 0.4, 1, 0.65, 0],
                  scale: [0.2, 0.82, 1.14, 0.86, 1, 0.45],
                  rotate: [0, p.r * 0.25, p.r * 0.5, p.r * 0.7, p.r * 0.85, p.r],
                },
                transition: { duration: p.dur, delay: 0.18 + p.d, times: [0, 0.2, 0.4, 0.6, 0.8, 1], ease: 'easeOut' as const },
              };
              if (p.kind === 'dot') {
                return <motion.circle key={`k${i}`} r={p.s} fill={SPARK_COLORS[p.c]} {...anim} />;
              }
              if (p.kind === 'cross') {
                return <motion.path key={`k${i}`} d={cross4(p.s)} fill="none" stroke={SPARK_COLORS[p.c]} strokeWidth={1.35} strokeLinecap="round" {...anim} />;
              }
              return (
                <motion.path
                  key={`k${i}`}
                  d={star4(p.s)}
                  fill={SPARK_COLORS[p.c]}
                  stroke="#fffdf8"
                  strokeOpacity={p.c === 1 ? 0 : 0.45}
                  strokeWidth={0.5}
                  {...anim}
                />
              );
            })}
          </g>
        )}
      </svg>
    </motion.div>
  );
}
