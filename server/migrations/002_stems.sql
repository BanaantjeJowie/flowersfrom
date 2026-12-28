-- Optional stem per placed flower element.
-- When enabled, the canvas draws a stem from the flower head down to the
-- bouquet binding point (hidden behind the wrapping paper).
ALTER TABLE bouquet_flowers ADD COLUMN IF NOT EXISTS stem BOOLEAN NOT NULL DEFAULT FALSE;
