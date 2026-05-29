// ── Gold Domain Types ─────────────────────────────────────────────────────────

export type Karat = '24K' | '22K' | '21K' | '18K' | '14K';
export type Trend = 'up' | 'down' | 'stable';
export type TrendLabel = 'bullish' | 'bearish' | 'stable';

/** Single karat rate snapshot */
export interface KaratRate {
  karat: Karat;
  pricePerGram: number;   // AED
  trend: Trend;
  changePercent: number;  // e.g. +0.42 means +0.42%
  previousPrice: number;  // AED
}

/** Full gold rates response */
export interface GoldRates {
  rates: KaratRate[];
  lastUpdated: string;  // ISO string
  source: string;
  currency: 'AED';
  isMock?: boolean;     // true when live fetch failed
}

/** One historical data point */
export interface HistoricalDataPoint {
  date: string;         // YYYY-MM-DD
  price24K: number;
  price22K: number;
  price21K: number;
  price18K: number;
  price14K: number;
}

/** Forecast for one day */
export interface ForecastDay {
  date: string;         // YYYY-MM-DD
  karat: Karat;
  predictedPrice: number;
  lowerBound: number;
  upperBound: number;
  confidenceLevel: number;  // 0–100
  changePercent: number;    // vs today
}

/** Full forecast response */
export interface ForecastResponse {
  forecast: ForecastDay[];
  karat: Karat;
  generatedAt: string;
  basisDescription: string;
  disclaimer: string;
}

/** Price alert */
export interface PriceAlert {
  id: string;
  karat: Karat;
  targetPrice: number;
  direction: 'above' | 'below';
  enabled: boolean;
  createdAt: string;
  triggeredAt?: string;
  email?: string;
}

/** Market summary */
export interface MarketSummary {
  trend7d: TrendLabel;
  trend30d: TrendLabel;
  change7dPercent: number;
  change30dPercent: number;
  high30d: number;
  low30d: number;
  avgVolatility: number;
}

/** API response wrapper */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}
