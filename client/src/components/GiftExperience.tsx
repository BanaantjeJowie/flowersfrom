// GiftExperience — the recipient's moment: closed box → tap → lid bursts →
// bouquet blooms in → message animates. Used by the public gift page and the
// studio preview (previewMode adds an exit button and skips nothing).

import { useEffect, useMemo, useState, type ReactElement } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { GiftSnapshot, VibeDef, FlowerColors } from '../lib/types';
import { BouquetCanvas, type RenderFlower } from './BouquetCanvas';
import { GiftBox } from './GiftBox';
import { AnimatedMessage } from './TextAnimator';
import { Logo } from './Logo';

type Phase = 'box' | 'opening' | 'reveal';

export function GiftExperience({
  snapshot, previewMode = false, onExit,
}: {
  snapshot: GiftSnapshot;
  previewMode?: boolean;
  onExit?: () => void;
}): ReactElement {
  const [phase, setPhase] = useState<Phase>('box');
  const reducedMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  const vibe: VibeDef | undefined = snapshot.vibe
    ? { key: snapshot.vibe.key, name: snapshot.vibe.name, config: snapshot.vibe.config as VibeDef['config'], sortOrder: 0 }
    : undefined;

  const renderFlowers: RenderFlower[] = useMemo(
    () => snapshot.flowers.map((f, i) => ({
      id: i, kind: f.kind, flower: f.flower, variant: f.variant,
      colors: (f.colors ?? { primary: '#e8a7b0', secondary: '#d98d99', accent: '#f4c9cf', center: '#c9747f' }) as FlowerColors,
      x: f.x, y: f.y, scale: f.scale, rotation: f.rotation, zIndex: f.zIndex, stem: Boolean(f.stem),
    })),
    [snapshot.flowers],
  );

  // reduced motion → skip the ceremony entirely
  useEffect(() => {
    if (reducedMotion) setPhase('reveal');
  }, [reducedMotion]);

  const open = () => {
    if (phase !== 'box') return;
    setPhase('opening');
    window.setTimeout(() => setPhase('reveal'), reducedMotion ? 60 : 1050);
  };

  const replay = () => {
    if (reducedMotion) return;
    setPhase('box');
    window.setTimeout(() => {}, 50);
  };

  const blocks = useMemo(() => {
    const out: Array<{ text: string; role: 'main' | 'secondary' | 'signature' | 'recipient' }> = [];
    if (snapshot.recipientName) out.push({ text: `For ${snapshot.recipientName},`, role: 'recipient' });
    if (snapshot.mainMessage) out.push({ text: snapshot.mainMessage, role: 'main' });
    if (snapshot.secondaryMessage) out.push({ text: snapshot.secondaryMessage, role: 'secondary' });
    const sig = snapshot.signature?.trim() || (snapshot.senderName ? `with love, ${snapshot.senderName}` : '');
    if (sig) out.push({ text: sig, role: 'signature' });
    return out;
  }, [snapshot]);

  const messageNode = (
    <AnimatedMessage
      typography={snapshot.typography}
      animation={snapshot.animation}
      blocks={blocks}
      reducedMotion={reducedMotion}
      startDelaySec={reducedMotion ? 0 : 1.6}
    />
  );

  return (
    <div className="ff-gift-page" style={{ background: 'transparent' }}>
      <AnimatePresence mode="wait">
        {phase === 'box' && (
          <motion.div
            key="box"
            className="ff-gift-box-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.5 }}
          >
            {snapshot.recipientName && (
              <p className="ff-gift-for ff-font-hand">
                a little something for {snapshot.recipientName}
              </p>
            )}
            <GiftBox
              opening={false}
              boxColor={vibe?.config?.palette?.card ?? '#fffaf6'}
              ribbonColor={snapshot.ribbon?.color ?? '#c9747f'}
              onOpen={open}
              reducedMotion={reducedMotion}
            />
            <p className="ff-gift-hint">tap the box to open it</p>
            <div className="ff-gift-brand"><Logo size={26} compact /></div>
          </motion.div>
        )}

        {phase === 'opening' && (
          <motion.div key="opening" className="ff-gift-box-stage" exit={{ opacity: 0 }}>
            <GiftBox
              opening
              boxColor={vibe?.config?.palette?.card ?? '#fffaf6'}
              ribbonColor={snapshot.ribbon?.color ?? '#c9747f'}
              reducedMotion={reducedMotion}
            />
          </motion.div>
        )}

        {phase === 'reveal' && (
          <motion.div
            key="reveal"
            className="ff-gift-reveal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            <div className="ff-gift-canvas-wrap">
              <div className="ff-gift-canvas-card">
                <BouquetCanvas
                  flowers={renderFlowers}
                  background={snapshot.background.config}
                  wrapping={snapshot.wrapping}
                  ribbon={snapshot.ribbon}
                  vibe={vibe}
                  reveal={!reducedMotion}
                  revealDelay={0.4}
                  style={{ position: 'absolute', inset: 0, borderRadius: 'inherit' }}
                />
              </div>
              {snapshot.typography?.position === 'over' && (
                <div className="ff-gift-message-over">{messageNode}</div>
              )}
            </div>

            {snapshot.typography?.position !== 'over' && (
              <div className="ff-gift-message-below">{messageNode}</div>
            )}

            <div className="ff-gift-actions">
              {!reducedMotion && (
                <button className="ff-btn" onClick={replay} style={{ fontSize: 13 }}>↺ replay</button>
              )}
              {previewMode && onExit && (
                <button className="ff-btn ff-btn-primary" onClick={onExit} style={{ fontSize: 13 }}>✕ close preview</button>
              )}
              {!previewMode && (
                <div className="ff-gift-brand"><Logo size={24} compact /></div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
