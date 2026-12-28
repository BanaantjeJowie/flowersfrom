-- Gift box choice: which illustrated box the recipient opens + its colours.
-- NULL = legacy auto look (classic box tinted with the vibe card colour + ribbon colour).
ALTER TABLE bouquets ADD COLUMN IF NOT EXISTS giftbox JSONB;
