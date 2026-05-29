import { NextRequest, NextResponse } from 'next/server';
import { generateMockHistory, MOCK_MARKET_SUMMARY } from '@/lib/mockData';
import { getHistory } from '@/services/dbService';
import { ApiResponse, HistoricalDataPoint, MarketSummary } from '@/types';

export const runtime = 'nodejs';

interface HistoryResponseData {
  history: HistoricalDataPoint[];
  summary: MarketSummary;
  source: 'db' | 'mock';
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const days = Math.min(parseInt(searchParams.get('days') ?? '30'), 90);

  try {
    // Try to load real history from Supabase
    const dbHistory = await getHistory(days);
    const hasRealData = dbHistory.length >= 3;

    const history: HistoricalDataPoint[] = hasRealData
      ? dbHistory
      : generateMockHistory(days);

    // Compute market summary from actual history data
    const summary: MarketSummary = hasRealData
      ? computeSummary(dbHistory)
      : MOCK_MARKET_SUMMARY;

    const response: ApiResponse<HistoryResponseData> = {
      success: true,
      data: {
        history,
        summary,
        source: hasRealData ? 'db' : 'mock',
      },
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json(response, {
      headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=60' },
    });
  } catch (error) {
    console.error('[API /history]', error);
    // Fall back to mock data on any error
    return NextResponse.json({
      success: true,
      data: { history: generateMockHistory(days), summary: MOCK_MARKET_SUMMARY, source: 'mock' },
      timestamp: new Date().toISOString(),
    });
  }
}

// ── Compute market summary from real DB history ───────────────────────────────
function computeSummary(history: HistoricalDataPoint[]): MarketSummary {
  const prices = history.map(h => h.price24K).filter(Boolean);
  if (prices.length < 2) return MOCK_MARKET_SUMMARY;

  const latest = prices[prices.length - 1];
  const week7ago = prices[Math.max(0, prices.length - 8)];
  const month30ago = prices[Math.max(0, prices.length - 31)];
  const high30d = Math.max(...prices.slice(-31));
  const low30d  = Math.min(...prices.slice(-31));

  const change7d  = +((latest - week7ago)  / week7ago  * 100).toFixed(2);
  const change30d = +((latest - month30ago) / month30ago * 100).toFixed(2);

  // Daily volatility: average abs % change day-over-day
  const dailyChanges = prices.slice(1).map((p, i) => Math.abs((p - prices[i]) / prices[i] * 100));
  const avgVolatility = +(dailyChanges.reduce((s, v) => s + v, 0) / dailyChanges.length).toFixed(2);

  return {
    trend7d:           change7d  >= 0 ? 'bullish' : 'bearish',
    trend30d:          change30d >= 0 ? 'bullish' : 'bearish',
    change7dPercent:   change7d,
    change30dPercent:  change30d,
    high30d,
    low30d,
    avgVolatility,
  };
}
