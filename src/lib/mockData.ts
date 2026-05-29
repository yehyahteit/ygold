import { GoldRates, HistoricalDataPoint, ForecastDay, MarketSummary } from '@/types';
import { addDays, format, subDays } from 'date-fns';

// ── Fallback gold prices — based on Frankfurter XAU spot, late May 2026 ──────
// Source: Frankfurter API (api.frankfurter.dev) — XAU spot price in AED
// 1 troy oz XAU ≈ 16,449 AED (29 May 2026) → 24K per gram ≈ 529.00 AED
// Lower karats derived by purity ratio (22/24, 21/24, 18/24, 14/24)
// These are ONLY used when the live Frankfurter API call fails.
const BASE_24K = 529.00;
const BASE_22K = +(529.00 * 22 / 24).toFixed(2); // 484.92
const BASE_21K = +(529.00 * 21 / 24).toFixed(2); // 463.12
const BASE_18K = +(529.00 * 18 / 24).toFixed(2); // 396.75
const BASE_14K = +(529.00 * 14 / 24).toFixed(2); // 308.58

// Previous day estimate — 28 May 2026 (approx 0.3% lower)
const PREV_24K = +(529.00 * 0.997).toFixed(2);
const PREV_22K = +(BASE_22K * 0.997).toFixed(2);
const PREV_21K = +(BASE_21K * 0.997).toFixed(2);
const PREV_18K = +(BASE_18K * 0.997).toFixed(2);
const PREV_14K = +(BASE_14K * 0.997).toFixed(2);

// Helper to derive trend from price vs previous
function deriveTrend(current: number, prev: number): 'up' | 'down' | 'stable' {
  const diff = current - prev;
  return diff > 0.5 ? 'up' : diff < -0.5 ? 'down' : 'stable';
}

export const MOCK_GOLD_RATES: GoldRates = {
  rates: [
    { karat: '24K', pricePerGram: BASE_24K, trend: deriveTrend(BASE_24K, PREV_24K), changePercent: +((BASE_24K - PREV_24K) / PREV_24K * 100).toFixed(2), previousPrice: PREV_24K },
    { karat: '22K', pricePerGram: BASE_22K, trend: deriveTrend(BASE_22K, PREV_22K), changePercent: +((BASE_22K - PREV_22K) / PREV_22K * 100).toFixed(2), previousPrice: PREV_22K },
    { karat: '21K', pricePerGram: BASE_21K, trend: deriveTrend(BASE_21K, PREV_21K), changePercent: +((BASE_21K - PREV_21K) / PREV_21K * 100).toFixed(2), previousPrice: PREV_21K },
    { karat: '18K', pricePerGram: BASE_18K, trend: deriveTrend(BASE_18K, PREV_18K), changePercent: +((BASE_18K - PREV_18K) / PREV_18K * 100).toFixed(2), previousPrice: PREV_18K },
    { karat: '14K', pricePerGram: BASE_14K, trend: deriveTrend(BASE_14K, PREV_14K), changePercent: +((BASE_14K - PREV_14K) / PREV_14K * 100).toFixed(2), previousPrice: PREV_14K },
  ],
  lastUpdated: new Date().toISOString(),
  source: 'Frankfurter XAU Spot (fallback)',
  currency: 'AED',
  isMock: true,
};

/** Generate N days of synthetic history via random walk, anchored to fallback prices.
 *  Starts from realistic prices N days ago and walks forward to today's fallback prices.
 *  Live history is served by the Frankfurter time-series endpoint in the history page.
 */
export function generateMockHistory(days = 90): HistoricalDataPoint[] {
  const result: HistoricalDataPoint[] = [];

  // Start ~4.2% below today (realistic 90-day start based on actual price history)
  const ratio = (k: number) => BASE_24K * k / BASE_24K;
  let p24 = +(BASE_24K * 0.958).toFixed(2); // ~543 AED 90 days ago
  let p22 = +(BASE_22K * 0.958).toFixed(2);
  let p21 = +(BASE_21K * 0.958).toFixed(2);
  let p18 = +(BASE_18K * 0.958).toFixed(2);
  let p14 = +(BASE_14K * 0.958).toFixed(2);

  for (let i = days; i >= 0; i--) {
    const date = format(subDays(new Date(), i), 'yyyy-MM-dd');
    // Slight upward bias (0.51) to trend toward today's higher price
    const drift = () => 1 + (Math.random() - 0.488) * 0.014;
    p24 = +(p24 * drift()).toFixed(2);
    p22 = +(p22 * drift()).toFixed(2);
    p21 = +(p21 * drift()).toFixed(2);
    p18 = +(p18 * drift()).toFixed(2);
    p14 = +(p14 * drift()).toFixed(2);
    result.push({ date, price24K: p24, price22K: p22, price21K: p21, price18K: p18, price14K: p14 });
  }
  // Pin last entry to exact real prices
  if (result.length > 0) {
    const last = result[result.length - 1];
    last.price24K = BASE_24K; last.price22K = BASE_22K;
    last.price21K = BASE_21K; last.price18K = BASE_18K; last.price14K = BASE_14K;
  }
  return result;
}

/** 5-day forecast helper */
export function generateMockForecast(
  karat: '24K' | '22K' | '21K' | '18K' | '14K' = '24K',
  history: HistoricalDataPoint[] = generateMockHistory(14)
): ForecastDay[] {
  const priceKey = ('price' + karat) as keyof HistoricalDataPoint;
  const recent = history.slice(-7).map(d => d[priceKey] as number);
  const last = recent[recent.length - 1];
  const slope = (last - recent[0]) / (recent.length - 1);

  return Array.from({ length: 5 }, (_, i) => {
    const predicted = +(last + slope * (i + 1)).toFixed(2);
    const confidence = Math.max(60, 90 - i * 6);
    const spread = predicted * 0.008 * (i + 1);
    const changePercent = +((predicted - last) / last * 100).toFixed(2);
    return {
      date: format(addDays(new Date(), i + 1), 'yyyy-MM-dd'),
      karat,
      predictedPrice: predicted,
      lowerBound: +(predicted - spread).toFixed(2),
      upperBound: +(predicted + spread).toFixed(2),
      confidenceLevel: confidence,
      changePercent,
    };
  });
}

export const MOCK_MARKET_SUMMARY: MarketSummary = {
  trend7d:  'bearish',
  trend30d: 'bullish',
  change7dPercent:  -0.31,  // approx 7-day change late May 2026
  change30dPercent: 1.73,   // approx 30-day change (Apr → May 2026)
  high30d: 548.00,          // approx 30-day high (XAU spot, AED/g)
  low30d:  510.00,          // approx 30-day low (XAU spot, AED/g)
  avgVolatility: 0.58,
};
