-- ─────────────────────────────────────────────────────────────────────────────
-- Migration 001: gold_prices table
-- Run this in Supabase Dashboard → SQL Editor
-- ─────────────────────────────────────────────────────────────────────────────

-- Enum for trend direction
CREATE TYPE trend_direction AS ENUM ('up', 'down', 'stable');

-- Main price history table
CREATE TABLE IF NOT EXISTS gold_prices (
  id            BIGSERIAL PRIMARY KEY,
  recorded_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  source        TEXT        NOT NULL DEFAULT 'Dubai City of Gold',
  is_mock       BOOLEAN     NOT NULL DEFAULT FALSE,

  -- Prices per gram in AED
  price_24k     NUMERIC(8,2) NOT NULL,
  price_22k     NUMERIC(8,2) NOT NULL,
  price_21k     NUMERIC(8,2) NOT NULL,
  price_18k     NUMERIC(8,2) NOT NULL,
  price_14k     NUMERIC(8,2) NOT NULL,

  -- Change % vs previous snapshot
  change_24k    NUMERIC(6,2) NOT NULL DEFAULT 0,
  change_22k    NUMERIC(6,2) NOT NULL DEFAULT 0,
  change_21k    NUMERIC(6,2) NOT NULL DEFAULT 0,
  change_18k    NUMERIC(6,2) NOT NULL DEFAULT 0,
  change_14k    NUMERIC(6,2) NOT NULL DEFAULT 0,

  -- Trend direction
  trend_24k     trend_direction NOT NULL DEFAULT 'stable',
  trend_22k     trend_direction NOT NULL DEFAULT 'stable',
  trend_21k     trend_direction NOT NULL DEFAULT 'stable',
  trend_18k     trend_direction NOT NULL DEFAULT 'stable',
  trend_14k     trend_direction NOT NULL DEFAULT 'stable'
);

-- Index for fast time-range queries (history charts)
CREATE INDEX idx_gold_prices_recorded_at ON gold_prices (recorded_at DESC);

-- Index for fetching the latest real (non-mock) snapshot
CREATE INDEX idx_gold_prices_live ON gold_prices (recorded_at DESC)
  WHERE is_mock = FALSE;

-- ── Row Level Security ────────────────────────────────────────────────────────
ALTER TABLE gold_prices ENABLE ROW LEVEL SECURITY;

-- Public read access (anyone can read gold prices — it's public data)
CREATE POLICY "Public read gold_prices"
  ON gold_prices FOR SELECT
  USING (TRUE);

-- Only the service role can insert/update/delete (server-side only)
-- (No INSERT policy needed — service_role bypasses RLS by default)

-- ── Helper view: one row per day (daily close) ────────────────────────────────
CREATE OR REPLACE VIEW gold_prices_daily AS
SELECT DISTINCT ON (DATE(recorded_at))
  DATE(recorded_at)  AS date,
  price_24k,
  price_22k,
  price_21k,
  price_18k,
  price_14k,
  change_24k,
  trend_24k,
  source,
  recorded_at
FROM gold_prices
WHERE is_mock = FALSE
ORDER BY DATE(recorded_at) DESC, recorded_at DESC;

-- ── Helper function: deduplicate — keep only 1 row per 5-minute window ────────
-- (prevents flooding the table when cron runs frequently)
CREATE OR REPLACE FUNCTION should_save_snapshot(p_price_24k NUMERIC)
RETURNS BOOLEAN AS $$
DECLARE
  last_price NUMERIC;
  last_time  TIMESTAMPTZ;
BEGIN
  SELECT price_24k, recorded_at
    INTO last_price, last_time
    FROM gold_prices
   WHERE is_mock = FALSE
   ORDER BY recorded_at DESC
   LIMIT 1;

  -- Always save if no prior row
  IF last_price IS NULL THEN RETURN TRUE; END IF;

  -- Skip if saved within last 4 minutes AND price hasn't changed
  IF last_time > NOW() - INTERVAL '4 minutes'
     AND ABS(last_price - p_price_24k) < 0.01
  THEN
    RETURN FALSE;
  END IF;

  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;
