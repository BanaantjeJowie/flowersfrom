import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { config } from './config.js';
import { query } from './db.js';
import { randomBytes } from 'node:crypto';
import {
  requireAuth, requireOwner, verifyPassword, countAdmins, createAdmin, findByUsername, findUserById,
  setPassword, setUsername,
} from './auth.js';
import {
  bouquetSchema, loginSchema, setupSchema, saveAsPresetSchema, registerSchema, accountSchema,
  inviteCreateSchema,
} from './validation.js';
import { buildSnapshot, newPublicToken } from './snapshot.js';
import { seedCatalog } from './catalog.js';

export const api = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'too many attempts, try again later' },
});

const giftLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
});

// ---------------------------------------------------------------- health

api.get('/health', async (_req, res) => {
  try {
    await query('SELECT 1');
    res.json({ status: 'ok', db: 'up' });
  } catch {
    res.status(503).json({ status: 'degraded', db: 'down' });
  }
});

// ---------------------------------------------------------------- auth

api.post('/auth/setup', loginLimiter, async (req, res) => {
  const parsed = setupSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'invalid input', details: parsed.error.flatten() }); return; }
  const { username, password, setupToken } = parsed.data;

  if (!config.ADMIN_SETUP_TOKEN) {
    res.status(403).json({ error: 'admin setup is disabled (ADMIN_SETUP_TOKEN not configured)' });
    return;
  }
  if (setupToken !== config.ADMIN_SETUP_TOKEN) {
    res.status(403).json({ error: 'invalid setup token' });
    return;
  }
  if (await countAdmins() > 0) {
    res.status(409).json({ error: 'an administrator already exists' });
    return;
  }
  const id = await createAdmin(username, password, 'owner');
  req.session.userId = id;
  req.session.username = username;
  req.session.role = 'owner';
  res.status(201).json({ ok: true, username, role: 'owner' });
});

api.post('/auth/login', loginLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'invalid input' }); return; }
  const user = await findByUsername(parsed.data.username);
  if (!user || !user.is_active || !verifyPassword(parsed.data.password, user.password_hash)) {
    res.status(401).json({ error: 'invalid username or password' });
    return;
  }
  req.session.userId = user.id;
  req.session.username = user.username;
  req.session.role = user.role;
  res.json({ ok: true, username: user.username, role: user.role });
});

/** Register through an invite link (public — the invite token is the authorisation). */
api.post('/auth/register', loginLimiter, async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'invalid input', details: parsed.error.flatten() }); return; }
  const { token, username, password } = parsed.data;

  const inv = await query(
    `SELECT * FROM invites WHERE token = $1 AND accepted_at IS NULL AND revoked_at IS NULL AND expires_at > now()`,
    [token],
  );
  if (inv.rows.length === 0) {
    res.status(410).json({ error: 'this invite is no longer valid' });
    return;
  }
  if (await findByUsername(username)) {
    res.status(409).json({ error: 'that username is taken' });
    return;
  }
  const role = inv.rows[0].role === 'owner' ? 'member' : inv.rows[0].role;
  const id = await createAdmin(username, password, role);
  // mark accepted (only if still unclaimed — races resolve to a single winner)
  const claim = await query(
    'UPDATE invites SET accepted_at = now(), accepted_by = $2 WHERE id = $1 AND accepted_at IS NULL AND revoked_at IS NULL',
    [inv.rows[0].id, id],
  );
  if (!claim.rowCount) {
    await query('DELETE FROM admin_users WHERE id = $1', [id]);
    res.status(410).json({ error: 'this invite is no longer valid' });
    return;
  }
  req.session.userId = id;
  req.session.username = username;
  req.session.role = role;
  res.status(201).json({ ok: true, username, role });
});

api.post('/auth/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('ffsid');
    res.json({ ok: true });
  });
});

api.get('/auth/me', async (req, res) => {
  if (!req.session.userId) { res.status(401).json({ authenticated: false }); return; }
  const user = await findUserById(req.session.userId);
  if (!user || !user.is_active) { res.status(401).json({ authenticated: false }); return; }
  res.json({ authenticated: true, username: user.username, role: user.role });
});

api.get('/auth/status', async (_req, res) => {
  try {
    const hasAdmin = (await countAdmins()) > 0;
    res.json({ hasAdmin });
  } catch {
    res.json({ hasAdmin: true });
  }
});

/** Account settings: change own username and/or password (current password required). */
api.patch('/auth/account', requireAuth, async (req, res) => {
  const body = accountSchema.safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: 'invalid input', details: body.error.flatten() }); return; }
  const me = await findUserById(req.user!.id);
  if (!me || !verifyPassword(body.data.currentPassword, me.password_hash)) {
    res.status(403).json({ error: 'current password is incorrect' });
    return;
  }
  const changes: string[] = [];
  if (body.data.username && body.data.username !== me.username) {
    const taken = await findByUsername(body.data.username);
    if (taken) { res.status(409).json({ error: 'that username is taken' }); return; }
    await setUsername(me.id, body.data.username);
    req.session.username = body.data.username;
    changes.push('username');
  }
  if (body.data.newPassword) {
    await setPassword(me.id, body.data.newPassword);
    changes.push('password');
  }
  if (changes.length === 0) { res.status(400).json({ error: 'nothing to change' }); return; }
  res.json({ ok: true, username: req.session.username, role: me.role, changed: changes });
});

// keep the old endpoint as an alias (password only)
api.post('/auth/password', requireAuth, async (req, res) => {
  const body = z.object({ currentPassword: z.string(), newPassword: z.string().min(10) }).safeParse(req.body);
  if (!body.success) { res.status(400).json({ error: 'invalid input' }); return; }
  const me = await findUserById(req.user!.id);
  if (!me || !verifyPassword(body.data.currentPassword, me.password_hash)) {
    res.status(403).json({ error: 'current password is incorrect' });
    return;
  }
  await setPassword(me.id, body.data.newPassword);
  res.json({ ok: true });
});

// ---------------------------------------------------------------- users (owner)

api.get('/users', requireAuth, requireOwner, async (_req, res) => {
  const { rows } = await query(
    'SELECT id, username, role, is_active, created_at FROM admin_users ORDER BY (role = \'owner\') DESC, created_at ASC',
  );
  res.json(rows.map((r: any) => ({ id: r.id, username: r.username, role: r.role, isActive: r.is_active, createdAt: r.created_at })));
});

api.delete('/users/:id', requireAuth, requireOwner, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) { res.status(400).json({ error: 'invalid id' }); return; }
  if (id === req.user!.id) { res.status(400).json({ error: 'you cannot remove your own account' }); return; }
  const target = await findUserById(id);
  if (!target) { res.status(404).json({ error: 'user not found' }); return; }
  if (target.role === 'owner') { res.status(400).json({ error: 'the owner account cannot be removed' }); return; }
  await query('DELETE FROM admin_users WHERE id = $1', [id]);
  // drop that user's sessions so they are signed out immediately
  await query("DELETE FROM sessions WHERE sess->>'userId' = $1", [String(id)]).catch(() => undefined);
  res.json({ ok: true });
});

// ---------------------------------------------------------------- invites (owner)

function inviteStatus(r: any): 'pending' | 'accepted' | 'revoked' | 'expired' {
  if (r.accepted_at) return 'accepted';
  if (r.revoked_at) return 'revoked';
  if (new Date(r.expires_at).getTime() < Date.now()) return 'expired';
  return 'pending';
}

function inviteView(r: any) {
  return {
    id: r.id,
    token: r.token,
    url: `${config.PUBLIC_BASE_URL}/register?invite=${r.token}`,
    note: r.note,
    status: inviteStatus(r),
    createdAt: r.created_at,
    expiresAt: r.expires_at,
    acceptedAt: r.accepted_at,
    acceptedBy: r.accepted_username ?? null,
  };
}

api.get('/invites', requireAuth, requireOwner, async (_req, res) => {
  const { rows } = await query(
    `SELECT i.*, u.username AS accepted_username
     FROM invites i LEFT JOIN admin_users u ON u.id = i.accepted_by
     ORDER BY i.created_at DESC LIMIT 100`,
  );
  res.json(rows.map(inviteView));
});

api.post('/invites', requireAuth, requireOwner, async (req, res) => {
  const parsed = inviteCreateSchema.safeParse(req.body ?? {});
  if (!parsed.success) { res.status(400).json({ error: 'invalid input', details: parsed.error.flatten() }); return; }
  const token = randomBytes(24).toString('base64url');
  const { rows } = await query(
    `INSERT INTO invites (token, note, created_by, expires_at)
     VALUES ($1, $2, $3, now() + ($4 * interval '1 day'))
     RETURNING *`,
    [token, parsed.data.note ?? '', req.user!.id, parsed.data.expiresInDays],
  );
  res.status(201).json(inviteView(rows[0]));
});

api.post('/invites/:id/revoke', requireAuth, requireOwner, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) { res.status(400).json({ error: 'invalid id' }); return; }
  const { rowCount } = await query(
    'UPDATE invites SET revoked_at = now() WHERE id = $1 AND accepted_at IS NULL AND revoked_at IS NULL',
    [id],
  );
  if (!rowCount) { res.status(404).json({ error: 'no pending invite with that id' }); return; }
  res.json({ ok: true });
});

/** Public: check whether an invite token is still usable (for the register page). */
api.get('/invites/:token', async (req, res) => {
  const token = String(req.params.token);
  if (!/^[A-Za-z0-9_-]{20,100}$/.test(token)) { res.status(404).json({ valid: false }); return; }
  const { rows } = await query('SELECT * FROM invites WHERE token = $1', [token]);
  if (rows.length === 0) { res.json({ valid: false }); return; }
  const r = rows[0];
  const status = inviteStatus(r);
  res.json({ valid: status === 'pending', status, note: r.note || null, expiresAt: r.expires_at });
});

// ---------------------------------------------------------------- catalog

api.get('/catalog', requireAuth, async (_req, res) => {
  const [flowers, backgrounds, vibes, presets] = await Promise.all([
    query('SELECT key, name, category, variants, sort_order FROM flower_types ORDER BY sort_order, key'),
    query('SELECT key, name, config, sort_order FROM backgrounds ORDER BY sort_order, key'),
    query('SELECT key, name, config, sort_order FROM vibes ORDER BY sort_order, key'),
    query('SELECT id, name, description, config, is_builtin FROM presets ORDER BY is_builtin DESC, name'),
  ]);
  res.json({ flowers: flowers.rows, backgrounds: backgrounds.rows, vibes: vibes.rows, presets: presets.rows });
});

// ---------------------------------------------------------------- bouquets

function bouquetSummary(row: any) {
  return {
    id: row.id,
    title: row.title,
    recipientName: row.recipient_name,
    senderName: row.sender_name,
    backgroundKey: row.background_key,
    vibeKey: row.vibe_key,
    wrappingStyle: row.wrapping?.style ?? 'cone',
    wrappingColor: row.wrapping?.color ?? '#e9c9cd',
    ribbonStyle: row.ribbon?.style ?? 'bow',
    ribbonColor: row.ribbon?.color ?? '#c9747f',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    published: Number(row.published_count) > 0,
    activePublications: Number(row.published_count),
    flowerCount: Number(row.flower_count),
    preview: Array.isArray(row.preview) ? row.preview : [],
  };
}

api.get('/bouquets', requireAuth, async (req, res) => {
  const search = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const status = typeof req.query.status === 'string' ? req.query.status : '';
  const params: any[] = [];
  let where = 'WHERE TRUE';
  if (search) {
    params.push(`%${search}%`);
    where += ` AND (b.title ILIKE $${params.length} OR b.recipient_name ILIKE $${params.length})`;
  }
  if (status === 'published') where += ' AND pub.cnt > 0';
  if (status === 'draft') where += ' AND pub.cnt = 0';
  const { rows } = await query(
    `SELECT b.*, pub.cnt AS published_count,
       (SELECT COUNT(*) FROM bouquet_flowers bf WHERE bf.bouquet_id = b.id) AS flower_count,
       (SELECT COALESCE(json_agg(json_build_object(
          'kind', bf.kind, 'flower', bf.flower_key, 'variant', bf.color_variant,
          'x', bf.x, 'y', bf.y, 'scale', bf.scale, 'rotation', bf.rotation, 'zIndex', bf.z_index, 'stem', bf.stem
        ) ORDER BY bf.z_index), '[]'::json)
        FROM bouquet_flowers bf WHERE bf.bouquet_id = b.id) AS preview
     FROM bouquets b
     LEFT JOIN LATERAL (
       SELECT COUNT(*) AS cnt FROM publications p WHERE p.bouquet_id = b.id AND p.revoked_at IS NULL
     ) pub ON TRUE
     ${where}
     ORDER BY b.updated_at DESC`,
    params,
  );
  res.json(rows.map(bouquetSummary));
});

api.get('/bouquets/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) { res.status(400).json({ error: 'invalid id' }); return; }
  const { rows } = await query(
    `SELECT b.*,
       (SELECT COUNT(*) FROM publications p WHERE p.bouquet_id = b.id AND p.revoked_at IS NULL) AS published_count
     FROM bouquets b WHERE b.id = $1`,
    [id],
  );
  if (rows.length === 0) { res.status(404).json({ error: 'bouquet not found' }); return; }
  const flowers = await query(
    `SELECT kind, flower_key, color_variant, x, y, scale, rotation, z_index, stem, sort_order
     FROM bouquet_flowers WHERE bouquet_id = $1 ORDER BY sort_order, id`,
    [id],
  );
  const pubs = await query(
    `SELECT token, published_at, revoked_at FROM publications WHERE bouquet_id = $1 ORDER BY published_at DESC`,
    [id],
  );
  res.json({
    ...bouquetSummary(rows[0]),
    mainMessage: rows[0].main_message,
    secondaryMessage: rows[0].secondary_message,
    signature: rows[0].signature,
    wrapping: rows[0].wrapping,
    ribbon: rows[0].ribbon,
    typography: rows[0].typography,
    animation: rows[0].animation,
    giftbox: rows[0].giftbox ?? null,
    flowers: flowers.rows.map((f: any) => ({
      kind: f.kind, flower: f.flower_key, variant: f.color_variant,
      x: f.x, y: f.y, scale: f.scale, rotation: f.rotation, zIndex: f.z_index, stem: Boolean(f.stem),
    })),
    publications: pubs.rows.map((p: any) => ({
      token: p.token,
      url: `${config.PUBLIC_BASE_URL}/gift/${p.token}`,
      publishedAt: p.published_at,
      revoked: Boolean(p.revoked_at),
    })),
  });
});

async function writeBouquet(client: { query: (s: string, p?: any[]) => Promise<any> }, id: number | null, data: any, userId: number) {
  const flowers = data.flowers;
  if (id === null) {
    const { rows } = await client.query(
      `INSERT INTO bouquets (title, recipient_name, sender_name, main_message, secondary_message, signature,
        background_key, vibe_key, wrapping, ribbon, typography, animation, created_by, giftbox)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING id`,
      [data.title, data.recipientName, data.senderName, data.mainMessage, data.secondaryMessage, data.signature,
       data.backgroundKey, data.vibeKey, JSON.stringify(data.wrapping), JSON.stringify(data.ribbon),
       JSON.stringify(data.typography), JSON.stringify(data.animation), userId,
       data.giftbox ? JSON.stringify(data.giftbox) : null],
    );
    id = rows[0].id;
  } else {
    await client.query(
      `UPDATE bouquets SET title=$2, recipient_name=$3, sender_name=$4, main_message=$5, secondary_message=$6,
        signature=$7, background_key=$8, vibe_key=$9, wrapping=$10, ribbon=$11, typography=$12, animation=$13,
        giftbox=$14, updated_at=now() WHERE id=$1`,
      [id, data.title, data.recipientName, data.senderName, data.mainMessage, data.secondaryMessage, data.signature,
       data.backgroundKey, data.vibeKey, JSON.stringify(data.wrapping), JSON.stringify(data.ribbon),
       JSON.stringify(data.typography), JSON.stringify(data.animation),
       data.giftbox ? JSON.stringify(data.giftbox) : null],
    );
    await client.query('DELETE FROM bouquet_flowers WHERE bouquet_id = $1', [id]);
  }
  for (let i = 0; i < flowers.length; i++) {
    const f = flowers[i];
    await client.query(
      `INSERT INTO bouquet_flowers (bouquet_id, sort_order, kind, flower_key, color_variant, x, y, scale, rotation, z_index, stem)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [id, i, f.kind, f.flower, f.variant, f.x, f.y, f.scale, f.rotation, f.zIndex, Boolean(f.stem)],
    );
  }
  return id as number;
}

api.post('/bouquets', requireAuth, async (req, res) => {
  const parsed = bouquetSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'invalid input', details: parsed.error.flatten() }); return; }
  const { rows } = await query('SELECT key FROM backgrounds'); const bgKeys = new Set(rows.map((r: any) => r.key));
  const vRows = await query('SELECT key FROM vibes'); const vibeKeys = new Set(vRows.rows.map((r: any) => r.key));
  if (!bgKeys.has(parsed.data.backgroundKey)) { res.status(400).json({ error: 'unknown background' }); return; }
  if (!vibeKeys.has(parsed.data.vibeKey)) { res.status(400).json({ error: 'unknown vibe' }); return; }
  const id = await writeBouquet({ query: (s, p) => query(s, p) }, null, parsed.data, req.session.userId!);
  res.status(201).json({ id });
});

api.put('/bouquets/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) { res.status(400).json({ error: 'invalid id' }); return; }
  const parsed = bouquetSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'invalid input', details: parsed.error.flatten() }); return; }
  const exists = await query('SELECT id FROM bouquets WHERE id = $1', [id]);
  if (exists.rows.length === 0) { res.status(404).json({ error: 'bouquet not found' }); return; }
  const { rows } = await query('SELECT key FROM backgrounds'); const bgKeys = new Set(rows.map((r: any) => r.key));
  const vRows = await query('SELECT key FROM vibes'); const vibeKeys = new Set(vRows.rows.map((r: any) => r.key));
  if (!bgKeys.has(parsed.data.backgroundKey)) { res.status(400).json({ error: 'unknown background' }); return; }
  if (!vibeKeys.has(parsed.data.vibeKey)) { res.status(400).json({ error: 'unknown vibe' }); return; }
  await writeBouquet({ query: (s, p) => query(s, p) }, id, parsed.data, req.session.userId!);
  res.json({ ok: true });
});

api.delete('/bouquets/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) { res.status(400).json({ error: 'invalid id' }); return; }
  const { rowCount } = await query('DELETE FROM bouquets WHERE id = $1', [id]);
  if (!rowCount) { res.status(404).json({ error: 'bouquet not found' }); return; }
  res.json({ ok: true });
});

api.post('/bouquets/:id/duplicate', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) { res.status(400).json({ error: 'invalid id' }); return; }
  const { rows } = await query('SELECT * FROM bouquets WHERE id = $1', [id]);
  if (rows.length === 0) { res.status(404).json({ error: 'bouquet not found' }); return; }
  const b = rows[0];
  const flowers = await query('SELECT kind, flower_key, color_variant, x, y, scale, rotation, z_index, stem FROM bouquet_flowers WHERE bouquet_id = $1 ORDER BY sort_order, id', [id]);
  const { rows: ins } = await query(
    `INSERT INTO bouquets (title, recipient_name, sender_name, main_message, secondary_message, signature,
      background_key, vibe_key, wrapping, ribbon, typography, animation, created_by, giftbox)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING id`,
    [`${b.title} (copy)`, b.recipient_name, b.sender_name, b.main_message, b.secondary_message, b.signature,
     b.background_key, b.vibe_key, b.wrapping, b.ribbon, b.typography, b.animation, req.session.userId, b.giftbox ?? null],
  );
  const newId = ins[0].id;
  for (let i = 0; i < flowers.rows.length; i++) {
    const f = flowers.rows[i];
    await query(
      `INSERT INTO bouquet_flowers (bouquet_id, sort_order, kind, flower_key, color_variant, x, y, scale, rotation, z_index, stem)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [newId, i, f.kind, f.flower_key, f.color_variant, f.x, f.y, f.scale, f.rotation, f.z_index, Boolean(f.stem)],
    );
  }
  res.status(201).json({ id: newId });
});

// ---------------------------------------------------------------- presets

api.get('/presets', requireAuth, async (_req, res) => {
  const { rows } = await query('SELECT id, name, description, config, is_builtin, created_at FROM presets ORDER BY is_builtin DESC, name');
  res.json(rows);
});

api.post('/bouquets/:id/save-as-preset', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  const parsed = saveAsPresetSchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: 'invalid input' }); return; }
  const full = await query(
    `SELECT b.*, (SELECT COUNT(*) FROM publications p WHERE p.bouquet_id = b.id) AS pub FROM bouquets b WHERE b.id = $1`,
    [id],
  );
  if (full.rows.length === 0) { res.status(404).json({ error: 'bouquet not found' }); return; }
  const b = full.rows[0];
  const flowers = await query('SELECT kind, flower_key, color_variant, x, y, scale, rotation, z_index, stem FROM bouquet_flowers WHERE bouquet_id = $1 ORDER BY sort_order, id', [id]);
  const config = {
    background: b.background_key, vibe: b.vibe_key,
    wrapping: b.wrapping, ribbon: b.ribbon, typography: b.typography, animation: b.animation, giftbox: b.giftbox ?? null,
    flowers: flowers.rows.map((f: any) => ({
      kind: f.kind, flower: f.flower_key, variant: f.color_variant,
      x: f.x, y: f.y, scale: f.scale, rotation: f.rotation, zIndex: f.z_index, stem: Boolean(f.stem),
    })),
  };
  const { rows } = await query(
    'INSERT INTO presets (name, description, config, is_builtin) VALUES ($1,$2,$3,FALSE) RETURNING id',
    [parsed.data.name, parsed.data.description ?? null, JSON.stringify(config)],
  );
  res.status(201).json({ id: rows[0].id });
});

api.delete('/presets/:id', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) { res.status(400).json({ error: 'invalid id' }); return; }
  const { rowCount } = await query('DELETE FROM presets WHERE id = $1 AND is_builtin = FALSE', [id]);
  if (!rowCount) { res.status(404).json({ error: 'preset not found (built-in presets cannot be deleted)' }); return; }
  res.json({ ok: true });
});

// ---------------------------------------------------------------- publishing

api.post('/bouquets/:id/publish', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) { res.status(400).json({ error: 'invalid id' }); return; }
  const exists = await query('SELECT id FROM bouquets WHERE id = $1', [id]);
  if (exists.rows.length === 0) { res.status(404).json({ error: 'bouquet not found' }); return; }
  const snapshot = await buildSnapshot(id);
  const token = newPublicToken();
  await query(
    'INSERT INTO publications (bouquet_id, token, snapshot) VALUES ($1,$2,$3)',
    [id, token, JSON.stringify(snapshot)],
  );
  res.status(201).json({ token, url: `${config.PUBLIC_BASE_URL}/gift/${token}` });
});

api.get('/bouquets/:id/publications', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) { res.status(400).json({ error: 'invalid id' }); return; }
  const { rows } = await query(
    'SELECT token, published_at, revoked_at FROM publications WHERE bouquet_id = $1 ORDER BY published_at DESC',
    [id],
  );
  res.json(rows.map((p: any) => ({
    token: p.token,
    url: `${config.PUBLIC_BASE_URL}/gift/${p.token}`,
    publishedAt: p.published_at,
    revoked: Boolean(p.revoked_at),
  })));
});

api.post('/publications/:token/revoke', requireAuth, async (req, res) => {
  const token = String(req.params.token);
  const { rowCount } = await query(
    'UPDATE publications SET revoked_at = now() WHERE token = $1 AND revoked_at IS NULL',
    [token],
  );
  if (!rowCount) { res.status(404).json({ error: 'active publication not found' }); return; }
  res.json({ ok: true });
});

api.post('/bouquets/:id/unpublish', requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) { res.status(400).json({ error: 'invalid id' }); return; }
  await query('UPDATE publications SET revoked_at = now() WHERE bouquet_id = $1 AND revoked_at IS NULL', [id]);
  res.json({ ok: true });
});

// ---------------------------------------------------------------- public gift

api.get('/gift/:token', giftLimiter, async (req, res) => {
  const token = String(req.params.token);
  if (!/^[A-Za-z0-9_-]{20,100}$/.test(token)) { res.status(404).json({ error: 'not found' }); return; }
  const { rows } = await query(
    'SELECT snapshot, published_at, revoked_at FROM publications WHERE token = $1',
    [token],
  );
  if (rows.length === 0 || rows[0].revoked_at) {
    res.status(404).json({ error: 'this gift link is no longer available' });
    return;
  }
  // only expose the snapshot; never leak admin data
  res.json({ snapshot: rows[0].snapshot, publishedAt: rows[0].published_at });
});

// ---------------------------------------------------------------- misc admin

api.post('/admin/seed', requireAuth, async (_req, res) => {
  await seedCatalog();
  res.json({ ok: true });
});
