import { NextResponse } from 'next/server';
import { fetchFxRates } from '@/services/fxService';
import { ApiResponse, FxRates } from '@/types';

export const runtime = 'nodejs';

export async function GET() {
  try {
    const data = await fetchFxRates();
    const response: ApiResponse<FxRates> = {
      success: true,
      data,
      timestamp: new Date().toISOString(),
    };
    return NextResponse.json(response, {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch (error) {
    console.error('[API /fx-rates] Error:', error);
    const response: ApiResponse<null> = {
      success: false,
      error: 'Failed to fetch FX rates.',
      timestamp: new Date().toISOString(),
    };
    return NextResponse.json(response, { status: 500 });
  }
}
