// BouquetCanvas — renders a full bouquet composition:
// background → wrapping → flowers (z-sorted) → ribbon → decorations.
// Optionally interactive (drag/select) for the Studio, or animated (reveal) for gifts.

import { useRef, useCallback, type ReactElement } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { BackgroundDef, FlowerColors, VibeDef } from '../lib/types';
import { FlowerSprite, spriteBase } from '../flowers';
import { BackgroundLayer } from './BackgroundLayer';
import { Wrapping, Ribbon } from './Wrapping';
import { Stems } from './Stems';
import { Decorations } from './Decorations';

export interface RenderFlower {
  id?: number;
  kind: 'flower' | 'leaf' | 'filler';
  flower: string;
  variant: string;
  colors: FlowerColors;
  x: number; // 0-100 (% of width)
  y: number; // 0-100 (% of height)
  scale: number;
  rotation: number;
  zIndex: number;
  stem?: boolean;
}

export interface BouquetCanvasProps {
  flowers: RenderFlower[];
  background: BackgroundDef['config'];
  wrapping: { style: string; color: string };
  ribbon: { style: string; color: string };
  vibe?: VibeDef;
  /** Studio interactivity */
  interactive?: boolean;
  selectedId?: number | null;
  onSelect?: (id: number | null) => void;
  onMove?: (id: number, x: number, y: number) => void;
  /** Gift reveal: staggered bloom-in animation */
  reveal?: boolean;
  revealDelay?: number; // seconds before bloom starts
  className?: string;
  style?: React.CSSProperties;
}

export function BouquetCanvas({
  flowers, background, wrapping, ribbon, vibe,
  interactive = false, selectedId = null, onSelect, onMove,
  reveal = false, revealDelay = 0, className = '', style,
}: BouquetCanvasProps): ReactElement {
  const canvasRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{ id: number; dx: number; dy: number } | null>(null);

  const sorted = [...flowers].sort((a, b) => a.zIndex - b.zIndex);

  const pointerDown = useCallback((e: React.PointerEvent, f: RenderFlower) => {
    if (!interactive || f.id === undefined || !onMove) return;
    e.preventDefault();
    try { (e.target as Element).setPointerCapture?.(e.pointerId); } catch { /* synthetic events */ }
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const fx = ((e.clientX - rect.left) / rect.width) * 100;
    const fy = ((e.clientY - rect.top) / rect.height) * 100;
    dragState.current = { id: f.id, dx: fx - f.x, dy: fy - f.y };
    onSelect?.(f.id);
  }, [interactive, onMove, onSelect]);

  const pointerMove = useCallback((e: React.PointerEvent) => {
    const st = dragState.current;
    if (!st || !onMove) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100 - st.dx));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100 - st.dy));
    onMove(st.id, Math.round(x * 10) / 10, Math.round(y * 10) / 10);
  }, [onMove]);

  const pointerUp = useCallback(() => { dragState.current = null; }, []);

  return (
    <div
      ref={canvasRef}
      className={`ff-canvas ${className}`}
      style={{ position: 'relative', overflow: 'hidden', isolation: 'isolate', borderRadius: 'inherit', touchAction: interactive ? 'none' : undefined, ...style }}
      onPointerMove={interactive ? pointerMove : undefined}
      onPointerUp={interactive ? pointerUp : undefined}
      onPointerLeave={interactive ? pointerUp : undefined}
      onPointerDown={interactive ? (e) => { if (e.target === e.currentTarget) onSelect?.(null); } : undefined}
    >
      <BackgroundLayer config={background} />

      {/* stems (under the flower heads and under the wrapping) */}
      <Stems
        stems={sorted.flatMap((f, i) => (f.stem ? [{ x: f.x, y: f.y, index: i }] : []))}
        reveal={reveal}
        revealDelay={revealDelay}
      />

      {/* wrapping paper (above the lower part of the flowers so they look tucked into it) */}
      <div style={{ position: 'absolute', left: '20%', width: '60%', top: '24%', height: '78%', zIndex: 230, pointerEvents: 'none' }}>
        <Wrapping style={wrapping.style} color={wrapping.color} />
      </div>

      {/* flowers */}
      <AnimatePresence>
        {sorted.map((f, i) => {
          const base = spriteBase(f.flower);
          const sizePct = base * f.scale * 100;
          const selected = interactive && f.id === selectedId;
          return (
            <motion.div
              key={f.id ?? `${f.flower}-${i}`}
              initial={reveal ? { opacity: 0, scale: 0.2, y: 40, rotate: f.rotation - 24 } : false}
              animate={{ opacity: 1, scale: f.scale / f.scale, y: 0, rotate: f.rotation }}
              transition={reveal
                ? { delay: revealDelay + 0.35 + i * 0.13, type: 'spring', stiffness: 120, damping: 14 }
                : { duration: 0.18 }}
              style={{
                position: 'absolute',
                left: `${f.x}%`,
                top: `${f.y}%`,
                width: `${sizePct}%`,
                aspectRatio: '1 / 1',
                marginLeft: `${-sizePct / 2}%`,
                marginTop: `${-sizePct / 2}%`,
                zIndex: 20 + f.zIndex,
                cursor: interactive ? 'grab' : undefined,
                filter: selected ? 'drop-shadow(0 0 0.6px #c9747f) drop-shadow(0 4px 10px rgba(74,59,62,0.28))' : 'drop-shadow(0 3px 6px rgba(74,59,62,0.14))',
                touchAction: 'none',
              }}
              onPointerDown={(e) => pointerDown(e, f)}
              role={interactive ? 'button' : undefined}
              aria-label={interactive ? `${f.flower} at ${Math.round(f.x)},${Math.round(f.y)}` : undefined}
              tabIndex={interactive ? 0 : undefined}
              onKeyDown={interactive && f.id !== undefined ? (e) => {
                const step = e.shiftKey ? 4 : 1.5;
                if (e.key === 'ArrowLeft') { e.preventDefault(); onMove?.(f.id!, Math.max(0, f.x - step), f.y); }
                if (e.key === 'ArrowRight') { e.preventDefault(); onMove?.(f.id!, Math.min(100, f.x + step), f.y); }
                if (e.key === 'ArrowUp') { e.preventDefault(); onMove?.(f.id!, f.x, Math.max(0, f.y - step)); }
                if (e.key === 'ArrowDown') { e.preventDefault(); onMove?.(f.id!, f.x, Math.min(100, f.y + step)); }
              } : undefined}
            >
              <FlowerSprite type={f.flower} colors={f.colors} />
              {selected && (
                <span
                  style={{
                    position: 'absolute', inset: '-6%',
                    border: '1.5px dashed rgba(201,116,127,0.85)',
                    borderRadius: '18%',
                    pointerEvents: 'none',
                  }}
                />
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* ribbon over the wrapping */}
      <div style={{ position: 'absolute', left: '20%', width: '60%', top: '24%', height: '78%', zIndex: 240, pointerEvents: 'none' }}>
        <Ribbon style={ribbon.style} color={ribbon.color} />
      </div>

      <Decorations vibe={vibe} />
    </div>
  );
}
