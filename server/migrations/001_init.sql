-- Flowersfrom initial schema
-- Structured relational model. Bouquet compositions are stored as
-- normalized flower rows + structured style columns (never HTML blobs).

CREATE TABLE IF NOT EXISTS admin_users (
  id            SERIAL PRIMARY KEY,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Flower catalog (extensible library; variants carry color palettes)
CREATE TABLE IF NOT EXISTS flower_types (
  key        TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  category   TEXT NOT NULL DEFAULT 'flower', -- flower | leaf | filler
  variants   JSONB NOT NULL,                 -- [{key,label,colors:{primary,secondary,accent,center}}]
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS backgrounds (
  key        TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  config     JSONB NOT NULL,                 -- css/svg background description
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS vibes (
  key        TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  config     JSONB NOT NULL,                 -- palette, typography, decorations, motion
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS presets (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  description TEXT,
  config      JSONB NOT NULL,                -- full bouquet composition template
  is_builtin  BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bouquets (
  id            SERIAL PRIMARY KEY,
  title         TEXT NOT NULL,
  recipient_name TEXT NOT NULL DEFAULT '',
  sender_name   TEXT NOT NULL DEFAULT '',
  main_message  TEXT NOT NULL DEFAULT '',
  secondary_message TEXT NOT NULL DEFAULT '',
  signature     TEXT NOT NULL DEFAULT '',
  background_key TEXT NOT NULL REFERENCES backgrounds(key),
  vibe_key      TEXT NOT NULL REFERENCES vibes(key),
  wrapping      JSONB NOT NULL DEFAULT '{}'::jsonb,   -- {style, color}
  ribbon        JSONB NOT NULL DEFAULT '{}'::jsonb,   -- {style, color}
  typography    JSONB NOT NULL DEFAULT '{}'::jsonb,   -- font, size, color, align, position, spacing
  animation     JSONB NOT NULL DEFAULT '{}'::jsonb,   -- text animation style + delay
  created_by    INT REFERENCES admin_users(id),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_bouquets_created_at ON bouquets (created_at DESC);

-- Individual flower placements (structured, normalized)
CREATE TABLE IF NOT EXISTS bouquet_flowers (
  id            SERIAL PRIMARY KEY,
  bouquet_id    INT NOT NULL REFERENCES bouquets(id) ON DELETE CASCADE,
  sort_order    INT NOT NULL DEFAULT 0,
  kind          TEXT NOT NULL DEFAULT 'flower',  -- flower | leaf | filler
  flower_key    TEXT NOT NULL REFERENCES flower_types(key),
  color_variant TEXT NOT NULL DEFAULT '',
  x             DOUBLE PRECISION NOT NULL,       -- 0..100 (% of canvas width)
  y             DOUBLE PRECISION NOT NULL,       -- 0..100 (% of canvas height)
  scale         DOUBLE PRECISION NOT NULL DEFAULT 1,
  rotation      DOUBLE PRECISION NOT NULL DEFAULT 0,
  z_index       INT NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_bouquet_flowers_bouquet ON bouquet_flowers (bouquet_id, sort_order);

-- Publications: each row is one immutable snapshot + its public token
CREATE TABLE IF NOT EXISTS publications (
  id           SERIAL PRIMARY KEY,
  bouquet_id   INT NOT NULL REFERENCES bouquets(id) ON DELETE CASCADE,
  token        TEXT NOT NULL UNIQUE,             -- crypto-random, unguessable
  snapshot     JSONB NOT NULL,                   -- immutable full configuration
  published_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  revoked_at   TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_publications_bouquet ON publications (bouquet_id, published_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_publications_active_token ON publications (token) WHERE revoked_at IS NULL;
