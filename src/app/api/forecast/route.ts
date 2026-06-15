import { NextRequest, NextResponse } from 'next/server';
import { getForecast } from '@/services/forecastService';
import { getHistory } from '@/services/dbService';
import { generateMockHistory } from '@/lib/mockData';
import { ApiResponse, ForecastResponse, Karat } from '@/types';

export const runtime = 'nodejs';
export const maxDuration = 30;

const VALID_KARATS: Karat[] = ['24K', '22K', '21K', '18K', '14K'];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const karatParam = (searchParams.get('karat') ?? '24K').toUpperCase() as Karat;

  if (!VALID_KARATS.includes(karatParam)) {
    return NextResponse.json(
      { success: false, error: 'Invalid karat. Use 24K, 22K, 21K, or 18K.' },
      { status: 400 }
    );
  }

  try {
    // Use real DB history; fall back to mock only if DB has fewer than 3 rows
    const dbHistory = await getHistory(30);
    const history = dbHistory.length >= 3 ? dbHistory : generateMockHistory(30);

    console.log(`[API /forecast] Using ${dbHistory.length >= 3 ? 'DB' : 'mock'} history (${history.length} days)`);

    const data = await getForecast(karatParam, history);

    const response: ApiResponse<ForecastResponse> = {
      success: true,
      data,
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('[API /forecast] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Forecast generation failed.' },
      { status: 500 }
    );
  }
}
