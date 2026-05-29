import { NextRequest, NextResponse } from 'next/server';
import { getLiveGoldRates, refreshGoldRates } from '@/services/goldService';
import { ApiResponse, GoldRates } from '@/types';

export const runtime = 'nodejs';    // required for Puppeteer + fetch
export const maxDuration = 30;      // allow up to 30s — Puppeteer needs ~5–8s

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const forceRefresh = searchParams.get('refresh') === 'true';

  try {
    const data = forceRefresh
      ? await refreshGoldRates()
      : await getLiveGoldRates();

    const response: ApiResponse<GoldRates> = {
      success: true,
      data,
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json(response, {
      headers: {
        'Cache-Control': 'no-store',
        'X-Data-Source': data.isMock ? 'mock' : 'live',
      },
    });
  } catch (error) {
    console.error('[API /gold-rates] Error:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: 'Failed to fetch gold rates. Please try again.',
      timestamp: new Date().toISOString(),
    };
    return NextResponse.json(response, { status: 500 });
  }
}
