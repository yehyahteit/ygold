/**
 * dbService.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Server-only service — reads and writes gold price snapshots to Supabase.
 *
 * Functions:
 *   saveSnapshot(rates)   → insert one row into gold_prices
 *   getHistory(days)      → return N days of price history
 *   getLatestSnapshot()   → most recent live row
 */

import { createClient } from '@supabase/supabase-js';
import { GoldRates, HistoricalDataPoint, Karat } from '@/types';
import { GoldPriceRow, GoldPriceInsert } from '@/types/database';

// ── Raw Supabase client (no generic — avoids 'never' inference issues) ────────
function getClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('[dbService] Missing Supabase env vars');
  return createClient(url, key, { auth: { persistSession: false } });
}

// ── Save a snapshot ───────────────────────────────────────────────────────────
export async function saveSnapshot(rates: GoldRates): Promise<void> {
  try {
    const sb = getClient();
    const get = (k: Karat) => rates.rates.find(r => r.karat === k);
    const r24 = get('24K');
    const r22 = get('22K');
    const r21 = get('21K');
    const r18 = get('18K');
    const r14 = get('14K');

    if (!r24) { console.warn('[dbService] saveSnapshot: missing 24K, skipping'); return; }

    // Deduplication: skip if same price saved in last 4 minutes
    const { data: recent } = await sb
      .from('gold_prices')
      .select('price_24k, recorded_at')
      .eq('is_mock', false)
      .order('recorded_at', { ascending: false })
      .limit(1)
      .single() as { data: Pick<GoldPriceRow, 'price_24k' | 'recorded_at'> | null; error: unknown };

    if (recent) {
      const minsAgo = (Date.now() - new Date(recent.recorded_at).getTime()) / 60000;
      if (minsAgo < 4 && Math.abs(Number(recent.price_24k) - r24.pricePerGram) < 0.01) {
        console.log('[dbService] Skipping duplicate snapshot');
        return;
      }
    }

    const row: GoldPriceInsert = {
      recorded_at: rates.lastUpdated,
      source:      rates.source,
      is_mock:     rates.isMock ?? false,
      price_24k:   r24.pricePerGram,
      price_22k:   r22?.pricePerGram ?? 0,
      price_21k:   r21?.pricePerGram ?? 0,
      price_18k:   r18?.pricePerGram ?? 0,
      price_14k:   r14?.pricePerGram ?? 0,
      change_24k:  r24.changePercent,
      change_22k:  r22?.changePercent ?? 0,
      change_21k:  r21?.changePercent ?? 0,
      change_18k:  r18?.changePercent ?? 0,
      change_14k:  r14?.changePercent ?? 0,
      trend_24k:   r24.trend,
      trend_22k:   r22?.trend ?? 'stable',
      trend_21k:   r21?.trend ?? 'stable',
      trend_18k:   r18?.trend ?? 'stable',
      trend_14k:   r14?.trend ?? 'stable',
    };

    const { error } = await sb.from('gold_prices').insert(row as Record<string, unknown>);
    if (error) throw error;
    console.log(`[dbService] Snapshot saved — 24K: AED ${r24.pricePerGram}`);
  } catch (err) {
    console.error('[dbService] saveSnapshot failed:', (err as Error).message);
  }
}

// ── Get price history ─────────────────────────────────────────────────────────
export async function getHistory(days = 90): Promise<HistoricalDataPoint[]> {
  try {
    const sb = getClient();
    const since = new Date();
    since.setDate(since.getDate() - days);

    // One row per day using DISTINCT ON via raw query via the daily view
    const { data, error } = await sb
      .from('gold_prices_daily')
      .select('date, price_24k, price_22k, price_21k, price_18k, price_14k')
      .gte('date', since.toISOString().slice(0, 10))
      .order('date', { ascending: true })
      .limit(days) as {
        data: Array<{
          date: string;
          price_24k: number;
          price_22k: number;
          price_21k: number;
          price_18k: number;
          price_14k: number;
        }> | null;
        error: unknown;
      };

    if (error) throw error;
    if (!data || data.length < 3) return getRawHistory(days);

    return data.map(row => ({
      date:     row.date,
      price24K: Number(row.price_24k),
      price22K: Number(row.price_22k),
      price21K: Number(row.price_21k),
      price18K: Number(row.price_18k),
      price14K: Number(row.price_14k),
    }));
  } catch (err) {
    console.error('[dbService] getHistory failed:', (err as Error).message);
    return [];
  }
}

// ── Raw row fallback ──────────────────────────────────────────────────────────
async function getRawHistory(days: number): Promise<HistoricalDataPoint[]> {
  try {
    const sb = getClient();
    const since = new Date();
    since.setDate(since.getDate() - days);

    const { data, error } = await sb
      .from('gold_prices')
      .select('recorded_at, price_24k, price_22k, price_21k, price_18k, price_14k')
      .eq('is_mock', false)
      .gte('recorded_at', since.toISOString())
      .order('recorded_at', { ascending: true })
      .limit(days * 24) as {
        data: Array<{
          recorded_at: string;
          price_24k: number;
          price_22k: number;
          price_21k: number;
          price_18k: number;
          price_14k: number;
        }> | null;
        error: unknown;
      };

    if (error || !data) return [];
    return data.map(row => ({
      date:     row.recorded_at.slice(0, 10),
      price24K: Number(row.price_24k),
      price22K: Number(row.price_22k),
      price21K: Number(row.price_21k),
      price18K: Number(row.price_18k),
      price14K: Number(row.price_14k),
    }));
  } catch {
    return [];
  }
}

// ── Get latest snapshot ───────────────────────────────────────────────────────
export async function getLatestSnapshot(): Promise<GoldRates | null> {
  try {
    const sb = getClient();
    const { data, error } = await sb
      .from('gold_prices')
      .select('*')
      .eq('is_mock', false)
      .order('recorded_at', { ascending: false })
      .limit(1)
      .single() as { data: GoldPriceRow | null; error: unknown };

    if (error || !data) return null;

    return {
      rates: [
        { karat: '24K', pricePerGram: Number(data.price_24k), changePercent: Number(data.change_24k), trend: data.trend_24k, previousPrice: 0 },
        { karat: '22K', pricePerGram: Number(data.price_22k), changePercent: Number(data.change_22k), trend: data.trend_22k, previousPrice: 0 },
        { karat: '21K', pricePerGram: Number(data.price_21k), changePercent: Number(data.change_21k), trend: data.trend_21k, previousPrice: 0 },
        { karat: '18K', pricePerGram: Number(data.price_18k), changePercent: Number(data.change_18k), trend: data.trend_18k, previousPrice: 0 },
        { karat: '14K', pricePerGram: Number(data.price_14k), changePercent: Number(data.change_14k), trend: data.trend_14k, previousPrice: 0 },
      ],
      lastUpdated: data.recorded_at,
      source:      data.source,
      currency:    'AED',
      isMock:      data.is_mock,
    };
  } catch (err) {
    console.error('[dbService] getLatestSnapshot failed:', (err as Error).message);
    return null;
  }
}
