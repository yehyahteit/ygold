/**
 * forecastService.ts — v5 XAUT + TradersUnion daily-table forecast
 * ──────────────────────────────────────────────────────────────────────────────
 * Algorithm:
 *  1. Fetch live XAUT/USD from CoinGecko (+0.5% retail premium → AED/g).
 *  2. Compute EMA-5 (short) and EMA-14 (long) on local history.
 *  3. XAUT price acts as a REAL-TIME anchor: day-1 starts from a blend of
 *     lastPrice (60%) + xautPrice (40%), then projects forward using EMA slope.
 *  4. TradersUnion daily table provides per-day Low/High/Average in USD/oz.
 *     Each forecast day is mapped to the corresponding TU table row.
 *     Average → price target; Low/High → confidence band input.
 *  5. Multi-signal majority vote: EMA + XAUT 24h + TU direction.
 */

import { ForecastDay, ForecastResponse, Karat, HistoricalDataPoint } from '@/types';
import { generateMockHistory } from '@/lib/mockData';
import { addDays, format } from 'date-fns';
import type { TUDayForecast, TUForecast } from '@/app/api/tu-forecast/route';

const TROY_OZ             = 31.1035;
const AED_PER_USD         = 3.6725;
const XAUT_RETAIL_PREMIUM = 0.005;   // 0.5% Dubai retail premium over spot
const XAUT_ANCHOR_WEIGHT  = 0.40;    // 40% XAUT price anchor on day 1
const HISTORY_WINDOW      = 14;

// ── EMA ───────────────────────────────────────────────────────────────────────
function ema(values: number[], period: number): number[] {
  const k = 2 / (period + 1);
  const result: number[] = [];
  values.forEach((v, i) => {
    if (i === 0) result.push(v);
    else result.push(v * k + result[i - 1] * (1 - k));
  });
  return result;
}

function stdDev(values: number[]): number {
  const mean     = values.reduce((s, v) => s + v, 0) / values.length;
  const variance = values.reduce((s, v) => s + (v - mean) ** 2, 0) / values.length;
  return Math.sqrt(variance);
}

// ── XAUT fetch ────────────────────────────────────────────────────────────────
interface XautData {
  priceUSD: number;
  priceAEDperGram: number;
  change24hPct: number;
}

async function fetchXautData(): Promise<XautData | null> {
  try {
    const res = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=tether-gold&vs_currencies=usd&include_24hr_change=true',
      { next: { revalidate: 300 }, signal: AbortSignal.timeout(6000) }
    );
    if (!res.ok) throw new Error(`CoinGecko ${res.status}`);

    const json = await res.json() as {
      'tether-gold'?: { usd?: number; usd_24h_change?: number };
    };
    const entry = json['tether-gold'];
    if (!entry?.usd) throw new Error('No XAUT price');

    const priceUSD        = entry.usd;
    const change24hPct    = entry.usd_24h_change ?? 0;
    const priceAEDperGram = (priceUSD * AED_PER_USD) / TROY_OZ * (1 + XAUT_RETAIL_PREMIUM);

    console.log(`[forecastService] XAUT: $${priceUSD.toFixed(2)}/oz → AED ${priceAEDperGram.toFixed(2)}/g (${change24hPct >= 0 ? '+' : ''}${change24hPct.toFixed(2)}% 24h)`);
    return { priceUSD, priceAEDperGram, change24hPct };
  } catch (err) {
    console.warn('[forecastService] XAUT fetch failed:', (err as Error).message);
    return null;
  }
}

// ── TradersUnion daily-table fetch ────────────────────────────────────────────
async function fetchTUDailyTable(): Promise<TUForecast | null> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
    const res = await fetch(`${baseUrl}/api/tu-forecast`, {
      signal: AbortSignal.timeout(25000),
    });
    if (!res.ok) throw new Error(`tu-forecast ${res.status}`);
    const json = await res.json() as { success: boolean; data?: TUForecast };
    if (!json.success || !json.data || !json.data.days?.length) throw new Error('No TU data');
    console.log(`[forecastService] TU: ${json.data.days.length} trading days from ${json.data.days[0].date}`);
    return json.data;
  } catch (err) {
    console.warn('[forecastService] TU daily table fetch failed:', (err as Error).message);
    return null;
  }
}

// ── Convert TU USD/oz row → AED/g for a given karat ─────────────────────────
function tuRowToAEDperGram(row: TUDayForecast, purity: number) {
  const convert = (usd: number) =>
    (usd * AED_PER_USD) / TROY_OZ * (1 + XAUT_RETAIL_PREMIUM) * purity;
  return {
    low:     convert(row.low),
    high:    convert(row.high),
    average: convert(row.average),
  };
}

// ── Karat purity ──────────────────────────────────────────────────────────────
const KARAT_PURITY: Record<Karat, number> = {
  '24K': 1, '22K': 22/24, '21K': 21/24, '18K': 18/24, '14K': 14/24,
};

function priceKey(karat: Karat): keyof HistoricalDataPoint {
  return `price${karat}` as keyof HistoricalDataPoint;
}

// ── Main forecast ─────────────────────────────────────────────────────────────
export async function buildForecast(
  karat: Karat,
  history: HistoricalDataPoint[]
): Promise<ForecastResponse> {
  const purity = KARAT_PURITY[karat];
  const key    = priceKey(karat);
  const prices = history.slice(-HISTORY_WINDOW).map(d => d[key] as number);

  if (prices.length < 3) throw new Error('Insufficient historical data');

  // EMA-5 (short-term momentum) and EMA-14 (long-term trend)
  const ema5  = ema(prices, 5);
  const ema14 = ema(prices, Math.min(14, prices.length));

  const lastEma5  = ema5[ema5.length - 1];
  const lastEma14 = ema14[ema14.length - 1];
  const lastPrice = prices[prices.length - 1];

  // Daily slope from EMA-5 (last 3 days momentum)
  const recentEma5 = ema5.slice(-3);
  const dailySlope = (recentEma5[recentEma5.length - 1] - recentEma5[0]) / (recentEma5.length - 1);

  // EMA crossover: positive = bullish
  const emaCrossover = lastEma5 - lastEma14;

  // Recent volatility: last 5 days only
  const recentPrices = prices.slice(-5);
  const sigma        = stdDev(recentPrices);

  // Fetch XAUT + TradersUnion in parallel
  const [xaut, tu] = await Promise.all([fetchXautData(), fetchTUDailyTable()]);

  const xautKaratPrice = xaut ? xaut.priceAEDperGram * purity : null;
  const xautMomentum   = xaut?.change24hPct ?? 0;

  // XAUT-anchored starting point (40% XAUT, 60% last local price)
  const anchorPrice = xautKaratPrice
    ? lastPrice * (1 - XAUT_ANCHOR_WEIGHT) + xautKaratPrice * XAUT_ANCHOR_WEIGHT
    : lastPrice;

  // Momentum directions
  const slopeDir = dailySlope >= 0 ? 1 : -1;
  const xautDir  = xautMomentum >= 0 ? 1 : -1;

  // TU direction: compare TU day 1 average vs current XAUT price
  const tuDay1USD   = tu?.days[0]?.average ?? null;
  const xautUSD     = xaut?.priceUSD ?? null;
  const tuDir       = (tuDay1USD && xautUSD) ? (tuDay1USD >= xautUSD ? 1 : -1) : slopeDir;

  // Agreement score
  const signals    = [slopeDir, xautDir, tuDir];
  const bullCount  = signals.filter(s => s > 0).length;
  const majorityDir = bullCount >= 2 ? 1 : -1;
  const allAgree   = bullCount === 3 || bullCount === 0;

  // Dampen slope if it disagrees with majority
  const slopeMultiplier = (slopeDir === majorityDir) ? 1.0 : 0.3;
  const effectiveSlope  = dailySlope * slopeMultiplier;

  // Band alignment multiplier
  const alignmentBonus = allAgree ? 0.75 : slopeDir === majorityDir ? 0.90 : 1.25;

  // TU blend weight: 30% for days with a matching TU row, 0% otherwise
  const TU_WEIGHT = 0.30;

  const forecast: ForecastDay[] = Array.from({ length: 5 }, (_, i) => {
    // Base: anchor + EMA slope
    const basePrice = anchorPrice + effectiveSlope * (i + 1);

    // Map forecast day i to TU table row (index i, if available)
    const tuRow     = tu?.days[i] ?? null;
    const tuAED     = tuRow ? tuRowToAEDperGram(tuRow, purity) : null;

    // Final blend: base (70%) + TU average (30%) when TU row available
    const predicted = tuAED
      ? +(basePrice * (1 - TU_WEIGHT) + tuAED.average * TU_WEIGHT).toFixed(2)
      : +basePrice.toFixed(2);

    // Confidence band: mix model stdDev with TU low/high range (when available)
    const modelSpread = sigma * Math.sqrt(i + 1) * alignmentBonus;
    const tuSpread    = tuAED ? (tuAED.high - tuAED.low) / 2 : null;
    const spread      = tuSpread
      ? +((modelSpread + tuSpread) / 2).toFixed(2)
      : +modelSpread.toFixed(2);

    const agreementBonus = allAgree ? 5 : slopeDir === majorityDir ? 2 : -5;
    const tuBonus        = tuAED ? 3 : 0;
    const confidence     = Math.round(Math.max(50, 87 - i * 7 + agreementBonus + tuBonus));

    const changePercent = +((predicted - lastPrice) / lastPrice * 100).toFixed(2);

    return {
      date:            format(addDays(new Date(), i + 1), 'yyyy-MM-dd'),
      karat,
      predictedPrice:  predicted,
      lowerBound:      +(predicted - spread).toFixed(2),
      upperBound:      +(predicted + spread).toFixed(2),
      confidenceLevel: confidence,
      changePercent,
    };
  });

  // Build description strings
  const xautLine = xaut
    ? `XAUT $${xaut.priceUSD.toLocaleString('en-US', { maximumFractionDigits: 2 })}/oz → AED ${xautKaratPrice!.toFixed(2)}/g (+0.5% premium). 24h: ${xautMomentum >= 0 ? '+' : ''}${xautMomentum.toFixed(2)}%.`
    : 'XAUT unavailable.';

  const tuLine = tu
    ? `TradersUnion daily table: ${tu.days.map(d => `${d.date} avg $${d.average.toFixed(2)}`).join(' | ')}. Blended at 30% per day.`
    : 'TradersUnion daily table unavailable.';

  const signalSummary = `Signals: EMA ${slopeDir > 0 ? '▲' : '▼'} · XAUT ${xautDir > 0 ? '▲' : '▼'} · TU ${tuDir > 0 ? '▲' : '▼'} → ${allAgree ? 'All agree ✓' : majorityDir > 0 ? 'Majority bullish' : 'Majority bearish'}.`;

  return {
    forecast,
    karat,
    generatedAt: new Date().toISOString(),
    basisDescription:
      `v5 EMA+XAUT+TU-daily forecast. EMA-5 slope: ${dailySlope >= 0 ? '+' : ''}${dailySlope.toFixed(3)} AED/day. ` +
      `Anchor: 60% last price (AED ${lastPrice.toFixed(2)}) + 40% XAUT. ` +
      `${xautLine} ${tuLine} ${signalSummary}`,
    disclaimer:
      'Forecasts are estimates only and do not constitute financial advice. ' +
      'Gold prices are affected by global events, currency movements, and market sentiment.',
  };
}

// ── Cache + public API ────────────────────────────────────────────────────────
const _cache = new Map<string, { data: ForecastResponse; expiresAt: number }>();
const FORECAST_TTL_MS = 10 * 60 * 1000;

export async function getForecast(
  karat: Karat,
  history?: HistoricalDataPoint[]
): Promise<ForecastResponse> {
  const cacheKey = `forecast_${karat}`;
  const cached   = _cache.get(cacheKey);
  if (cached && Date.now() < cached.expiresAt) return cached.data;

  const h      = history ?? generateMockHistory(30);
  const result = await buildForecast(karat, h);
  _cache.set(cacheKey, { data: result, expiresAt: Date.now() + FORECAST_TTL_MS });
  return result;
}
