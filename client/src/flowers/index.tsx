// FlowerSprite dispatcher + per-sprite size tuning.
// All sprites draw inside viewBox "0 0 100 100". The `base` value is the
// sprite's width as a fraction of the bouquet canvas width at scale=1.

import type { ReactElement } from 'react';
import type { FlowerColors } from '../lib/types';
import { Rose, Tulip, Sunflower, Daisy, Peony, Lily, Lavender, Carnation } from './flowers-core';
import { Hydrangea, Poppy, BabysBreath, CherryBlossom, Cosmos, Anemone } from './flowers-bloom';
import { Eucalyptus, Fern, Olive, SageLeaf, WaxFlower, Statice } from './flowers-foliage';

type Draw = (props: { colors: FlowerColors }) => ReactElement;

const SPRITES: Record<string, Draw> = {
  rose: Rose,
  tulip: Tulip,
  sunflower: Sunflower,
  daisy: Daisy,
  peony: Peony,
  lily: Lily,
  lavender: Lavender,
  carnation: Carnation,
  hydrangea: Hydrangea,
  poppy: Poppy,
  'babys-breath': BabysBreath,
  'cherry-blossom': CherryBlossom,
  cosmos: Cosmos,
  anemone: Anemone,
  eucalyptus: Eucalyptus,
  fern: Fern,
  olive: Olive,
  'sage-leaf': SageLeaf,
  waxflower: WaxFlower,
  statice: Statice,
};

// base width fraction of canvas at scale 1 (taller/narrower sprites get <1)
const BASE_SIZE: Record<string, number> = {
  rose: 0.24, tulip: 0.22, sunflower: 0.27, daisy: 0.24, peony: 0.28,
  lily: 0.26, lavender: 0.16, carnation: 0.24, hydrangea: 0.27, poppy: 0.25,
  'babys-breath': 0.3, 'cherry-blossom': 0.2, cosmos: 0.24, anemone: 0.24,
  eucalyptus: 0.2, fern: 0.24, olive: 0.18, 'sage-leaf': 0.17,
  waxflower: 0.24, statice: 0.22,
};

export function spriteBase(type: string): number {
  return BASE_SIZE[type] ?? 0.22;
}

export function FlowerSprite({ type, colors }: { type: string; colors: FlowerColors }): ReactElement | null {
  const Draw = SPRITES[type];
  if (!Draw) return null;
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true" style={{ display: 'block', overflow: 'visible' }}>
      <Draw colors={colors} />
    </svg>
  );
}

export { SPRITES as FLOWER_SPRITES };
