/**
 * forecastService.ts
 * ──────────────────────────────────────────────────────────────────────────────
 * 5-day gold price forecast engine.
 *
 * Algorithm (v1 – Simple but explainable):
 *  1. Use the last N days of historical data (default 14).
 *  2. Compute a Simple Moving Average (SMA-7) to smooth noise.
 *  3. Fit a linear trend line to the SMA values (least-squares slope).
 *  4. Project the trend forward 5 days.
 *  5. Calculate a confidence interval using historical standard deviation,
 *     widening with each forecast day.
 *
 * This is intentionally simple and transparent so users can understand the basis.
 * The service is designed to be replaced with a more sophisticated model (e.g.
 * ARIMA, Prophet) without changing any API contract.
 */

import { ForecastDay, ForecastResponse, Karat, HistoricalDataPoint } from '@/types';
import { generateMockHistory } from '@/lib/mockData';
import { addDays, format } from 'date-fns';

const HISTORY_WINDOW = 14;  // days used for regression
const SMA_PERIOD = 7;       // smoothing window

// ── Math helpers ──────────────────────────────────────────────────────────────
function sma(values: number[], period: number): number[] {
  return values.map((_, i) => {
    if (i < period - 1) return values[i];
    const slice = values.slice(i - period + 1, i + 1);
    return slice.reduce((s, v) => s + v, 0) / period;
  });
}

function linearRegression(y: number[]): { slope: number; intercept: number } {
  const n = y.length;
  const x = Array.from({ length: n }, (_, i) => i);
  const sumX = x.reduce((s, v) => s + v, 0);
  const sumY = y.reduce((s, v) => s + v, 0);
  const sumXY = x.reduce((s, v, i) => s + v * y[i], 0);
  const sumX2 = x.reduce((s, v) => s + v * v, 0);
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  return { slope, intercept };
}

function stdDev(values: number[]): number {
  const mean = values.reduce((s, v) => s + v, 0) / values.length;
  const variance = values.reduce((s, v) => s + (v - mean) ** 2, 0) / values.length;
  return Math.sqrt(variance);
}

// ── Forecast engine ──────────────────────────────────────────────────────────
function priceKey(karat: Karat): keyof HistoricalDataPoint {
  return `price${karat}` as keyof HistoricalDataPoint;
}

export function buildForecast(
  karat: Karat,
  history: HistoricalDataPoint[]
): ForecastResponse {
  const key = priceKey(karat);
  const prices = history.slice(-HISTORY_WINDOW).map(d => d[key] as number);

  if (prices.length < 3) {
    throw new Error('Insufficient historical data for forecast');
  }

  const smoothed = sma(prices, Math.min(SMA_PERIOD, prices.length));
  const { slope, intercept } = linearRegression(smoothed);
  const sigma = stdDev(prices);
  const lastPrice = prices[prices.length - 1];
  const n = smoothed.length;

  const forecast: ForecastDay[] = Array.from({ length: 5 }, (_, i) => {
    const dayIndex = n + i;
    const predicted = +(intercept + slope * dayIndex).toFixed(2);
    // Confidence interval widens with time: ±1σ day1, ±1.5σ day5
    const multiplier = 1 + i * 0.12;
    const spread = +(sigma * multiplier).toFixed(2);
    // Confidence decays with forecast horizon
    const confidenceLevel = Math.round(Math.max(55, 90 - i * 7));
    const changePercent = +((predicted - lastPrice) / lastPrice * 100).toFixed(2);

    return {
      date: format(addDays(new Date(), i + 1), 'yyyy-MM-dd'),
      karat,
      predictedPrice: predicted,
      lowerBound: +(predicted - spread).toFixed(2),
      upperBound: +(predicted + spread).toFixed(2),
      confidenceLevel,
      changePercent,
    };
  });

  return {
    forecast,
    karat,
    generatedAt: new Date().toISOString(),
    basisDescription:
      `Based on ${prices.length} days of historical data. ` +
      `A 7-day Simple Moving Average smoothed the data, then a linear regression ` +
      `identified the short-term trend direction. Confidence intervals widen ` +
      `with each day to reflect increasing uncertainty.`,
    disclaimer:
      'Forecasts are estimates only and do not constitute financial advice. ' +
      'Gold prices are affected by global events, currency movements, and market ' +
      'sentiment that no algorithm can fully predict.',
  };
}

// ── Public API ────────────────────────────────────────────────────────────────
const _forecastCache = new Map<string, { data: ForecastResponse; expiresAt: number }>();
const FORECAST_TTL_MS = 10 * 60 * 1000; // 10 minutes

export async function getForecast(
  karat: Karat,
  history?: HistoricalDataPoint[]
): Promise<ForecastResponse> {
  const cacheKey = `forecast_${karat}`;
  const cached = _forecastCache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) return cached.data;

  const h = history ?? generateMockHistory(30);
  const result = buildForecast(karat, h);
  _forecastCache.set(cacheKey, { data: result, expiresAt: Date.now() + FORECAST_TTL_MS });
  return result;
}
