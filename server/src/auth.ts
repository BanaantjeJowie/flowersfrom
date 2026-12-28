import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import type { Request, RequestHandler, Response, NextFunction } from 'express';
import { query } from './db.js';

export type Role = 'owner' | 'member';

export interface SessionUser {
  id: number;
  username: string;
  role: Role;
}

declare module 'express-session' {
  interface SessionData {
    userId?: number;
    username?: string;
    role?: Role;
  }
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: SessionUser;
    }
  }
}

// ---- password hashing (scrypt, per-password salt) ----

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const m = /^scrypt:([0-9a-f]+):([0-9a-f]+)$/i.exec(stored);
  if (!m) return false;
  const salt = m[1];
  const expected = Buffer.from(m[2], 'hex');
  const actual = scryptSync(password, salt, 64);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

// ---- helpers ----

export interface DbUser {
  id: number;
  username: string;
  password_hash: string;
  role: Role;
  is_active: boolean;
  created_at: string;
}

export async function countAdmins(): Promise<number> {
  const { rows } = await query('SELECT COUNT(*)::int AS n FROM admin_users');
  return rows[0].n;
}

export async function createAdmin(username: string, password: string, role: Role = 'member'): Promise<number> {
  const { rows } = await query(
    'INSERT INTO admin_users (username, password_hash, role) VALUES ($1, $2, $3) RETURNING id',
    [username, hashPassword(password), role],
  );
  return rows[0].id;
}

export async function findByUsername(username: string): Promise<DbUser | undefined> {
  const { rows } = await query(
    'SELECT id, username, password_hash, role, is_active, created_at FROM admin_users WHERE username = $1',
    [username],
  );
  return rows[0] as DbUser | undefined;
}

export async function findUserById(id: number): Promise<DbUser | undefined> {
  const { rows } = await query(
    'SELECT id, username, password_hash, role, is_active, created_at FROM admin_users WHERE id = $1',
    [id],
  );
  return rows[0] as DbUser | undefined;
}

export async function setPassword(userId: number, password: string): Promise<void> {
  await query('UPDATE admin_users SET password_hash = $2 WHERE id = $1', [userId, hashPassword(password)]);
}

export async function setUsername(userId: number, username: string): Promise<void> {
  await query('UPDATE admin_users SET username = $2 WHERE id = $1', [userId, username]);
}

// ---- middleware ----

// Verifies the session AND that the account still exists and is active.
// Loads a fresh req.user (username/role changes and deactivations take effect
// on the next request).
export const requireAuth: RequestHandler = async (req: Request, res: Response, next: NextFunction) => {
  const userId = req.session.userId;
  if (!userId) {
    res.status(401).json({ error: 'authentication required' });
    return;
  }
  try {
    const user = await findUserById(userId);
    if (!user || !user.is_active) {
      req.session.destroy(() => { /* ignore */ });
      res.status(401).json({ error: 'authentication required' });
      return;
    }
    req.user = { id: user.id, username: user.username, role: user.role };
    next();
  } catch {
    res.status(500).json({ error: 'internal server error' });
  }
};

export const requireOwner: RequestHandler = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user || req.user.role !== 'owner') {
    res.status(403).json({ error: 'only the owner can manage accounts and invites' });
    return;
  }
  next();
};
