import { z } from 'zod';

export const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'must be a 6-digit hex color');

export const flowerPlacementSchema = z.object({
  kind: z.enum(['flower', 'leaf', 'filler']),
  flower: z.string().min(1).max(40),
  variant: z.string().max(40),
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  scale: z.number().min(0.3).max(3),
  rotation: z.number().min(-180).max(180),
  zIndex: z.number().int().min(0).max(200),
  stem: z.boolean().optional().default(false),
});

export const typographySchema = z.object({
  fontFamily: z.enum(['display', 'body', 'hand', 'rounded']),
  fontSize: z.enum(['small', 'medium', 'large', 'xlarge']),
  color: hexColor,
  align: z.enum(['left', 'center', 'right']),
  position: z.enum(['below', 'over']),
  letterSpacing: z.enum(['normal', 'wide']),
});

export const animationSchema = z.object({
  style: z.enum(['fade', 'typewriter', 'float', 'letters', 'slide', 'handwritten']),
  delay: z.number().int().min(0).max(10000),
  /** play the little opening sounds + music loop on the gift page (default: true) */
  sound: z.boolean().optional(),
  /** which sound world (music key/loop/timbre + matching effects), default 'musicbox' */
  soundMood: z.enum(['musicbox', 'lullaby', 'waltz', 'starlight', 'playful']).optional(),
});

export const GIFTBOX_STYLES = ['classic', 'round', 'slim', 'kraft', 'noir', 'parcel'] as const;

export const giftboxSchema = z.object({
  style: z.enum(GIFTBOX_STYLES),
  color: hexColor,
  ribbonColor: hexColor,
});

export const bouquetSchema = z.object({
  title: z.string().min(1).max(120),
  recipientName: z.string().max(80).default(''),
  senderName: z.string().max(80).default(''),
  mainMessage: z.string().max(2000).default(''),
  secondaryMessage: z.string().max(500).default(''),
  signature: z.string().max(80).default(''),
  backgroundKey: z.string().min(1).max(40),
  vibeKey: z.string().min(1).max(40),
  wrapping: z.object({ style: z.enum(['none', 'cone', 'wrap', 'basket']), color: hexColor }),
  ribbon: z.object({ style: z.enum(['none', 'bow', 'ribbon', 'twine']), color: hexColor }),
  typography: typographySchema,
  animation: animationSchema,
  giftbox: giftboxSchema.nullable().optional(),
  flowers: z.array(flowerPlacementSchema).max(80),
});

export const loginSchema = z.object({
  username: z.string().min(1).max(60),
  password: z.string().min(1).max(200),
});

export const usernameSchema = z.string().min(3).max(40).regex(/^[a-zA-Z0-9_.-]+$/, 'letters, numbers, _ . - only');
export const newPasswordSchema = z.string().min(10).max(200);

export const setupSchema = z.object({
  username: usernameSchema,
  password: newPasswordSchema,
  setupToken: z.string().min(1),
});

export const registerSchema = z.object({
  token: z.string().min(10).max(120),
  username: usernameSchema,
  password: newPasswordSchema,
});

export const accountSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  username: usernameSchema.optional(),
  newPassword: newPasswordSchema.optional(),
});

export const inviteCreateSchema = z.object({
  note: z.string().max(120).optional().default(''),
  expiresInDays: z.number().int().min(1).max(30).optional().default(7),
});

export const saveAsPresetSchema = z.object({
  name: z.string().min(1).max(60),
  description: z.string().max(300).optional(),
});

export type BouquetInput = z.infer<typeof bouquetSchema>;
export type FlowerPlacement = z.infer<typeof flowerPlacementSchema>;
