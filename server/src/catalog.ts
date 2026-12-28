// Flowersfrom content catalog: flower library, backgrounds, vibes, built-in presets.
// Single source of truth — seeded into PostgreSQL on startup and served via /api/catalog.
// The client renders SVG flowers from these definitions (colors per variant).

export interface FlowerVariant {
  key: string;
  label: string;
  colors: {
    primary: string;   // main petal color
    secondary: string; // petal shading / inner petals
    accent: string;    // highlights / edges
    center: string;    // flower center
  };
}

export interface FlowerType {
  key: string;
  name: string;
  category: 'flower' | 'leaf' | 'filler';
  variants: FlowerVariant[];
  sortOrder: number;
}

export interface BackgroundDef {
  key: string;
  name: string;
  config: {
    type: 'solid' | 'gradient' | 'pattern';
    colors: string[];          // gradient stops or solid color
    angle?: number;            // gradient angle (deg)
    pattern?: 'dots' | 'petals' | 'leaves' | 'grid' | 'none';
    texture?: 'paper' | 'none';
  };
  sortOrder: number;
}

export interface VibeDef {
  key: string;
  name: string;
  config: {
    palette: { ink: string; accent: string; soft: string; card: string };
    fonts: { display: string; body: string };
    decorations: 'petals' | 'sparkles' | 'hearts' | 'leaves' | 'confetti' | 'none';
    motion: 'calm' | 'gentle' | 'lively';
    suggestedBackground: string;
  };
  sortOrder: number;
}

export interface PresetDef {
  name: string;
  description: string;
  config: {
    background: string;
    vibe: string;
    wrapping: { style: string; color: string };
    ribbon: { style: string; color: string };
    typography: Record<string, unknown>;
    animation: Record<string, unknown>;
    flowers: Array<{
      kind: string; flower: string; variant: string;
      x: number; y: number; scale: number; rotation: number; zIndex: number;
      stem?: boolean;
    }>;
  };
}

// ---------------------------------------------------------------- flowers

const F = (key: string, name: string, category: FlowerType['category'], variants: FlowerVariant[], sortOrder: number): FlowerType =>
  ({ key, name, category, variants, sortOrder });

const v = (key: string, label: string, primary: string, secondary: string, accent: string, center: string): FlowerVariant =>
  ({ key, label, colors: { primary, secondary, accent, center } });

export const FLOWER_TYPES: FlowerType[] = [
  F('rose', 'Rose', 'flower', [
    v('blush', 'Blush Pink', '#e8a7b0', '#d98d99', '#f4c9cf', '#c9747f'),
    v('red', 'Classic Red', '#c65b5b', '#a94646', '#e08a8a', '#8f3a3a'),
    v('ivory', 'Ivory', '#f4ecdd', '#e6d9c2', '#fbf6ea', '#d4c3a4'),
    v('peach', 'Peach', '#f0b48f', '#e09a72', '#f8d2b4', '#c9825c'),
  ], 1),
  F('tulip', 'Tulip', 'flower', [
    v('butter', 'Butter Yellow', '#f2d98c', '#e5c46a', '#f9ecb8', '#d4b054'),
    v('lavender', 'Lavender', '#b9a3d1', '#a189bd', '#d4c4e6', '#8a72a8'),
    v('pink', 'Soft Pink', '#eab3c0', '#dc97a8', '#f5d0d9', '#c77e90'),
    v('white', 'Cream White', '#f6f0e2', '#e8dfcc', '#fcf8ee', '#d6cab0'),
  ], 2),
  F('sunflower', 'Sunflower', 'flower', [
    v('golden', 'Golden', '#f0c05a', '#e0a83e', '#f8d888', '#7a5230'),
    v('amber', 'Amber', '#e8a94e', '#d6923a', '#f2c478', '#6b4526'),
    v('cream', 'Cream', '#f2e0b0', '#e5cd92', '#f9edcd', '#8a6238'),
  ], 3),
  F('daisy', 'Daisy', 'flower', [
    v('white', 'White', '#faf6ec', '#ece4d2', '#ffffff', '#e8b64c'),
    v('pink', 'Pink', '#f0c3cc', '#e3a9b5', '#f8dbe1', '#e8b64c'),
    v('lavender', 'Lavender', '#c9b8dd', '#b6a1cd', '#ddd0ec', '#e8b64c'),
  ], 4),
  F('peony', 'Peony', 'flower', [
    v('coral', 'Coral', '#eda49b', '#dd8a80', '#f6c4bc', '#d1766c'),
    v('blush', 'Blush', '#f0c1c8', '#e2a8b1', '#f8d9de', '#d18d97'),
    v('cream', 'Cream', '#f5ead9', '#e8d8bf', '#fbf4e6', '#d6c2a0'),
  ], 5),
  F('lily', 'Lily', 'flower', [
    v('white', 'White', '#f8f3e6', '#eae0cc', '#fffdf6', '#e0b25c'),
    v('peach', 'Peach', '#f3c6a4', '#e6ae85', '#f9dcc2', '#cf9464'),
    v('pink', 'Pink', '#ebb8c2', '#dd9daa', '#f5d2d9', '#d18d97'),
  ], 6),
  F('lavender', 'Lavender', 'flower', [
    v('purple', 'Purple', '#a68bc4', '#8f72ae', '#c3aedb', '#7a5f99'),
    v('violet', 'Blue Violet', '#8f96c4', '#787fae', '#b0b6d9', '#636a99'),
  ], 7),
  F('carnation', 'Carnation', 'flower', [
    v('coral', 'Muted Coral', '#dd8f7d', '#cb7a67', '#ecb0a1', '#b56553'),
    v('butter', 'Buttercream', '#eed7a4', '#e0c489', '#f6e7bf', '#c9ab6e'),
    v('mauve', 'Mauve', '#c49fb0', '#b1889c', '#d8bcc8', '#997185'),
  ], 8),
  F('hydrangea', 'Hydrangea', 'flower', [
    v('blue', 'Powder Blue', '#a9bedb', '#92a9ca', '#c6d5e9', '#7e94b5'),
    v('pink', 'Rose Pink', '#e9c0cb', '#dba9b7', '#f3d6de', '#c78e9d'),
    v('cream', 'Cream', '#f0e8d6', '#e2d6bc', '#f8f2e3', '#c9bb98'),
  ], 9),
  F('poppy', 'Poppy', 'flower', [
    v('coral', 'Muted Coral', '#d97e68', '#c4654f', '#e8a490', '#3d2c28'),
    v('peach', 'Peach', '#eeae8b', '#df9570', '#f6c9ab', '#4a352c'),
    v('butter', 'Buttercream', '#eecf96', '#e0bc78', '#f6e0b4', '#4a3d28'),
  ], 10),
  F('babys-breath', "Baby's Breath", 'filler', [
    v('white', 'White', '#f8f4ea', '#ece5d4', '#ffffff', '#e0d8c2'),
    v('blush', 'Blush', '#f3e0e2', '#e6cdd1', '#faeff0', '#d8bcc0'),
  ], 11),
  F('cherry-blossom', 'Cherry Blossom', 'flower', [
    v('pale', 'Pale Pink', '#f4d7dc', '#e8c0c9', '#fbe9ec', '#e0a8b4'),
    v('pink', 'Spring Pink', '#ebb9c6', '#dd9fb0', '#f5d3dc', '#d18d97'),
  ], 12),
  F('cosmos', 'Cosmos', 'flower', [
    v('pink', 'Pink', '#e9b8c8', '#db9fb2', '#f3d0dc', '#e8b64c'),
    v('white', 'White', '#f8f3e8', '#eae1cd', '#fffdf5', '#e8b64c'),
    v('mango', 'Mango', '#eebe8a', '#e0a86c', '#f6d6ac', '#c98a4e'),
  ], 13),
  F('anemone', 'Anemone', 'flower', [
    v('violet', 'Violet', '#9d87b9', '#86709f', '#bcabcf', '#3f3350'),
    v('white', 'White', '#f6f1e4', '#e7ddc8', '#fdfaf2', '#3f3350'),
    v('pink', 'Pink', '#eab8c4', '#dc9daa', '#f4d1d9', '#3f3350'),
  ], 14),
  // Foliage & fillers
  F('eucalyptus', 'Eucalyptus', 'leaf', [
    v('sage', 'Sage', '#a8bba2', '#93a88d', '#c0cfba', '#7d947a'),
  ], 20),
  F('fern', 'Fern', 'leaf', [
    v('green', 'Fern Green', '#8fa98c', '#7a9478', '#a8bda4', '#68805f'),
  ], 21),
  F('olive', 'Olive Branch', 'leaf', [
    v('muted', 'Muted Olive', '#9bad8f', '#87997b', '#b3c1a8', '#71835f'),
  ], 22),
  F('sage-leaf', 'Sage Leaf', 'leaf', [
    v('soft', 'Soft Sage', '#b4c3a6', '#9fae90', '#cad5bd', '#87977a'),
  ], 23),
  F('waxflower', 'Wax Flower', 'filler', [
    v('blush', 'Blush', '#e8c7ce', '#d9b0ba', '#f2dade', '#c79aa5'),
    v('cream', 'Cream', '#f0e6d2', '#e2d4b8', '#f8f1e1', '#cdbd9c'),
  ], 24),
  F('statice', 'Statice', 'filler', [
    v('lilac', 'Lilac', '#c0aecf', '#ad97bd', '#d5c8e1', '#967fa8'),
  ], 25),
];

// ------------------------------------------------------------- backgrounds

export const BACKGROUNDS: BackgroundDef[] = [
  { key: 'cream-paper', name: 'Cream Paper', config: { type: 'solid', colors: ['#faf5ec'], texture: 'paper' }, sortOrder: 1 },
  { key: 'pink-watercolor', name: 'Pink Watercolor', config: { type: 'gradient', colors: ['#f7e4e6', '#f3d5d9', '#f9eef0'], angle: 160 }, sortOrder: 2 },
  { key: 'lavender-sky', name: 'Lavender Sky', config: { type: 'gradient', colors: ['#e6dff0', '#d8cde8', '#f0eaf6'], angle: 180 }, sortOrder: 3 },
  { key: 'soft-floral', name: 'Soft Floral Pattern', config: { type: 'pattern', colors: ['#fbf6ee'], pattern: 'petals' }, sortOrder: 4 },
  { key: 'botanical-garden', name: 'Botanical Garden', config: { type: 'pattern', colors: ['#eef2e8', '#e4ebdb'], pattern: 'leaves' }, sortOrder: 5 },
  { key: 'peach-gradient', name: 'Peach Gradient', config: { type: 'gradient', colors: ['#f9dcc8', '#f5cdb4', '#fae8da'], angle: 150 }, sortOrder: 6 },
  { key: 'sage-green', name: 'Sage Green', config: { type: 'solid', colors: ['#e9eee2'], texture: 'paper' }, sortOrder: 7 },
  { key: 'vintage-paper', name: 'Vintage Paper', config: { type: 'solid', colors: ['#f1e6d0'], texture: 'paper' }, sortOrder: 8 },
  { key: 'minimalist-white', name: 'Minimalist White', config: { type: 'solid', colors: ['#fdfbf7'] }, sortOrder: 9 },
  { key: 'twilight-meadow', name: 'Twilight Meadow', config: { type: 'gradient', colors: ['#b9b3d1', '#d8c9d6', '#f2e4dd'], angle: 170, pattern: 'dots' }, sortOrder: 10 },
];

// ------------------------------------------------------------------- vibes

export const VIBES: VibeDef[] = [
  { key: 'romantic', name: 'Romantic', config: { palette: { ink: '#5c4247', accent: '#c9747f', soft: '#f4d7db', card: '#fffaf6' }, fonts: { display: 'display', body: 'body' }, decorations: 'hearts', motion: 'gentle', suggestedBackground: 'pink-watercolor' }, sortOrder: 1 },
  { key: 'cute', name: 'Cute', config: { palette: { ink: '#6b4f52', accent: '#e08a95', soft: '#fbe3e6', card: '#fffbf7' }, fonts: { display: 'rounded', body: 'body' }, decorations: 'hearts', motion: 'lively', suggestedBackground: 'soft-floral' }, sortOrder: 2 },
  { key: 'cozy', name: 'Cozy', config: { palette: { ink: '#574539', accent: '#c08a5e', soft: '#f3e3d3', card: '#fbf5ec' }, fonts: { display: 'display', body: 'body' }, decorations: 'none', motion: 'calm', suggestedBackground: 'vintage-paper' }, sortOrder: 3 },
  { key: 'dreamy', name: 'Dreamy', config: { palette: { ink: '#4f4666', accent: '#9d87b9', soft: '#e6dff0', card: '#faf7fd' }, fonts: { display: 'display', body: 'body' }, decorations: 'sparkles', motion: 'calm', suggestedBackground: 'lavender-sky' }, sortOrder: 4 },
  { key: 'playful', name: 'Playful', config: { palette: { ink: '#5d4a3e', accent: '#e0965f', soft: '#fbe8d4', card: '#fffbf3' }, fonts: { display: 'rounded', body: 'body' }, decorations: 'confetti', motion: 'lively', suggestedBackground: 'peach-gradient' }, sortOrder: 5 },
  { key: 'elegant', name: 'Elegant', config: { palette: { ink: '#3f3a35', accent: '#a08a6a', soft: '#efe8dc', card: '#fcfaf5' }, fonts: { display: 'display', body: 'body' }, decorations: 'none', motion: 'calm', suggestedBackground: 'minimalist-white' }, sortOrder: 6 },
  { key: 'vintage', name: 'Vintage', config: { palette: { ink: '#54463a', accent: '#b0785a', soft: '#ead9c4', card: '#f9f1e3' }, fonts: { display: 'display', body: 'hand' }, decorations: 'leaves', motion: 'calm', suggestedBackground: 'vintage-paper' }, sortOrder: 7 },
  { key: 'spring', name: 'Spring', config: { palette: { ink: '#4a5a44', accent: '#8aa87e', soft: '#e4eddb', card: '#fbfdf7' }, fonts: { display: 'rounded', body: 'body' }, decorations: 'petals', motion: 'gentle', suggestedBackground: 'botanical-garden' }, sortOrder: 8 },
  { key: 'whimsical', name: 'Whimsical', config: { palette: { ink: '#544a63', accent: '#c98bb0', soft: '#f0e0ee', card: '#fdf8fc' }, fonts: { display: 'hand', body: 'body' }, decorations: 'sparkles', motion: 'lively', suggestedBackground: 'twilight-meadow' }, sortOrder: 9 },
];

// ---------------------------------------------------------------- presets

const P = (name: string, description: string, config: PresetDef['config']): PresetDef => ({ name, description, config });

type FanItem = [kind: string, flower: string, variant: string, x: number, y: number, scale?: number, rotation?: number];

const fan = (items: FanItem[]) =>
  items.map(([kind, flower, variant, x, y, scale, rotation], i) => ({
    kind, flower, variant, x, y,
    scale: scale ?? 1,
    rotation: rotation ?? 0,
    zIndex: i,
    // blooms get a stem (tucked into the wrapping); foliage sprites carry their own
    stem: kind === 'flower',
  }));

export const PRESETS: PresetDef[] = [
  P('Romantic', 'Deep blush roses with soft fillers — timeless and tender.', {
    background: 'pink-watercolor', vibe: 'romantic',
    wrapping: { style: 'cone', color: '#e9c9cd' }, ribbon: { style: 'bow', color: '#c9747f' },
    typography: { fontFamily: 'display', fontSize: 'medium', color: '#5c4247', align: 'center', position: 'below', letterSpacing: 'normal' },
    animation: { style: 'fade', delay: 400 },
    flowers: fan([
      ['leaf', 'eucalyptus', 'sage', 28, 46, 1.1, -24],
      ['leaf', 'eucalyptus', 'sage', 72, 46, 1.1, 24],
      ['filler', 'babys-breath', 'blush', 36, 34, 0.9, -10],
      ['filler', 'babys-breath', 'blush', 64, 34, 0.9, 10],
      ['flower', 'rose', 'blush', 50, 38, 1.25, 0],
      ['flower', 'rose', 'red', 38, 44, 1.0, -14],
      ['flower', 'rose', 'blush', 62, 44, 1.0, 14],
      ['flower', 'peony', 'blush', 44, 30, 0.85, -6],
      ['flower', 'peony', 'coral', 57, 30, 0.8, 8],
      ['filler', 'waxflower', 'blush', 30, 40, 0.8, -18],
      ['filler', 'waxflower', 'blush', 70, 40, 0.8, 18],
    ]),
  }),
  P('Spring Garden', 'Fresh tulips and daisies with airy greens.', {
    background: 'botanical-garden', vibe: 'spring',
    wrapping: { style: 'wrap', color: '#dce7d2' }, ribbon: { style: 'ribbon', color: '#8aa87e' },
    typography: { fontFamily: 'rounded', fontSize: 'medium', color: '#4a5a44', align: 'center', position: 'below', letterSpacing: 'normal' },
    animation: { style: 'slide', delay: 300 },
    flowers: fan([
      ['leaf', 'fern', 'green', 26, 48, 1.15, -30],
      ['leaf', 'fern', 'green', 74, 48, 1.15, 30],
      ['flower', 'tulip', 'butter', 38, 36, 1.0, -8],
      ['flower', 'tulip', 'lavender', 62, 36, 1.0, 8],
      ['flower', 'daisy', 'white', 50, 30, 1.1, 0],
      ['flower', 'cosmos', 'pink', 34, 42, 0.85, -12],
      ['flower', 'cosmos', 'white', 66, 42, 0.85, 12],
      ['filler', 'babys-breath', 'white', 44, 44, 0.8, -4],
      ['filler', 'babys-breath', 'white', 56, 44, 0.8, 4],
      ['leaf', 'sage-leaf', 'soft', 50, 48, 0.9, 0],
    ]),
  }),
  P('Soft & Sweet', 'Powder pastels with a gentle, hushed feel.', {
    background: 'cream-paper', vibe: 'cute',
    wrapping: { style: 'cone', color: '#f3dde0' }, ribbon: { style: 'bow', color: '#e08a95' },
    typography: { fontFamily: 'rounded', fontSize: 'medium', color: '#6b4f52', align: 'center', position: 'below', letterSpacing: 'wide' },
    animation: { style: 'float', delay: 500 },
    flowers: fan([
      ['leaf', 'eucalyptus', 'sage', 30, 46, 1.0, -20],
      ['leaf', 'eucalyptus', 'sage', 70, 46, 1.0, 20],
      ['flower', 'peony', 'blush', 50, 34, 1.2, 0],
      ['flower', 'tulip', 'pink', 38, 40, 0.95, -10],
      ['flower', 'tulip', 'white', 62, 40, 0.95, 10],
      ['flower', 'cherry-blossom', 'pale', 42, 28, 0.75, -6],
      ['flower', 'cherry-blossom', 'pale', 58, 28, 0.75, 6],
      ['filler', 'babys-breath', 'blush', 50, 44, 0.85, 0],
      ['filler', 'statice', 'lilac', 32, 36, 0.7, -14],
      ['filler', 'statice', 'lilac', 68, 36, 0.7, 14],
    ]),
  }),
  P('Wildflower Meadow', 'A loose, hand-gathered mix of meadow blooms.', {
    background: 'soft-floral', vibe: 'whimsical',
    wrapping: { style: 'wrap', color: '#e8ddc8' }, ribbon: { style: 'twine', color: '#b0785a' },
    typography: { fontFamily: 'hand', fontSize: 'large', color: '#544a63', align: 'center', position: 'below', letterSpacing: 'normal' },
    animation: { style: 'letters', delay: 600 },
    flowers: fan([
      ['leaf', 'olive', 'muted', 27, 47, 1.1, -26],
      ['leaf', 'fern', 'green', 73, 47, 1.05, 26],
      ['flower', 'cosmos', 'mango', 36, 34, 0.9, -10],
      ['flower', 'daisy', 'lavender', 50, 28, 0.95, 0],
      ['flower', 'cosmos', 'pink', 64, 34, 0.9, 10],
      ['flower', 'anemone', 'violet', 43, 40, 0.8, -6],
      ['flower', 'cherry-blossom', 'pink', 57, 40, 0.8, 6],
      ['filler', 'babys-breath', 'white', 32, 42, 0.85, -16],
      ['filler', 'babys-breath', 'white', 68, 42, 0.85, 16],
      ['filler', 'statice', 'lilac', 50, 46, 0.75, 0],
      ['leaf', 'sage-leaf', 'soft', 40, 48, 0.8, -8],
      ['leaf', 'sage-leaf', 'soft', 60, 48, 0.8, 8],
    ]),
  }),
  P('Sunshine', 'Bright sunflowers and butter tulips — pure joy.', {
    background: 'peach-gradient', vibe: 'playful',
    wrapping: { style: 'cone', color: '#f6dfc0' }, ribbon: { style: 'bow', color: '#e0965f' },
    typography: { fontFamily: 'rounded', fontSize: 'medium', color: '#5d4a3e', align: 'center', position: 'below', letterSpacing: 'normal' },
    animation: { style: 'slide', delay: 300 },
    flowers: fan([
      ['leaf', 'fern', 'green', 28, 47, 1.1, -24],
      ['leaf', 'fern', 'green', 72, 47, 1.1, 24],
      ['flower', 'sunflower', 'golden', 50, 32, 1.3, 0],
      ['flower', 'tulip', 'butter', 37, 40, 1.0, -12],
      ['flower', 'tulip', 'butter', 63, 40, 1.0, 12],
      ['flower', 'daisy', 'white', 42, 44, 0.8, -6],
      ['flower', 'daisy', 'white', 58, 44, 0.8, 6],
      ['filler', 'babys-breath', 'white', 33, 36, 0.8, -14],
      ['filler', 'babys-breath', 'white', 67, 36, 0.8, 14],
      ['leaf', 'sage-leaf', 'soft', 50, 48, 0.9, 0],
    ]),
  }),
  P('Pastel Dreams', 'Lavender skies, hydrangeas and a hush of sparkle.', {
    background: 'lavender-sky', vibe: 'dreamy',
    wrapping: { style: 'wrap', color: '#ddd3ea' }, ribbon: { style: 'bow', color: '#9d87b9' },
    typography: { fontFamily: 'display', fontSize: 'medium', color: '#4f4666', align: 'center', position: 'below', letterSpacing: 'wide' },
    animation: { style: 'fade', delay: 600 },
    flowers: fan([
      ['leaf', 'eucalyptus', 'sage', 29, 46, 1.05, -22],
      ['leaf', 'eucalyptus', 'sage', 71, 46, 1.05, 22],
      ['flower', 'hydrangea', 'blue', 40, 34, 1.1, -8],
      ['flower', 'hydrangea', 'pink', 60, 34, 1.05, 8],
      ['flower', 'anemone', 'white', 50, 28, 0.9, 0],
      ['flower', 'tulip', 'lavender', 34, 42, 0.9, -12],
      ['flower', 'tulip', 'lavender', 66, 42, 0.9, 12],
      ['filler', 'statice', 'lilac', 44, 44, 0.8, -4],
      ['filler', 'statice', 'lilac', 56, 44, 0.8, 4],
      ['filler', 'babys-breath', 'white', 50, 47, 0.8, 0],
    ]),
  }),
];

// ------------------------------------------------------------- seeding

import { query } from './db.js';

export async function seedCatalog(): Promise<void> {
  for (const f of FLOWER_TYPES) {
    await query(
      `INSERT INTO flower_types (key, name, category, variants, sort_order)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (key) DO UPDATE SET name = EXCLUDED.name, category = EXCLUDED.category,
         variants = EXCLUDED.variants, sort_order = EXCLUDED.sort_order`,
      [f.key, f.name, f.category, JSON.stringify(f.variants), f.sortOrder],
    );
  }
  for (const b of BACKGROUNDS) {
    await query(
      `INSERT INTO backgrounds (key, name, config, sort_order)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (key) DO UPDATE SET name = EXCLUDED.name, config = EXCLUDED.config, sort_order = EXCLUDED.sort_order`,
      [b.key, b.name, JSON.stringify(b.config), b.sortOrder],
    );
  }
  for (const vibe of VIBES) {
    await query(
      `INSERT INTO vibes (key, name, config, sort_order)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (key) DO UPDATE SET name = EXCLUDED.name, config = EXCLUDED.config, sort_order = EXCLUDED.sort_order`,
      [vibe.key, vibe.name, JSON.stringify(vibe.config), vibe.sortOrder],
    );
  }
  for (const p of PRESETS) {
    const { rows } = await query('SELECT id FROM presets WHERE name = $1 AND is_builtin = TRUE', [p.name]);
    if (rows.length === 0) {
      await query(
        'INSERT INTO presets (name, description, config, is_builtin) VALUES ($1, $2, $3, TRUE)',
        [p.name, p.description, JSON.stringify(p.config)],
      );
    } else {
      // built-in preset definitions live in code — keep existing rows in sync
      await query(
        'UPDATE presets SET description = $2, config = $3 WHERE id = $1',
        [rows[0].id, p.description, JSON.stringify(p.config)],
      );
    }
  }
}
