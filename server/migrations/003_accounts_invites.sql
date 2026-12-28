-- Multi-user accounts (invite-only) + roles.
-- All existing administrators become 'owner'; invited people join as 'member'.

ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'member';
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

-- the earliest account is the owner (only if no owner exists yet)
UPDATE admin_users SET role = 'owner'
WHERE id = (SELECT MIN(id) FROM admin_users)
  AND NOT EXISTS (SELECT 1 FROM admin_users WHERE role = 'owner');

CREATE TABLE IF NOT EXISTS invites (
  id          SERIAL PRIMARY KEY,
  token       TEXT NOT NULL UNIQUE,
  note        TEXT NOT NULL DEFAULT '',
  role        TEXT NOT NULL DEFAULT 'member',
  created_by  INT REFERENCES admin_users(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at  TIMESTAMPTZ NOT NULL DEFAULT now() + interval '7 days',
  accepted_at TIMESTAMPTZ,
  accepted_by INT REFERENCES admin_users(id) ON DELETE SET NULL,
  revoked_at  TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_invites_created ON invites (created_at DESC);
