import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import type { Request, RequestHandler, Response, NextFunction } from 'express';
import { query } from './db.js';

declare module 'express-session' {
  interface SessionData {
    userId?: number;
    username?: string;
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

export async function countAdmins(): Promise<number> {
  const { rows } = await query('SELECT COUNT(*)::int AS n FROM admin_users');
  return rows[0].n;
}

export async function createAdmin(username: string, password: string): Promise<number> {
  const { rows } = await query(
    'INSERT INTO admin_users (username, password_hash) VALUES ($1, $2) RETURNING id',
    [username, hashPassword(password)],
  );
  return rows[0].id;
}

export async function findByUsername(username: string) {
  const { rows } = await query('SELECT id, username, password_hash FROM admin_users WHERE username = $1', [username]);
  return rows[0] as { id: number; username: string; password_hash: string } | undefined;
}

export async function setPassword(userId: number, password: string): Promise<void> {
  await query('UPDATE admin_users SET password_hash = $2 WHERE id = $1', [userId, hashPassword(password)]);
}

// ---- middleware ----

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (!req.session.userId) {
    res.status(401).json({ error: 'authentication required' });
    return;
  }
  next();
}
