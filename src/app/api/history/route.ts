import { NextRequest, NextResponse } from 'next/server';
import { generateMockHistory, MOCK_MARKET_SUMMARY } from '@/lib/mockData';
import { ApiResponse, HistoricalDataPoint, MarketSummary } from '@/types';

export const runtime = 'nodejs';

interface HistoryResponseData {
  history: HistoricalDataPoint[];
  summary: MarketSummary;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const days = Math.min(parseInt(searchParams.get('days') ?? '30'), 90);

  try {
    const history = generateMockHistory(days);

    const response: ApiResponse<HistoryResponseData> = {
      success: true,
      data: {
        history,
        summary: MOCK_MARKET_SUMMARY,
      },
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json(response, {
      headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=60' },
    });
  } catch (error) {
    console.error('[API /history]', error);
    return NextResponse.json({ success: false, error: 'Failed to load history' }, { status: 500 });
  }
}
