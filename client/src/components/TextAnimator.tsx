// Animated gift message typography.
// Supports the six animation styles: fade, typewriter, float, letters, slide, handwritten.

import { motion, type Variants } from 'framer-motion';
import type { ReactElement } from 'react';
import type { AnimationConfig, TypographyConfig } from '../lib/types';

const FONT_CLASS: Record<string, string> = {
  display: 'ff-font-display',
  body: 'ff-font-body',
  hand: 'ff-font-hand',
  rounded: 'ff-font-rounded',
};

const SIZE: Record<string, string> = {
  small: 'clamp(16px, 2.4vw, 20px)',
  medium: 'clamp(20px, 3.2vw, 28px)',
  large: 'clamp(26px, 4.4vw, 40px)',
  xlarge: 'clamp(32px, 5.6vw, 54px)',
};

interface MessageBlock {
  text: string;
  role: 'main' | 'secondary' | 'signature' | 'recipient' | 'sender';
}

export function AnimatedMessage({
  typography, animation, blocks, reducedMotion = false, startDelaySec = 0,
}: {
  typography: TypographyConfig;
  animation: AnimationConfig;
  blocks: MessageBlock[];
  reducedMotion?: boolean;
  startDelaySec?: number;
}): ReactElement {
  const fontClass = FONT_CLASS[typography.fontFamily] ?? 'ff-font-display';
  const mainSize = SIZE[typography.fontSize] ?? SIZE.medium;
  const delay = (animation.delay ?? 0) / 1000 + startDelaySec;

  const containerVariants: Variants = {
    hidden: {},
    visible: (i: number) => ({ opacity: 1, transition: { delay: delay + i * 0.5 } }),
  };

  return (
    <div style={{ textAlign: typography.align, color: typography.color, fontFamily: 'var(--font-body)' }}>
      {blocks.filter((b) => b.text.trim().length > 0).map((block, bi) => {
        const isMain = block.role === 'main';
        const isSig = block.role === 'signature';
        const isRecipient = block.role === 'recipient';
        const size = isMain ? mainSize : isRecipient ? `calc(${mainSize} * 1.12)` : isSig ? 'calc(' + mainSize + ' * 0.82)' : 'calc(' + mainSize + ' * 0.78)';
        const family = isSig && typography.fontFamily !== 'hand' ? 'var(--font-hand)' : fontClass;
        const letterSpacing = typography.letterSpacing === 'wide' ? '0.08em' : undefined;

        if (reducedMotion) {
          return (
            <p key={bi} style={{ fontFamily: family, fontSize: size, margin: isMain ? '0.4em 0' : '0.25em 0', letterSpacing, fontStyle: isSig ? 'italic' : undefined, opacity: 0.95 }}>
              {block.text}
            </p>
          );
        }

        return (
          <motion.p
            key={bi}
            custom={bi}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            style={{
              fontFamily: family,
              fontSize: size,
              margin: isMain ? '0.4em 0' : '0.25em 0',
              letterSpacing,
              fontStyle: isSig ? 'italic' : undefined,
              fontWeight: isRecipient ? 600 : undefined,
            }}
          >
            <AnimatedText text={block.text} style={animation.style} baseDelay={delay + bi * 0.5} isSignature={isSig} />
          </motion.p>
        );
      })}
    </div>
  );
}

function AnimatedText({ text, style, baseDelay, isSignature }: { text: string; style: string; baseDelay: number; isSignature: boolean }): ReactElement {
  const chars = Array.from(text);

  switch (style) {
    case 'typewriter':
      return (
        <motion.span
          initial={{ opacity: 1 }}
          style={{ whiteSpace: 'pre-wrap' }}
        >
          {chars.map((c, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: baseDelay + i * 0.045, duration: 0.01 }}
            >
              {c}
            </motion.span>
          ))}
        </motion.span>
      );

    case 'letters':
      return (
        <span style={{ whiteSpace: 'pre-wrap' }}>
          {chars.map((c, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 14, rotate: i % 2 ? 6 : -6, display: 'inline-block' }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ delay: baseDelay + i * 0.035, type: 'spring', stiffness: 220, damping: 16 }}
              style={{ display: 'inline-block' }}
            >
              {c}
            </motion.span>
          ))}
        </span>
      );

    case 'handwritten':
      return (
        <span style={{ whiteSpace: 'pre-wrap' }}>
          {chars.map((c, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }}
              animate={{ opacity: 1, clipPath: 'inset(0 0% 0 0)' }}
              transition={{ delay: baseDelay + i * 0.06, duration: 0.16, ease: 'linear' }}
              style={{ display: 'inline-block' }}
            >
              {c}
            </motion.span>
          ))}
        </span>
      );

    case 'slide':
      return (
        <motion.span
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: baseDelay, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{ display: 'inline-block' }}
        >
          {text}
        </motion.span>
      );

    case 'float':
      return (
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: [0, -5, 0, -3, 0] }}
          transition={{
            opacity: { delay: baseDelay, duration: 0.8 },
            y: { delay: baseDelay + 0.4, duration: 6, repeat: Infinity, ease: 'easeInOut' },
          }}
          style={{ display: 'inline-block' }}
        >
          {text}
        </motion.span>
      );

    case 'fade':
    default:
      return (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: baseDelay, duration: 1.1, ease: 'easeOut' }}
        >
          {text}
        </motion.span>
      );
  }
}
