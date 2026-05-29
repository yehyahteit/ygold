/**
 * database.ts
 * ─────────────────────────────────────────────────────────────
 * TypeScript types that mirror the Supabase database schema.
 * Keeps Supabase client calls fully type-safe.
 *
 * Table: gold_prices
 *   Stores one snapshot per fetch — karat prices + metadata.
 */

export interface GoldPriceRow {
  id:            number;
  recorded_at:   string;   // ISO timestamp (timestamptz)
  source:        string;   // e.g. "Dubai City of Gold"
  is_mock:       boolean;

  // Prices per gram in AED
  price_24k:     number;
  price_22k:     number;
  price_21k:     number;
  price_18k:     number;
  price_14k:     number;

  // Change % vs previous snapshot
  change_24k:    number;
  change_22k:    number;
  change_21k:    number;
  change_18k:    number;
  change_14k:    number;

  // Trend direction
  trend_24k:     'up' | 'down' | 'stable';
  trend_22k:     'up' | 'down' | 'stable';
  trend_21k:     'up' | 'down' | 'stable';
  trend_18k:     'up' | 'down' | 'stable';
  trend_14k:     'up' | 'down' | 'stable';
}

export type GoldPriceInsert = Omit<GoldPriceRow, 'id'>;

export interface Database {
  public: {
    Tables: {
      gold_prices: {
        Row:    GoldPriceRow;
        Insert: GoldPriceInsert;
        Update: Partial<GoldPriceInsert>;
      };
    };
  };
}
