// Builds the immutable published snapshot for a bouquet.
// The snapshot is a fully self-contained description of the gift experience:
// text, composition (with resolved flower colors), background, vibe and
// animation configuration. Once written to a publication row it is never mutated.

import { randomBytes } from 'node:crypto';
import { query } from './db.js';

export interface SnapshotFlower {
  kind: string;
  flower: string;
  variant: string;
  colors: { primary: string; secondary: string; accent: string; center: string };
  x: number; y: number; scale: number; rotation: number; zIndex: number;
  stem: boolean;
}

export interface GiftSnapshot {
  version: 1;
  title: string;
  recipientName: string;
  senderName: string;
  mainMessage: string;
  secondaryMessage: string;
  signature: string;
  background: { key: string; name: string; config: Record<string, unknown> };
  vibe: { key: string; name: string; config: Record<string, unknown> };
  wrapping: { style: string; color: string };
  ribbon: { style: string; color: string };
  typography: Record<string, unknown>;
  animation: Record<string, unknown>;
  /** chosen gift box: { style, color, ribbonColor }; null/absent = legacy classic look */
  giftbox?: { style: string; color: string; ribbonColor: string } | null;
  flowers: SnapshotFlower[];
}

export async function buildSnapshot(bouquetId: number): Promise<GiftSnapshot> {
  const bRes = await query(
    `SELECT b.*, bg.key AS bg_key, bg.name AS bg_name, bg.config AS bg_config,
            vb.key AS vibe_key, vb.name AS vibe_name, vb.config AS vibe_config
     FROM bouquets b
     JOIN backgrounds bg ON bg.key = b.background_key
     JOIN vibes vb ON vb.key = b.vibe_key
     WHERE b.id = $1`,
    [bouquetId],
  );
  if (bRes.rows.length === 0) throw new Error(`bouquet ${bouquetId} not found`);
  const b = bRes.rows[0];

  const fRes = await query(
    `SELECT bf.kind, bf.flower_key, bf.color_variant, bf.x, bf.y, bf.scale, bf.rotation, bf.z_index, bf.stem,
            ft.variants
     FROM bouquet_flowers bf
     JOIN flower_types ft ON ft.key = bf.flower_key
     WHERE bf.bouquet_id = $1
     ORDER BY bf.sort_order, bf.id`,
    [bouquetId],
  );

  const flowers: SnapshotFlower[] = fRes.rows.map((r: any) => {
    const variants: any[] = r.variants;
    const found = variants.find((v) => v.key === r.color_variant) ?? variants[0];
    return {
      kind: r.kind,
      flower: r.flower_key,
      variant: found?.key ?? '',
      colors: found?.colors ?? { primary: '#e8a7b0', secondary: '#d98d99', accent: '#f4c9cf', center: '#e8b64c' },
      x: r.x, y: r.y, scale: r.scale, rotation: r.rotation, zIndex: r.z_index, stem: Boolean(r.stem),
    };
  });

  return {
    version: 1,
    title: b.title,
    recipientName: b.recipient_name,
    senderName: b.sender_name,
    mainMessage: b.main_message,
    secondaryMessage: b.secondary_message,
    signature: b.signature,
    background: { key: b.bg_key, name: b.bg_name, config: b.bg_config },
    vibe: { key: b.vibe_key, name: b.vibe_name, config: b.vibe_config },
    wrapping: b.wrapping,
    ribbon: b.ribbon,
    typography: b.typography,
    animation: b.animation,
    giftbox: b.giftbox ?? null,
    flowers,
  };
}

export function newPublicToken(): string {
  // 32 crypto-random bytes → URL-safe, unguessable token
  return randomBytes(32).toString('base64url');
}
