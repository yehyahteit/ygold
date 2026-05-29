/**
 * /api/cron/snapshot
 * ─────────────────────────────────────────────────────────────────────────────
 * Vercel Cron Job — runs every hour to save a gold price snapshot to Supabase.
 *
 * Vercel calls this endpoint automatically per the schedule in vercel.json.
 * Protected by CRON_SECRET so only Vercel (and you) can trigger it.
 *
 * Manual trigger: GET /api/cron/snapshot?secret=YOUR_CRON_SECRET
 */

import { NextRequest, NextResponse } from 'next/server';
import { refreshGoldRates } from '@/services/goldService';
import { saveSnapshot } from '@/services/dbService';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function GET(request: NextRequest) {
  // Verify cron secret to prevent unauthorized triggers
  const secret = request.headers.get('authorization')?.replace('Bearer ', '')
    ?? new URL(request.url).searchParams.get('secret');

  const expected = process.env.CRON_SECRET;
  if (expected && secret !== expected) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    console.log('[cron/snapshot] Starting hourly snapshot …');

    // Force-refresh scrape (bypass cache)
    const rates = await refreshGoldRates();

    // Save to DB
    await saveSnapshot(rates);

    const r24 = rates.rates.find(r => r.karat === '24K');
    console.log(`[cron/snapshot] Done — 24K: AED ${r24?.pricePerGram}, source: ${rates.source}`);

    return NextResponse.json({
      success: true,
      price24K: r24?.pricePerGram,
      source: rates.source,
      isMock: rates.isMock,
      savedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[cron/snapshot] Failed:', error);
    return NextResponse.json({ success: false, error: String(error) }, { status: 500 });
  }
}
