// BouquetCanvas — renders a full bouquet composition:
// background → wrapping → flowers (z-sorted) → ribbon → decorations.
// Optionally interactive for the Studio: drag to move, right-drag (or the
// rotate knob) to rotate, scroll wheel to scale.

import { useRef, useCallback, useEffect, type ReactElement } from 'react';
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
  onRotate?: (id: number, rotation: number) => void;
  onScale?: (id: number, scale: number) => void;
  /** Gift reveal: staggered bloom-in animation */
  reveal?: boolean;
  revealDelay?: number; // seconds before bloom starts
  className?: string;
  style?: React.CSSProperties;
}

type Gesture =
  | { mode: 'move'; id: number; dx: number; dy: number }
  | { mode: 'rotate'; id: number; cx: number; cy: number; startAngle: number; startRotation: number };

const MIN_SCALE = 0.3;
const MAX_SCALE = 2.5;
const wrapDeg = (d: number) => ((d + 180) % 360 + 360) % 360 - 180;

export function BouquetCanvas({
  flowers, background, wrapping, ribbon, vibe,
  interactive = false, selectedId = null, onSelect, onMove, onRotate, onScale,
  reveal = false, revealDelay = 0, className = '', style,
}: BouquetCanvasProps): ReactElement {
  const canvasRef = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);

  // latest values for the native wheel listener
  const flowersRef = useRef(flowers);
  flowersRef.current = flowers;
  const selectedRef = useRef(selectedId);
  selectedRef.current = selectedId;

  const sorted = [...flowers].sort((a, b) => a.zIndex - b.zIndex);
  const selectedFlower = interactive ? sorted.find((f) => f.id === selectedId) : undefined;

  const pointerDown = useCallback((e: React.PointerEvent, f: RenderFlower) => {
    if (!interactive || f.id === undefined) return;
    const el = e.currentTarget as HTMLElement;

    // right mouse button = rotate around the element's centre
    if (e.button === 2) {
      if (!onRotate) return;
      e.preventDefault();
      try { el.setPointerCapture?.(e.pointerId); } catch { /* synthetic events */ }
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      gesture.current = { mode: 'rotate', id: f.id, cx, cy, startAngle: Math.atan2(e.clientY - cy, e.clientX - cx), startRotation: f.rotation };
      onSelect?.(f.id);
      return;
    }

    if (!onMove) return;
    e.preventDefault();
    try { el.setPointerCapture?.(e.pointerId); } catch { /* synthetic events */ }
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const fx = ((e.clientX - rect.left) / rect.width) * 100;
    const fy = ((e.clientY - rect.top) / rect.height) * 100;
    gesture.current = { mode: 'move', id: f.id, dx: fx - f.x, dy: fy - f.y };
    onSelect?.(f.id);
  }, [interactive, onMove, onRotate, onSelect]);

  const rotateTo = useCallback((e: { clientX: number; clientY: number }) => {
    const g = gesture.current;
    if (!g || g.mode !== 'rotate' || !onRotate) return;
    const angle = Math.atan2(e.clientY - g.cy, e.clientX - g.cx);
    const rot = wrapDeg(g.startRotation + (angle - g.startAngle) * 180 / Math.PI);
    onRotate(g.id, Math.round(rot));
  }, [onRotate]);

  const pointerMove = useCallback((e: React.PointerEvent) => {
    const g = gesture.current;
    if (!g) return;
    if (g.mode === 'rotate') { rotateTo(e); return; }
    if (!onMove) return;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100 - g.dx));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100 - g.dy));
    onMove(g.id, Math.round(x * 10) / 10, Math.round(y * 10) / 10);
  }, [onMove, rotateTo]);

  const pointerUp = useCallback(() => { gesture.current = null; }, []);

  // scroll wheel over the canvas = scale (non-passive listener so the page doesn't scroll)
  useEffect(() => {
    const el = canvasRef.current;
    if (!el || !interactive || !onScale) return;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return; // trackpad pinch-zoom
      const flowerEl = (e.target as HTMLElement | null)?.closest?.('[data-flower-id]') as HTMLElement | null;
      const id = flowerEl?.dataset?.flowerId !== undefined ? Number(flowerEl.dataset.flowerId) : selectedRef.current;
      if (id === null || id === undefined || Number.isNaN(id)) return;
      const f = flowersRef.current.find((x) => x.id === id);
      if (!f) return;
      e.preventDefault();
      const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round((f.scale + (e.deltaY < 0 ? 0.06 : -0.06)) * 100) / 100));
      if (next === f.scale) return;
      onSelect?.(id);
      onScale(id, next);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [interactive, onScale, onSelect]);

  return (
    <div
      ref={canvasRef}
      className={`ff-canvas ${className}`}
      style={{ position: 'relative', overflow: 'hidden', isolation: 'isolate', borderRadius: 'inherit', ...style }}
      onPointerMove={interactive ? pointerMove : undefined}
      onPointerUp={interactive ? pointerUp : undefined}
      onPointerCancel={interactive ? pointerUp : undefined}
      onPointerLeave={interactive ? pointerUp : undefined}
      onPointerDown={interactive ? (e) => { if (e.target === e.currentTarget) onSelect?.(null); } : undefined}
      onContextMenu={interactive ? (e) => e.preventDefault() : undefined}
    >
      <BackgroundLayer config={background} />

      {/* stems (under the flower heads and under the wrapping) */}
      <Stems
        stems={sorted.flatMap((f, i) => (f.stem ? [{ x: f.x, y: f.y, index: i, flower: f.flower, kind: f.kind, colors: f.colors, sizePct: spriteBase(f.flower) * f.scale * 100, rotation: f.rotation }] : []))}
        reveal={reveal}
        revealDelay={revealDelay}
        wrapping={wrapping.style}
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
              data-flower-id={f.id}
              initial={reveal ? { opacity: 0, scale: 0.2, y: 40, rotate: f.rotation - 24 } : false}
              animate={{ opacity: 1, scale: 1, y: 0, rotate: f.rotation }}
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
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* selection frame + rotate knob — drawn above every flower/wrapping layer */}
      {selectedFlower && selectedFlower.id !== undefined && (
        <div
          style={{
            position: 'absolute',
            left: `${selectedFlower.x}%`,
            top: `${selectedFlower.y}%`,
            width: `${spriteBase(selectedFlower.flower) * selectedFlower.scale * 100}%`,
            aspectRatio: '1 / 1',
            marginLeft: `${(-spriteBase(selectedFlower.flower) * selectedFlower.scale * 100) / 2}%`,
            marginTop: `${(-spriteBase(selectedFlower.flower) * selectedFlower.scale * 100) / 2}%`,
            transform: `rotate(${selectedFlower.rotation}deg)`,
            zIndex: 245,
            pointerEvents: 'none',
          }}
        >
          <span
            aria-hidden="true"
            style={{
              position: 'absolute', inset: '-6%',
              border: '1.5px dashed rgba(201,116,127,0.9)',
              borderRadius: '18%',
              boxShadow: '0 0 0 1px rgba(255,253,248,0.55)',
            }}
          />
          {onRotate && (
            <span
              className="ff-rotate-knob"
              role="button"
              aria-label="Rotate (drag)"
              title="Drag to rotate"
              style={{ pointerEvents: 'auto' }}
              onPointerDown={(e) => {
                e.stopPropagation();
                e.preventDefault();
                if (!onRotate || selectedFlower.id === undefined) return;
                const host = e.currentTarget.parentElement as HTMLElement;
                const r = host.getBoundingClientRect();
                const cx = r.left + r.width / 2;
                const cy = r.top + r.height / 2;
                try { (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); } catch { /* synthetic */ }
                gesture.current = { mode: 'rotate', id: selectedFlower.id, cx, cy, startAngle: Math.atan2(e.clientY - cy, e.clientX - cx), startRotation: selectedFlower.rotation };
              }}
              onPointerMove={(e) => { e.stopPropagation(); rotateTo(e); }}
              onPointerUp={(e) => { e.stopPropagation(); gesture.current = null; }}
              onPointerCancel={(e) => { e.stopPropagation(); gesture.current = null; }}
            >
              ↻
            </span>
          )}
        </div>
      )}

      {/* ribbon over the wrapping */}
      <div style={{ position: 'absolute', left: '20%', width: '60%', top: '24%', height: '78%', zIndex: 240, pointerEvents: 'none' }}>
        <Ribbon style={ribbon.style} color={ribbon.color} wrapping={wrapping.style} />
      </div>

      <Decorations vibe={vibe} />
    </div>
  );
}
