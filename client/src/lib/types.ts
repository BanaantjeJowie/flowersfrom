// Shared client types mirroring the server catalog / API contracts.

export interface FlowerColors {
  primary: string;
  secondary: string;
  accent: string;
  center: string;
}

export interface FlowerVariant {
  key: string;
  label: string;
  colors: FlowerColors;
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
    colors: string[];
    angle?: number;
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

export interface Preset {
  id: number;
  name: string;
  description: string | null;
  config: Record<string, any>;
  isBuiltin?: boolean;
  is_builtin?: boolean;
  createdAt?: string;
}

export interface Catalog {
  flowers: FlowerType[];
  backgrounds: BackgroundDef[];
  vibes: VibeDef[];
  presets: Preset[];
}

export interface FlowerPlacement {
  kind: 'flower' | 'leaf' | 'filler';
  flower: string;
  variant: string;
  x: number; // 0-100 (% of canvas width)
  y: number; // 0-100 (% of canvas height)
  scale: number; // 0.3 - 3
  rotation: number; // -180..180
  zIndex: number;
  stem?: boolean;
}

export interface TypographyConfig {
  fontFamily: 'display' | 'body' | 'hand' | 'rounded';
  fontSize: 'small' | 'medium' | 'large' | 'xlarge';
  color: string;
  align: 'left' | 'center' | 'right';
  position: 'below' | 'over';
  letterSpacing: 'normal' | 'wide';
}

export type SoundMood = 'musicbox' | 'lullaby' | 'waltz' | 'starlight' | 'playful';

export interface AnimationConfig {
  style: 'fade' | 'typewriter' | 'float' | 'letters' | 'slide' | 'handwritten';
  delay: number; // ms 0-10000
  /** opening sounds + music loop on the gift page (undefined = on) */
  sound?: boolean;
  /** sound world: music key/loop/timbre + matching effect pitches (undefined = musicbox) */
  soundMood?: SoundMood;
}

export type GiftboxStyle = 'classic' | 'round' | 'slim' | 'kraft' | 'noir' | 'parcel';

export interface GiftboxConfig {
  style: GiftboxStyle;
  color: string;       // box paper
  ribbonColor: string; // ribbon / bow on the box
}

export interface BouquetDraft {
  title: string;
  recipientName: string;
  senderName: string;
  mainMessage: string;
  secondaryMessage: string;
  signature: string;
  backgroundKey: string;
  vibeKey: string;
  wrapping: { style: 'cone' | 'wrap' | 'basket' | 'none'; color: string };
  ribbon: { style: 'bow' | 'ribbon' | 'twine' | 'none'; color: string };
  typography: TypographyConfig;
  animation: AnimationConfig;
  giftbox: GiftboxConfig;
  flowers: FlowerPlacement[];
}

export interface BouquetSummary {
  id: number;
  title: string;
  recipientName: string;
  senderName: string;
  backgroundKey: string;
  vibeKey: string;
  wrappingStyle: string;
  wrappingColor: string;
  ribbonStyle: string;
  ribbonColor: string;
  createdAt: string;
  updatedAt: string;
  published: boolean;
  activePublications: number;
  flowerCount: number;
  preview: Array<{ kind: string; flower: string; variant: string; x: number; y: number; scale: number; rotation: number; zIndex: number }>;
}

export interface BouquetDetail extends BouquetSummary {
  mainMessage: string;
  secondaryMessage: string;
  signature: string;
  wrapping: { style: string; color: string };
  ribbon: { style: string; color: string };
  typography: TypographyConfig;
  animation: AnimationConfig;
  giftbox?: GiftboxConfig | null;
  flowers: Array<FlowerPlacement & { variant?: string }>;
  publications: Array<{ token: string; url: string; publishedAt: string; revoked: boolean }>;
}

/** The immutable snapshot served to gift recipients. */
export interface GiftSnapshot {
  version: 1;
  title: string;
  recipientName: string;
  senderName: string;
  mainMessage: string;
  secondaryMessage: string;
  signature: string;
  background: { key: string; name: string; config: BackgroundDef['config'] };
  vibe: { key: string; name: string; config: VibeDef['config'] };
  wrapping: { style: string; color: string };
  ribbon: { style: string; color: string };
  typography: TypographyConfig;
  animation: AnimationConfig;
  giftbox?: GiftboxConfig | null;
  flowers: Array<FlowerPlacement & { colors: FlowerColors }>;
}

// ---- accounts & invites ----

export type AccountRole = 'owner' | 'member';

export interface UserSummary {
  id: number;
  username: string;
  role: AccountRole;
  isActive: boolean;
  createdAt: string;
}

export interface Invite {
  id: number;
  token: string;
  url: string;
  note: string;
  status: 'pending' | 'accepted' | 'revoked' | 'expired';
  createdAt: string;
  expiresAt: string;
  acceptedAt: string | null;
  acceptedBy: string | null;
}

export interface InviteInfo {
  valid: boolean;
  status?: 'pending' | 'accepted' | 'revoked' | 'expired';
  note?: string | null;
  expiresAt?: string;
}
