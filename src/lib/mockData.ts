import { GoldRates, HistoricalDataPoint, ForecastDay, MarketSummary } from '@/types';
import { addDays, format, subDays } from 'date-fns';

// ── Real UAE gold prices as of 14 March 2026 (Dubai City of Gold) ─────────────
// Source: https://dubaicityofgold.com/ — "Today's Suggested Retail Gold Jewellery Price"
const BASE_24K = 604.75;
const BASE_22K = 560.00;
const BASE_21K = 537.00;
const BASE_18K = 460.25;
const BASE_14K = 359.00;

// Yesterday's reference prices (approx −0.3% to generate realistic trend direction)
const PREV_24K = 602.90;
const PREV_22K = 558.35;
const PREV_21K = 535.45;
const PREV_18K = 459.00;
const PREV_14K = 357.95;

export const MOCK_GOLD_RATES: GoldRates = {
  rates: [
    { karat: '24K', pricePerGram: BASE_24K, trend: 'up',    changePercent: +((BASE_24K - PREV_24K) / PREV_24K * 100).toFixed(2), previousPrice: PREV_24K },
    { karat: '22K', pricePerGram: BASE_22K, trend: 'up',    changePercent: +((BASE_22K - PREV_22K) / PREV_22K * 100).toFixed(2), previousPrice: PREV_22K },
    { karat: '21K', pricePerGram: BASE_21K, trend: 'up',    changePercent: +((BASE_21K - PREV_21K) / PREV_21K * 100).toFixed(2), previousPrice: PREV_21K },
    { karat: '18K', pricePerGram: BASE_18K, trend: 'stable',changePercent: +((BASE_18K - PREV_18K) / PREV_18K * 100).toFixed(2), previousPrice: PREV_18K },
    { karat: '14K', pricePerGram: BASE_14K, trend: 'up',    changePercent: +((BASE_14K - PREV_14K) / PREV_14K * 100).toFixed(2), previousPrice: PREV_14K },
  ],
  lastUpdated: new Date().toISOString(),
  source: 'Dubai City of Gold (fallback)',
  currency: 'AED',
  isMock: true,
};

/** Generate N days of synthetic history via random walk, pinned to today's real prices */
export function generateMockHistory(days = 90): HistoricalDataPoint[] {
  const result: HistoricalDataPoint[] = [];
  let p24 = BASE_24K;
  let p22 = BASE_22K;
  let p21 = BASE_21K;
  let p18 = BASE_18K;
  let p14 = BASE_14K;

  for (let i = days; i >= 0; i--) {
    const date = format(subDays(new Date(), i), 'yyyy-MM-dd');
    const drift = () => 1 + (Math.random() - 0.49) * 0.014;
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
  trend7d:  'bullish',
  trend30d: 'bullish',
  change7dPercent:  1.18,
  change30dPercent: 3.42,
  high30d: 611.50,
  low30d:  581.25,
  avgVolatility: 0.71,
};
