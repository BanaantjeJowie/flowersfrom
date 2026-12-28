// GiftExperience — the recipient's moment: closed box → tap → ribbon unpins,
// lid pops, glow + petals burst → bouquet blooms in → message animates.
// Used by the public gift page and the studio preview (previewMode adds an exit
// button). Sounds and the music-box loop come from lib/sound (synthesised).

import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { GiftSnapshot, VibeDef, FlowerColors } from '../lib/types';
import { BouquetCanvas, type RenderFlower } from './BouquetCanvas';
import { GiftBox } from './GiftBox';
import { AnimatedMessage } from './TextAnimator';
import { Logo } from './Logo';
import { play, startMusic, stopMusic, setSoundEnabled, readSoundPref, setMood } from '../lib/sound';

type Phase = 'box' | 'opening' | 'reveal';
const REVEAL_AT = 1150; // ms from tap to bouquet taking over

function SpeakerIcon({ muted }: { muted: boolean }): ReactElement {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9.5h3.6L12.5 5.5v13l-4.9-4H4z" fill="currentColor" fillOpacity="0.12" />
      {muted
        ? (<><path d="M16 9.5l4.4 5" /><path d="M20.4 9.5l-4.4 5" /></>)
        : (<><path d="M15.6 8.6a4.8 4.8 0 0 1 0 6.8" /><path d="M18.2 6.2a8.3 8.3 0 0 1 0 11.6" /></>)}
    </svg>
  );
}

export function GiftExperience({
  snapshot, previewMode = false, onExit,
}: {
  snapshot: GiftSnapshot;
  previewMode?: boolean;
  onExit?: () => void;
}): ReactElement {
  const [phase, setPhase] = useState<Phase>('box');
  const [opening, setOpening] = useState(false);
  const [soundOn, setSoundOn] = useState<boolean>(() => readSoundPref());
  const timers = useRef<number[]>([]);
  const reducedMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );
  // the sender can switch sounds off for this gift (animation.sound === false)
  const soundForGift = snapshot.animation?.sound !== false;
  const audioLive = soundForGift && soundOn;

  const vibe: VibeDef | undefined = snapshot.vibe
    ? { key: snapshot.vibe.key, name: snapshot.vibe.name, config: snapshot.vibe.config as VibeDef['config'], sortOrder: 0 }
    : undefined;

  // the chosen gift box (older snapshots have none → classic box in the vibe's card colour)
  const giftBox = {
    style: snapshot.giftbox?.style ?? 'classic',
    color: snapshot.giftbox?.color ?? vibe?.config?.palette?.card ?? '#fffaf6',
    ribbonColor: snapshot.giftbox?.ribbonColor ?? snapshot.ribbon?.color ?? '#c9747f',
  };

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

  // stop the music when leaving the gift
  useEffect(() => () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    stopMusic();
  }, []);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const open = () => {
    if (phase !== 'box' || opening) return;
    setOpening(true);
    // the bouquet's sound mood (key, loop, timbre, effect pitches)
    setMood(snapshot.animation?.soundMood);
    if (audioLive) {
      if (reducedMotion) {
        play('chime');
      } else {
        play('sparkle');          // 0.00 the tap sparkle at the bow
        play('untie', 0.03);      // 0.03 ribbon slips off the box
        play('rustle', 0.07);     // 0.07 wrapper crinkles
        play('pop', 0.17);        // 0.17 lid leaves
        play('whoosh', 0.24);     // 0.24 lid flying off
        play('burst', 0.31);      // 0.31 sparkle cascade out of the opening
        // music waits for the gift to actually open: it fades in with the bouquet
        later(() => { play('bloom'); startMusic(); }, REVEAL_AT);
        const msgAt = REVEAL_AT + (1.3 + (snapshot.animation?.delay ?? 0) / 1000) * 1000;
        later(() => play('chime'), msgAt - 120);
      }
    }
    later(() => setPhase('reveal'), reducedMotion ? 60 : REVEAL_AT);
  };

  const replay = () => {
    if (reducedMotion) return;
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    if (audioLive) play('rustle');
    setOpening(false);
    setPhase('box');
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
    // music only plays once the bouquet is out; before that the reveal timer starts it
    if (next && audioLive && phase === 'reveal') startMusic();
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
      startDelaySec={reducedMotion ? 0 : 1.3}
    />
  );

  return (
    <div className="ff-gift-page" style={{ background: 'transparent' }}>
      {soundForGift && (
        <button
          type="button"
          className="ff-gift-sound"
          onClick={toggleSound}
          aria-label={soundOn ? 'Mute sounds' : 'Turn sounds on'}
          aria-pressed={!soundOn}
          title={soundOn ? 'Sound on — tap to mute' : 'Sound off — tap to unmute'}
        >
          <SpeakerIcon muted={!soundOn} />
        </button>
      )}

      <div className="ff-gift-stack">
        <AnimatePresence>
          {phase === 'box' && (
            <motion.div
              key="box"
              className="ff-gift-box-stage"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.86, y: 14, transition: { duration: 0.45, ease: 'easeIn' } }}
              transition={{ duration: 0.5 }}
            >
              {snapshot.recipientName && (
                <motion.p
                  className="ff-gift-for ff-font-hand"
                  animate={{ opacity: opening ? 0 : 1, y: opening ? -8 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  a little something for {snapshot.recipientName}
                </motion.p>
              )}
              <GiftBox
                opening={opening && !reducedMotion}
                style={giftBox.style}
                boxColor={giftBox.color}
                ribbonColor={giftBox.ribbonColor}
                onOpen={open}
                reducedMotion={reducedMotion}
              />
              <p className={`ff-gift-hint${opening ? ' ff-gift-hint-off' : ''}`} style={{ pointerEvents: 'none' }}>
                tap the box to open it
              </p>
              <motion.div
                className="ff-gift-brand"
                animate={{ opacity: opening ? 0 : 1 }}
                transition={{ duration: 0.25 }}
              >
                <Logo size={26} compact />
              </motion.div>
            </motion.div>
          )}

          {phase === 'reveal' && (
            <motion.div
              key="reveal"
              className="ff-gift-reveal"
              initial={{ opacity: 0, scale: 0.94, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.3 } }}
              transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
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
                    revealDelay={0.35}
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
    </div>
  );
}
