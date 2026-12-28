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
    decorations: 'petals' | 'sparkles' | 'hearts' | 'leaves' | 'confetti' | 'shimmer' | 'none';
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
    giftbox?: { style: string; color: string; ribbonColor: string };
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

// ---------------------------------------------------------------- extra colourways for existing flowers

const EXTRA_VARIANTS: Record<string, FlowerVariant[]> = {
  rose: [
    v('mauve', 'Dusty Mauve', '#c99bb5', '#b5849f', '#e0bccf', '#8f6280'),
    v('coral', 'Soft Coral', '#e8927f', '#d37662', '#f4b7a8', '#b05c4a'),
    v('yellow', 'Butter Yellow', '#f2d48a', '#e3be66', '#f8e4b4', '#c49a3e'),
  ],
  tulip: [
    v('red', 'Classic Red', '#c9545a', '#ad3f45', '#e2848a', '#8f3238'),
    v('coral', 'Soft Coral', '#ee9f86', '#e08a70', '#f6c2b0', '#c06a52'),
    v('peach', 'Peach', '#f5c9a4', '#e8b185', '#fadfc6', '#cc8f5f'),
  ],
  sunflower: [
    v('lemon', 'Lemon', '#f6e08e', '#e8cc66', '#fbf0bf', '#8a6a2e'),
    v('rust', 'Rust', '#d98a4a', '#bd6f33', '#eab07a', '#5c3418'),
  ],
  daisy: [
    v('peach', 'Peach', '#f6d2b8', '#eab998', '#fce6d6', '#e8b64c'),
    v('blue', 'Powder Blue', '#b9cbe8', '#9db3d6', '#d6e1f3', '#e8b64c'),
  ],
  peony: [
    v('white', 'Ivory', '#f8f2e4', '#e9dec8', '#fdfaf2', '#d6c2a0'),
    v('pink', 'Rose Pink', '#f2b6c4', '#e39ab0', '#f9d6df', '#cc7890'),
    v('berry', 'Berry', '#b85a76', '#9c4460', '#d4889f', '#8a3350'),
  ],
  lily: [
    v('coral', 'Coral', '#f0a189', '#e08a70', '#f7c3b2', '#c96a4e'),
    v('butter', 'Butter', '#f4e0a4', '#e6cc80', '#faf0c9', '#c9a44e'),
    v('lavender', 'Lavender', '#c9b8dd', '#b6a1cd', '#ddd0ec', '#c98a5e'),
  ],
  lavender: [
    v('pink', 'Pink', '#e3a6bd', '#cf8ea8', '#f2c8d8', '#a8687f'),
    v('white', 'White', '#eeeae4', '#dcd6cc', '#f9f6f1', '#b8b2a4'),
  ],
  carnation: [
    v('red', 'Classic Red', '#c65b5b', '#a94646', '#e08a8a', '#8f3a3a'),
    v('white', 'Ivory', '#f6f0e2', '#e8dfcc', '#fcf8ee', '#c9bda2'),
    v('pink', 'Soft Pink', '#eab3c0', '#dc97a8', '#f5d0d9', '#c77e90'),
  ],
  hydrangea: [
    v('lavender', 'Lavender', '#c0b0dc', '#a998c7', '#d9cfec', '#8a7ab0'),
    v('green', 'Antique Green', '#b6c4a8', '#9fae91', '#d0dcc4', '#87977a'),
    v('white', 'Ivory', '#f4f0e6', '#e4dfd2', '#fbf8f2', '#cfc8b8'),
  ],
  poppy: [
    v('red', 'Classic Red', '#d2453a', '#b5342a', '#e87f74', '#2f1e1b'),
    v('white', 'White', '#f6f1e4', '#e6dfcc', '#fdfaf2', '#3d2c28'),
    v('pink', 'Pink', '#eab3c8', '#d997b0', '#f5d3e0', '#3d2c28'),
  ],
  'babys-breath': [
    v('cream', 'Cream', '#f6ecd6', '#e8dab8', '#fbf5e6', '#d6c59c'),
  ],
  'cherry-blossom': [
    v('white', 'White', '#fbf6f0', '#efe5da', '#ffffff', '#e2b8a0'),
  ],
  cosmos: [
    v('chocolate', 'Chocolate', '#8a4a4e', '#6f3639', '#a86a6e', '#e8b64c'),
    v('lavender', 'Lavender', '#cfbde6', '#b5a0d4', '#e6daf5', '#e8b64c'),
    v('coral', 'Coral', '#f0a68f', '#e08d73', '#f8c8b7', '#e8b64c'),
  ],
  anemone: [
    v('blue', 'Blue', '#8fa6d4', '#7289ba', '#b6c7e6', '#2f2b40'),
    v('red', 'Deep Red', '#c94b52', '#a93a41', '#e68a8f', '#2f2b40'),
  ],
  eucalyptus: [
    v('silver', 'Silver', '#b9c4bb', '#a2aea4', '#d0d8d1', '#8b978d'),
    v('blush', 'Dried Blush', '#dcc0bb', '#c7a7a1', '#ecd7d3', '#af928c'),
  ],
  fern: [
    v('sage', 'Pale Sage', '#a2b79c', '#8ca386', '#bbcab6', '#74886f'),
    v('golden', 'Autumn Gold', '#c9b06a', '#b09450', '#dcc98f', '#8f7638'),
  ],
  olive: [
    v('silver', 'Silver', '#aab7ab', '#94a195', '#c2cdc3', '#7d8a7e'),
  ],
  'sage-leaf': [
    v('silver', 'Silver Sage', '#c3cfc4', '#aebcad', '#d8e1d9', '#93a294'),
  ],
  waxflower: [
    v('pink', 'Pink', '#eab6c8', '#d89bb1', '#f5d4e0', '#c67b95'),
    v('lilac', 'Lilac', '#cfc0e2', '#b9a7d1', '#e4daf1', '#9a86b5'),
  ],
  statice: [
    v('apricot', 'Apricot', '#efc39a', '#dfa97c', '#f8dbc0', '#c98f63'),
    v('blue', 'Blue', '#9fb3d6', '#8499bf', '#c3d2ea', '#6a80a6'),
    v('cream', 'Cream', '#eee3c9', '#dccdab', '#f7f0de', '#c4b28a'),
  ],
};

for (const [key, extra] of Object.entries(EXTRA_VARIANTS)) {
  const ft = FLOWER_TYPES.find((f) => f.key === key);
  if (ft) ft.variants = [...ft.variants, ...extra];
}

// ---------------------------------------------------------------- extra blooms, branches & dried fillers

FLOWER_TYPES.push(
  F('ranunculus', 'Ranunculus', 'flower', [
    v('blush', 'Blush', '#f0c1c8', '#e2a8b1', '#f8d9de', '#d18d97'),
    v('butter', 'Butter', '#f2d98c', '#e5c46a', '#f9ecb8', '#d4b054'),
    v('coral', 'Coral', '#eda49b', '#dd8a80', '#f6c4bc', '#d1766c'),
    v('ivory', 'Ivory', '#f5ead9', '#e8d8bf', '#fbf4e6', '#d6c2a0'),
  ], 30),
  F('gerbera', 'Gerbera', 'flower', [
    v('coral', 'Coral', '#e88a6f', '#d87458', '#f4ac96', '#8a4a2c'),
    v('pink', 'Pink', '#eab3c0', '#dc97a8', '#f5d0d9', '#7a4a52'),
    v('yellow', 'Sunny Yellow', '#f2d98c', '#e5c46a', '#f9ecb8', '#b98a2e'),
    v('white', 'White', '#faf6ec', '#ece4d2', '#ffffff', '#d4b054'),
  ], 31),
  F('dahlia', 'Dahlia', 'flower', [
    v('berry', 'Berry', '#a8465f', '#8f364f', '#c76c85', '#f2d98c'),
    v('peach', 'Peach', '#f3c6a4', '#e6ae85', '#f9dcc2', '#b9784a'),
    v('cream', 'Cream', '#f5ead9', '#e8d8bf', '#fbf4e6', '#e0b25c'),
    v('plum', 'Plum', '#8a6a9c', '#735585', '#a98cba', '#e8c46a'),
  ], 32),
  F('iris', 'Iris', 'flower', [
    v('violet', 'Violet', '#8a78b5', '#72619c', '#ad9dcc', '#f2d98c'),
    v('white', 'White', '#f6f1e4', '#e7ddc8', '#fdfaf2', '#e8c46a'),
    v('amber', 'Amber', '#e2b25c', '#c9963f', '#f0cd85', '#8a5a1e'),
  ], 33),
  F('orchid', 'Orchid', 'flower', [
    v('white', 'White', '#faf6ec', '#ece4d2', '#ffffff', '#d18d97'),
    v('pink', 'Pink', '#e9a6c0', '#d68aa8', '#f4c6d8', '#c9747f'),
    v('lilac', 'Lilac', '#c3a8dc', '#ac8ec9', '#dbc8ec', '#e8b64c'),
  ], 34),
  F('magnolia', 'Magnolia', 'flower', [
    v('ivory', 'Ivory', '#f8f2e4', '#e9dec8', '#fdfaf2', '#e0b25c'),
    v('blush', 'Blush', '#f4d7dc', '#e8c0c9', '#fbe9ec', '#d9a35e'),
    v('rose', 'Dusty Rose', '#e9b3be', '#d998a6', '#f5d0d8', '#e0b25c'),
  ], 35),
  // branches & foliage
  F('willow', 'Willow Branch', 'leaf', [
    v('sage', 'Sage', '#a8bba2', '#93a88d', '#c0cfba', '#7d947a'),
    v('silver', 'Silver', '#b8c2b0', '#a3ad9b', '#d0d8ca', '#8e9886'),
    v('autumn', 'Autumn', '#d9c48a', '#c4ad72', '#e9d9ab', '#a88a4e'),
  ], 40),
  F('ruscus', 'Ruscus', 'leaf', [
    v('green', 'Ruscus Green', '#7f9a7c', '#6a8468', '#9cb498', '#5b7358'),
    v('olive', 'Olive', '#9bad8f', '#87997b', '#b3c1a8', '#71835f'),
  ], 41),
  F('monstera', 'Monstera Leaf', 'leaf', [
    v('green', 'Green', '#7aa27a', '#639063', '#95bb95', '#4f7a4f'),
    v('dark', 'Deep Green', '#5f8a67', '#4a7352', '#7ea686', '#3d6245'),
  ], 42),
  F('palm', 'Fan Palm', 'leaf', [
    v('sage', 'Sage', '#9fb795', '#88a17e', '#b9cdb0', '#748c6a'),
    v('dry', 'Dried Palm', '#c9b98f', '#b3a27a', '#dccda8', '#97865f'),
  ], 43),
  F('twig', 'Dried Twig', 'leaf', [
    v('brown', 'Brown', '#a88a72', '#8a6f5a', '#c2a58c', '#6b5342'),
    v('driftwood', 'Driftwood', '#b3a79c', '#958a80', '#ccc2b8', '#74695f'),
    v('cherry', 'Cherry Wood', '#a5705f', '#8a5a4a', '#c48e7c', '#6b4335'),
  ], 44),
  // dried fillers & accents
  F('lagurus', 'Bunny Tails', 'filler', [
    v('cream', 'Cream', '#f0e6d2', '#e2d4b8', '#f8f1e1', '#cdbd9c'),
    v('blush', 'Blush', '#f3ddd6', '#e6c8bf', '#f9ece8', '#d4ab9c'),
  ], 50),
  F('pampas', 'Pampas Grass', 'filler', [
    v('wheat', 'Wheat', '#e6d7bd', '#d3bf9e', '#f4ead8', '#b89f79'),
    v('blush', 'Blush', '#efd7cf', '#e0bfb4', '#f9ebe5', '#c9a494'),
    v('grey', 'Silver Grey', '#cfcabd', '#b7b1a2', '#e3ded3', '#9a9486'),
  ], 51),
  F('wheat', 'Wheat', 'filler', [
    v('golden', 'Golden', '#e2c072', '#cba455', '#f0d698', '#a8823c'),
    v('muted', 'Muted Oat', '#cdb98f', '#b5a074', '#e0d0ab', '#937f58'),
  ], 52),
  F('cotton', 'Cotton', 'filler', [
    v('white', 'White', '#faf6ee', '#ece4d4', '#ffffff', '#7a5a3e'),
    v('cream', 'Cream', '#f4ecdc', '#e4d8bf', '#fdf8ee', '#7a5a3e'),
  ], 53),
  F('craspedia', 'Billy Buttons', 'filler', [
    v('yellow', 'Yellow', '#f2c744', '#e0b02c', '#f9df85', '#b8862a'),
  ], 54),
  F('thistle', 'Thistle', 'filler', [
    v('blue', 'Blue', '#8ea6c9', '#738bb0', '#b3c7e2', '#5c7496'),
    v('purple', 'Purple', '#a48fc4', '#8a74ac', '#c5b3de', '#6f5c90'),
    v('silver', 'Silver', '#c2c9c6', '#a8b0ad', '#dde2df', '#8a928f'),
  ], 55),
);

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
  { key: 'cozy', name: 'Cozy', config: { palette: { ink: '#574539', accent: '#c08a5e', soft: '#f3e3d3', card: '#fbf5ec' }, fonts: { display: 'display', body: 'body' }, decorations: 'shimmer', motion: 'calm', suggestedBackground: 'vintage-paper' }, sortOrder: 3 },
  { key: 'dreamy', name: 'Dreamy', config: { palette: { ink: '#4f4666', accent: '#9d87b9', soft: '#e6dff0', card: '#faf7fd' }, fonts: { display: 'display', body: 'body' }, decorations: 'sparkles', motion: 'calm', suggestedBackground: 'lavender-sky' }, sortOrder: 4 },
  { key: 'playful', name: 'Playful', config: { palette: { ink: '#5d4a3e', accent: '#e0965f', soft: '#fbe8d4', card: '#fffbf3' }, fonts: { display: 'rounded', body: 'body' }, decorations: 'confetti', motion: 'lively', suggestedBackground: 'peach-gradient' }, sortOrder: 5 },
  { key: 'elegant', name: 'Elegant', config: { palette: { ink: '#3f3a35', accent: '#b49a6c', soft: '#f3ecdd', card: '#fcfaf5' }, fonts: { display: 'display', body: 'body' }, decorations: 'shimmer', motion: 'calm', suggestedBackground: 'minimalist-white' }, sortOrder: 6 },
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
    // blooms AND fillers get a stem (tucked into the wrapping); foliage sprites carry their own branches
    stem: kind !== 'leaf',
  }));

export const PRESETS: PresetDef[] = [
  P('Romantic', 'Blush and red roses with peonies, baby’s breath and a soft eucalyptus frame.', {
    background: 'pink-watercolor', vibe: 'romantic',
    wrapping: { style: 'cone', color: '#e9c9cd' }, ribbon: { style: 'bow', color: '#c9747f' },
    typography: { fontFamily: 'display', fontSize: 'medium', color: '#5c4247', align: 'center', position: 'below', letterSpacing: 'normal' },
    animation: { style: 'fade', delay: 400, soundMood: 'musicbox' },
    giftbox: { style: 'classic', color: '#fbeff1', ribbonColor: '#c9747f' },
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
      ['filler', 'statice', 'cream', 50, 46, 0.72, 0],
    ]),
  }),
  P('Spring Garden', 'Tulips, daisies and ranunculus with ferns and billy buttons.', {
    background: 'botanical-garden', vibe: 'spring',
    wrapping: { style: 'wrap', color: '#dce7d2' }, ribbon: { style: 'ribbon', color: '#8aa87e' },
    typography: { fontFamily: 'rounded', fontSize: 'medium', color: '#4a5a44', align: 'center', position: 'below', letterSpacing: 'normal' },
    animation: { style: 'slide', delay: 300, soundMood: 'playful' },
    giftbox: { style: 'classic', color: '#eef4e8', ribbonColor: '#8aa87e' },
    flowers: fan([
      ['leaf', 'fern', 'green', 26, 48, 1.15, -30],
      ['leaf', 'fern', 'green', 74, 48, 1.15, 30],
      ['flower', 'tulip', 'butter', 38, 36, 1.0, -8],
      ['flower', 'tulip', 'lavender', 62, 36, 1.0, 8],
      ['flower', 'daisy', 'white', 50, 30, 1.1, 0],
      ['flower', 'ranunculus', 'ivory', 44, 32, 0.8, -5],
      ['flower', 'cosmos', 'pink', 34, 42, 0.85, -12],
      ['flower', 'cosmos', 'white', 66, 42, 0.85, 12],
      ['filler', 'babys-breath', 'white', 44, 44, 0.8, -4],
      ['filler', 'babys-breath', 'white', 56, 44, 0.8, 4],
      ['filler', 'craspedia', 'yellow', 72, 38, 0.65, 14],
      ['leaf', 'sage-leaf', 'soft', 50, 48, 0.9, 0],
    ]),
  }),
  P('Soft & Sweet', 'Powder pastels: peony, tulips and cherry blossom in a cone.', {
    background: 'cream-paper', vibe: 'cute',
    wrapping: { style: 'cone', color: '#f3dde0' }, ribbon: { style: 'bow', color: '#e08a95' },
    typography: { fontFamily: 'rounded', fontSize: 'medium', color: '#6b4f52', align: 'center', position: 'below', letterSpacing: 'wide' },
    animation: { style: 'float', delay: 500, soundMood: 'lullaby' },
    giftbox: { style: 'round', color: '#f9e8ea', ribbonColor: '#e08a95' },
    flowers: fan([
      ['leaf', 'eucalyptus', 'sage', 30, 46, 1.0, -20],
      ['leaf', 'eucalyptus', 'sage', 70, 46, 1.0, 20],
      ['flower', 'peony', 'blush', 50, 34, 1.2, 0],
      ['flower', 'tulip', 'pink', 38, 40, 0.95, -10],
      ['flower', 'tulip', 'white', 62, 40, 0.95, 10],
      ['flower', 'cherry-blossom', 'pale', 42, 28, 0.75, -6],
      ['flower', 'cherry-blossom', 'pale', 58, 28, 0.75, 6],
      ['flower', 'ranunculus', 'blush', 57, 31, 0.78, 6],
      ['filler', 'babys-breath', 'blush', 50, 44, 0.85, 0],
      ['filler', 'statice', 'lilac', 32, 36, 0.7, -14],
      ['filler', 'statice', 'lilac', 68, 36, 0.7, 14],
    ]),
  }),
  P('Wildflower Meadow', 'A loose, hand-gathered meadow mix tied with twine.', {
    background: 'soft-floral', vibe: 'whimsical',
    wrapping: { style: 'wrap', color: '#e8ddc8' }, ribbon: { style: 'twine', color: '#b0785a' },
    typography: { fontFamily: 'hand', fontSize: 'large', color: '#544a63', align: 'center', position: 'below', letterSpacing: 'normal' },
    animation: { style: 'letters', delay: 600, soundMood: 'musicbox' },
    giftbox: { style: 'kraft', color: '#d9bf9c', ribbonColor: '#8a6a44' },
    flowers: fan([
      ['leaf', 'olive', 'muted', 27, 47, 1.1, -26],
      ['leaf', 'fern', 'green', 73, 47, 1.05, 26],
      ['flower', 'cosmos', 'mango', 36, 34, 0.9, -10],
      ['flower', 'daisy', 'lavender', 50, 28, 0.95, 0],
      ['flower', 'cosmos', 'pink', 64, 34, 0.9, 10],
      ['flower', 'cosmos', 'chocolate', 48, 24, 0.72, -4],
      ['flower', 'anemone', 'violet', 43, 40, 0.8, -6],
      ['flower', 'cherry-blossom', 'pink', 57, 40, 0.8, 6],
      ['filler', 'babys-breath', 'white', 32, 42, 0.85, -16],
      ['filler', 'babys-breath', 'white', 68, 42, 0.85, 16],
      ['filler', 'statice', 'lilac', 50, 45, 0.75, 0],
      ['filler', 'craspedia', 'yellow', 64, 44, 0.6, 12],
      ['leaf', 'sage-leaf', 'soft', 40, 48, 0.8, -8],
      ['leaf', 'sage-leaf', 'soft', 60, 48, 0.8, 8],
    ]),
  }),
  P('Sunshine', 'Sunflowers, butter tulips and gerbera with billy buttons — pure joy.', {
    background: 'peach-gradient', vibe: 'playful',
    wrapping: { style: 'cone', color: '#f6dfc0' }, ribbon: { style: 'bow', color: '#e0965f' },
    typography: { fontFamily: 'rounded', fontSize: 'medium', color: '#5d4a3e', align: 'center', position: 'below', letterSpacing: 'normal' },
    animation: { style: 'slide', delay: 300, soundMood: 'playful' },
    giftbox: { style: 'classic', color: '#fbe8cf', ribbonColor: '#e0965f' },
    flowers: fan([
      ['leaf', 'fern', 'green', 28, 47, 1.1, -24],
      ['leaf', 'fern', 'green', 72, 47, 1.1, 24],
      ['flower', 'sunflower', 'golden', 50, 32, 1.3, 0],
      ['flower', 'tulip', 'butter', 37, 40, 1.0, -12],
      ['flower', 'tulip', 'butter', 63, 40, 1.0, 12],
      ['flower', 'daisy', 'white', 42, 44, 0.8, -6],
      ['flower', 'daisy', 'white', 58, 44, 0.8, 6],
      ['flower', 'gerbera', 'yellow', 64, 34, 0.85, 10],
      ['filler', 'babys-breath', 'white', 33, 36, 0.8, -14],
      ['filler', 'babys-breath', 'white', 67, 36, 0.8, 14],
      ['filler', 'craspedia', 'yellow', 46, 45, 0.62, -4],
      ['filler', 'craspedia', 'yellow', 54, 45, 0.62, 4],
      ['leaf', 'sage-leaf', 'soft', 50, 48, 0.9, 0],
    ]),
  }),
  P('Pastel Dreams', 'Lavender skies with hydrangeas, anemone and a hush of starlight.', {
    background: 'lavender-sky', vibe: 'dreamy',
    wrapping: { style: 'wrap', color: '#ddd3ea' }, ribbon: { style: 'bow', color: '#9d87b9' },
    typography: { fontFamily: 'display', fontSize: 'medium', color: '#4f4666', align: 'center', position: 'below', letterSpacing: 'wide' },
    animation: { style: 'fade', delay: 600, soundMood: 'starlight' },
    giftbox: { style: 'round', color: '#ece4f2', ribbonColor: '#9d87b9' },
    flowers: fan([
      ['leaf', 'eucalyptus', 'silver', 29, 46, 1.05, -22],
      ['leaf', 'eucalyptus', 'silver', 71, 46, 1.05, 22],
      ['flower', 'hydrangea', 'blue', 40, 34, 1.1, -8],
      ['flower', 'hydrangea', 'pink', 60, 34, 1.05, 8],
      ['flower', 'anemone', 'white', 50, 28, 0.9, 0],
      ['flower', 'tulip', 'lavender', 34, 42, 0.9, -12],
      ['flower', 'tulip', 'lavender', 66, 42, 0.9, 12],
      ['filler', 'statice', 'blue', 36, 38, 0.68, -12],
      ['filler', 'statice', 'lilac', 44, 44, 0.8, -4],
      ['filler', 'statice', 'lilac', 56, 44, 0.8, 4],
      ['filler', 'waxflower', 'lilac', 64, 38, 0.68, 12],
      ['filler', 'babys-breath', 'white', 50, 47, 0.8, 0],
    ]),
  }),
  P('Dried Meadow', 'Pampas, wheat, cotton and bunny tails — a soft boho dried bouquet.', {
    background: 'vintage-paper', vibe: 'cozy',
    wrapping: { style: 'wrap', color: '#e3d2b6' }, ribbon: { style: 'twine', color: '#a98a68' },
    typography: { fontFamily: 'display', fontSize: 'medium', color: '#574539', align: 'center', position: 'below', letterSpacing: 'wide' },
    animation: { style: 'fade', delay: 500, soundMood: 'lullaby' },
    giftbox: { style: 'kraft', color: '#e3d2b6', ribbonColor: '#a98a68' },
    flowers: fan([
      ['leaf', 'eucalyptus', 'blush', 28, 42, 0.95, -26],
      ['leaf', 'eucalyptus', 'blush', 72, 42, 0.95, 26],
      ['filler', 'pampas', 'grey', 23, 40, 0.95, -28],
      ['filler', 'pampas', 'wheat', 34, 34, 1.2, -12],
      ['filler', 'pampas', 'blush', 66, 34, 1.15, 12],
      ['filler', 'wheat', 'golden', 50, 30, 1.05, 3],
      ['filler', 'wheat', 'muted', 43, 32, 0.95, -8],
      ['leaf', 'twig', 'brown', 50, 54, 0.74, -6],
      ['filler', 'lagurus', 'cream', 44, 43, 1.0, -8],
      ['filler', 'lagurus', 'blush', 58, 44, 0.95, 10],
      ['filler', 'cotton', 'white', 38, 51, 0.95, -10],
      ['filler', 'cotton', 'cream', 62, 51, 0.9, 8],
      ['filler', 'craspedia', 'yellow', 30, 48, 0.8, -18],
      ['filler', 'thistle', 'silver', 71, 46, 0.85, 14],
    ]),
  }),
  P('Cottage Garden', 'Ranunculus, gerbera, dahlia and iris with willow, ruscus and billy buttons.', {
    background: 'botanical-garden', vibe: 'spring',
    wrapping: { style: 'wrap', color: '#dce7d2' }, ribbon: { style: 'ribbon', color: '#8aa87e' },
    typography: { fontFamily: 'rounded', fontSize: 'medium', color: '#4a5a44', align: 'center', position: 'below', letterSpacing: 'normal' },
    animation: { style: 'slide', delay: 300, soundMood: 'musicbox' },
    giftbox: { style: 'classic', color: '#eef3e6', ribbonColor: '#8aa87e' },
    flowers: fan([
      ['leaf', 'willow', 'sage', 30, 44, 1.05, -20],
      ['leaf', 'willow', 'sage', 70, 44, 1.05, 20],
      ['leaf', 'ruscus', 'green', 42, 50, 0.95, -10],
      ['leaf', 'ruscus', 'green', 58, 50, 0.95, 10],
      ['flower', 'daisy', 'peach', 50, 47, 0.75, 0],
      ['flower', 'ranunculus', 'blush', 50, 36, 1.15, 0],
      ['flower', 'gerbera', 'coral', 36, 42, 0.95, -12],
      ['flower', 'dahlia', 'cream', 64, 42, 0.95, 12],
      ['flower', 'iris', 'violet', 44, 30, 0.9, -6],
      ['flower', 'ranunculus', 'butter', 58, 30, 0.9, 8],
      ['flower', 'lavender', 'purple', 74, 36, 0.9, 12],
      ['flower', 'anemone', 'white', 67, 46, 0.82, 10],
      ['filler', 'craspedia', 'yellow', 30, 38, 0.7, -16],
      ['filler', 'waxflower', 'blush', 46, 46, 0.8, -4],
    ]),
  }),
  P('Elegant Ivory', 'Magnolia, orchids and ivory roses on minimal white — quiet and refined.', {
    background: 'minimalist-white', vibe: 'elegant',
    wrapping: { style: 'wrap', color: '#f1eadc' }, ribbon: { style: 'bow', color: '#b49a6c' },
    typography: { fontFamily: 'display', fontSize: 'large', color: '#3f3a35', align: 'center', position: 'below', letterSpacing: 'wide' },
    animation: { style: 'fade', delay: 700, soundMood: 'waltz' },
    giftbox: { style: 'noir', color: '#3b3632', ribbonColor: '#c9a86a' },
    flowers: fan([
      ['leaf', 'eucalyptus', 'silver', 27, 44, 1.05, -24],
      ['leaf', 'eucalyptus', 'silver', 73, 44, 1.05, 24],
      ['flower', 'magnolia', 'ivory', 50, 34, 1.3, 0],
      ['flower', 'orchid', 'white', 37, 42, 0.95, -12],
      ['flower', 'orchid', 'white', 63, 42, 0.95, 12],
      ['flower', 'rose', 'ivory', 44, 27, 0.95, -6],
      ['flower', 'rose', 'ivory', 57, 27, 0.9, 6],
      ['flower', 'ranunculus', 'ivory', 50, 23, 0.85, 0],
      ['flower', 'iris', 'white', 30, 36, 0.85, -16],
      ['leaf', 'ruscus', 'olive', 40, 50, 0.95, -10],
      ['leaf', 'ruscus', 'olive', 60, 50, 0.95, 10],
      ['filler', 'thistle', 'silver', 70, 36, 0.7, 14],
    ]),
  }),
  P('Starlit Garden', 'A twilight mix of orchids, iris, hydrangea and blue anemone in plum paper.', {
    background: 'twilight-meadow', vibe: 'whimsical',
    wrapping: { style: 'cone', color: '#5c4a70' }, ribbon: { style: 'bow', color: '#e6c27a' },
    typography: { fontFamily: 'display', fontSize: 'medium', color: '#4a3d63', align: 'center', position: 'below', letterSpacing: 'wide' },
    animation: { style: 'letters', delay: 500, soundMood: 'starlight' },
    giftbox: { style: 'parcel', color: '#4c3f61', ribbonColor: '#e6c27a' },
    flowers: fan([
      ['leaf', 'eucalyptus', 'silver', 26, 46, 1.0, -24],
      ['leaf', 'eucalyptus', 'silver', 74, 46, 1.0, 24],
      ['leaf', 'willow', 'silver', 34, 42, 0.95, -16],
      ['leaf', 'willow', 'silver', 66, 42, 0.95, 16],
      ['flower', 'orchid', 'lilac', 50, 26, 1.15, 0],
      ['flower', 'hydrangea', 'lavender', 42, 36, 1.0, -8],
      ['flower', 'hydrangea', 'lavender', 58, 36, 0.95, 8],
      ['flower', 'iris', 'violet', 36, 30, 0.9, -12],
      ['flower', 'anemone', 'blue', 64, 30, 0.85, 10],
      ['flower', 'rose', 'mauve', 50, 42, 0.9, 0],
      ['filler', 'statice', 'blue', 42, 47, 0.78, -4],
      ['filler', 'statice', 'blue', 58, 47, 0.78, 4],
      ['filler', 'thistle', 'purple', 72, 44, 0.75, 16],
    ]),
  }),
  P('Market Basket', 'Sunflower, gerbera, daisies and wheat in a wicker basket.', {
    background: 'sage-green', vibe: 'spring',
    wrapping: { style: 'basket', color: '#c99a6a' }, ribbon: { style: 'twine', color: '#8a6a44' },
    typography: { fontFamily: 'rounded', fontSize: 'medium', color: '#4a5a44', align: 'center', position: 'below', letterSpacing: 'normal' },
    animation: { style: 'slide', delay: 300, soundMood: 'playful' },
    giftbox: { style: 'kraft', color: '#c99a6c', ribbonColor: '#8a6a44' },
    flowers: fan([
      ['leaf', 'palm', 'sage', 24, 42, 0.95, -26],
      ['leaf', 'palm', 'sage', 76, 42, 0.95, 26],
      ['leaf', 'fern', 'green', 34, 46, 0.95, -14],
      ['leaf', 'fern', 'green', 66, 46, 0.95, 14],
      ['flower', 'sunflower', 'golden', 50, 32, 1.25, 0],
      ['flower', 'gerbera', 'yellow', 36, 38, 0.95, -10],
      ['flower', 'gerbera', 'coral', 64, 38, 0.95, 10],
      ['flower', 'daisy', 'white', 43, 26, 0.85, -6],
      ['flower', 'daisy', 'peach', 57, 26, 0.85, 6],
      ['filler', 'wheat', 'golden', 30, 35, 0.9, -18],
      ['filler', 'wheat', 'golden', 70, 35, 0.9, 18],
      ['filler', 'craspedia', 'yellow', 44, 43, 0.66, -4],
      ['filler', 'craspedia', 'yellow', 56, 43, 0.66, 4],
    ]),
  }),
  P('Peach Sunset', 'Apricot gerbera, ranunculus and dahlia with golden foliage.', {
    background: 'peach-gradient', vibe: 'cute',
    wrapping: { style: 'wrap', color: '#f9d8c0' }, ribbon: { style: 'bow', color: '#e08a6f' },
    typography: { fontFamily: 'rounded', fontSize: 'medium', color: '#7a4f3c', align: 'center', position: 'below', letterSpacing: 'normal' },
    animation: { style: 'float', delay: 400, soundMood: 'musicbox' },
    giftbox: { style: 'classic', color: '#fbe3cf', ribbonColor: '#e08a6f' },
    flowers: fan([
      ['leaf', 'fern', 'golden', 28, 46, 1.05, -26],
      ['leaf', 'fern', 'golden', 72, 46, 1.05, 26],
      ['flower', 'gerbera', 'coral', 50, 32, 1.2, 0],
      ['flower', 'ranunculus', 'coral', 38, 40, 1.0, -10],
      ['flower', 'ranunculus', 'butter', 62, 40, 0.95, 10],
      ['flower', 'tulip', 'peach', 44, 26, 0.95, -6],
      ['flower', 'tulip', 'coral', 57, 26, 0.9, 6],
      ['flower', 'dahlia', 'peach', 30, 36, 0.85, -16],
      ['flower', 'rose', 'coral', 70, 36, 0.85, 16],
      ['filler', 'statice', 'apricot', 40, 46, 0.75, -6],
      ['filler', 'statice', 'apricot', 60, 46, 0.75, 6],
      ['filler', 'craspedia', 'yellow', 50, 44, 0.65, 0],
    ]),
  }),
  P('Berry Bloom', 'Dahlias, berries and deep red roses in a rosy paper wrap.', {
    background: 'soft-floral', vibe: 'romantic',
    wrapping: { style: 'wrap', color: '#ead0d6' }, ribbon: { style: 'ribbon', color: '#a8465f' },
    typography: { fontFamily: 'display', fontSize: 'medium', color: '#5a2f3c', align: 'center', position: 'below', letterSpacing: 'wide' },
    animation: { style: 'fade', delay: 500, soundMood: 'lullaby' },
    giftbox: { style: 'slim', color: '#e7c3cc', ribbonColor: '#a8465f' },
    flowers: fan([
      ['leaf', 'eucalyptus', 'blush', 27, 46, 1.05, -24],
      ['leaf', 'eucalyptus', 'blush', 73, 46, 1.05, 24],
      ['flower', 'dahlia', 'berry', 50, 32, 1.25, 0],
      ['flower', 'peony', 'berry', 37, 38, 1.0, -12],
      ['flower', 'peony', 'pink', 63, 38, 0.95, 12],
      ['flower', 'rose', 'red', 44, 26, 0.95, -6],
      ['flower', 'rose', 'mauve', 57, 26, 0.95, 6],
      ['flower', 'carnation', 'red', 31, 34, 0.85, -16],
      ['flower', 'anemone', 'red', 69, 34, 0.82, 16],
      ['flower', 'cosmos', 'chocolate', 40, 44, 0.78, -8],
      ['flower', 'cosmos', 'chocolate', 60, 44, 0.78, 8],
      ['filler', 'waxflower', 'pink', 50, 44, 0.7, 0],
      ['filler', 'statice', 'apricot', 50, 22, 0.7, 0],
    ]),
  }),
  P('Kitchen Table', 'A loose jam-jar handful — daisies, lavender and wheat, no wrapping.', {
    background: 'cream-paper', vibe: 'cozy',
    wrapping: { style: 'none', color: '#e3d2b6' }, ribbon: { style: 'twine', color: '#b0785a' },
    typography: { fontFamily: 'hand', fontSize: 'large', color: '#4f4136', align: 'center', position: 'below', letterSpacing: 'normal' },
    animation: { style: 'handwritten', delay: 500, soundMood: 'lullaby' },
    giftbox: { style: 'kraft', color: '#d8c3a4', ribbonColor: '#b0785a' },
    flowers: fan([
      ['leaf', 'olive', 'muted', 29, 45, 0.95, -20],
      ['leaf', 'olive', 'muted', 71, 45, 0.95, 20],
      ['leaf', 'sage-leaf', 'soft', 39, 50, 0.9, -8],
      ['leaf', 'sage-leaf', 'soft', 61, 50, 0.9, 8],
      ['flower', 'daisy', 'white', 50, 38, 1.15, 0],
      ['flower', 'cosmos', 'pink', 37, 42, 0.9, -12],
      ['flower', 'cosmos', 'white', 63, 42, 0.9, 12],
      ['flower', 'lavender', 'purple', 31, 34, 0.85, -18],
      ['flower', 'lavender', 'pink', 69, 34, 0.85, 18],
      ['filler', 'wheat', 'golden', 44, 29, 0.85, -4],
      ['filler', 'lagurus', 'cream', 56, 29, 0.8, 6],
      ['filler', 'statice', 'cream', 43, 47, 0.75, -4],
      ['filler', 'statice', 'cream', 57, 47, 0.75, 4],
      ['filler', 'thistle', 'blue', 50, 44, 0.78, 0],
    ]),
  }),
  P('Golden Hour', 'Rust sunflower, amber iris, plum dahlia and wheat in warm honey paper.', {
    background: 'vintage-paper', vibe: 'cozy',
    wrapping: { style: 'wrap', color: '#e8c79a' }, ribbon: { style: 'bow', color: '#b9763f' },
    typography: { fontFamily: 'display', fontSize: 'medium', color: '#5a4330', align: 'center', position: 'below', letterSpacing: 'wide' },
    animation: { style: 'fade', delay: 500, soundMood: 'waltz' },
    giftbox: { style: 'classic', color: '#f3dcb8', ribbonColor: '#b9763f' },
    flowers: fan([
      ['leaf', 'fern', 'golden', 26, 46, 1.05, -26],
      ['leaf', 'fern', 'golden', 74, 46, 1.05, 26],
      ['leaf', 'twig', 'cherry', 50, 48, 0.8, -6],
      ['flower', 'sunflower', 'rust', 50, 32, 1.25, 0],
      ['flower', 'dahlia', 'plum', 36, 40, 0.95, -10],
      ['flower', 'dahlia', 'peach', 64, 40, 0.95, 10],
      ['flower', 'iris', 'amber', 44, 26, 0.9, -6],
      ['flower', 'gerbera', 'yellow', 57, 26, 0.88, 6],
      ['filler', 'wheat', 'golden', 30, 34, 0.85, -16],
      ['filler', 'wheat', 'golden', 70, 34, 0.85, 16],
      ['filler', 'craspedia', 'yellow', 41, 45, 0.66, -6],
      ['filler', 'craspedia', 'yellow', 59, 45, 0.66, 6],
      ['filler', 'statice', 'apricot', 48, 22, 0.7, 0],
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
